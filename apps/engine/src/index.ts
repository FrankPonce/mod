import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { streamSSE } from "hono/streaming";
import { env } from "./env.ts";
import { db, currentEpoch, aiEnabled, setAiEnabled, getMeta, setMeta } from "./db.ts";
import { publish, subscribe, listenerCount } from "./events.ts";
import { ask, buildFromIntent, inherit } from "./pipeline.ts";
import { registerHost } from "./hosts.ts";
import { listMessages, sendMessage, reactToMessage, reactionsFor } from "./messages.ts";
import { assetPath, mimeOf } from "./assets.ts";
import { resetDemo, ensureActors, retractBuild } from "./demo.ts";
import { netGet } from "./net.ts";
import { createTopup, verifyTopup } from "./topup.ts";
import { listMarket } from "./market.ts";
import { take, rulesFor, clientIp } from "./ratelimit.ts";
import { tts, stt, hasSpeech } from "./adapters/elevenlabs.ts";
import { serveStatic } from "@hono/node-server/serve-static";
import { existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { authFailedProviders } from "./adapters/llm.ts";
import { readFileSync } from "node:fs";
import { installsFor } from "./registry.ts";
import { balance, grant } from "./adapters/creem.ts";

// Crash guard: background work (builds, stream writes, CREEM calls) runs un-awaited; on Node 22 one stray rejection
// would kill the process (Railway: "Deployment crashed"). Log it, remember it for /api/health, keep serving.
const startedAt = new Date().toISOString();
let lastError: { at: string; kind: string; message: string } | null = null;
const remember = (kind: string, e: unknown) => {
  const message = (e instanceof Error ? [`${e.name}: ${e.message}`, ...(e.stack ?? "").split("\n").slice(1, 4)].join(" | ") : String(e)).slice(0, 600);
  lastError = { at: new Date().toISOString(), kind, message };
  console.error(`[engine] ${kind}:`, message);
  try { setMeta("last_error", JSON.stringify(lastError)); } catch { /* db unavailable */ }
};
process.on("unhandledRejection", (e) => remember("unhandledRejection", e));
process.on("uncaughtException", (e) => remember("uncaughtException", e));
const previousError = (() => { try { return JSON.parse(getMeta("last_error") ?? "null") as typeof lastError; } catch { return null; } })();

const app = new Hono();

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    epoch: currentEpoch(),
    version: process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    ai: aiEnabled(),
    // Booleans only, never values. A key that failed authentication shows as false.
    keys: { ...env.has, elevenlabs: hasSpeech(), anthropic: env.has.anthropic && !authFailedProviders().includes("claude"), verda: env.has.verda && !authFailedProviders().includes("verda") },
    sseListeners: listenerCount(),
    startedAt, uptimeS: Math.round(process.uptime()), memMB: Math.round(process.memoryUsage().rss / 1e6),
    lastError: lastError ?? previousError,
  }),
);

// Multiplexed event stream: ?actors=leo,mia,sam,console (or omit for all).
app.get("/api/stream", (c) => {
  const q = c.req.query("actors");
  const actors = q ? new Set(q.split(",").filter(Boolean)) : ("all" as const);
  const lastId = Number(c.req.header("Last-Event-ID") ?? 0) || undefined;
  return streamSSE(c, async (stream) => {
    let unsub = () => {};
    // A write to a dropped connection must never throw out of the event bus: unsubscribe instead.
    unsub = subscribe(actors, (id, ev) => {
      if (stream.aborted) { unsub(); return; }
      stream.writeSSE({ id: String(id), event: ev.type, data: JSON.stringify(ev) }).catch(() => unsub());
    }, lastId);
    await stream.writeSSE({ event: "hello", data: JSON.stringify({ type: "hello", actors: actors === "all" ? [] : [...actors], epoch: currentEpoch() }) });
    stream.onAbort(() => { unsub(); });
    try {
      while (!stream.aborted) {
        await stream.sleep(15000);
        await stream.writeSSE({ event: "ping", data: "{}" }); // heartbeat keeps proxies from closing the stream
      }
    } catch { /* client went away */ } finally { unsub(); }
  });
});

app.get("/api/metrics", (c) => {
  const count = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  return c.json({
    epoch: currentEpoch(),
    ai: aiEnabled(),
    llmCalls: count("select count(*) n from call_log where adapter in ('claude','verda')"),
    keenableCalls: count("select count(*) n from call_log where adapter = 'keenable'"),
    creemTx: count("select count(*) n from credit_events where creem_tx_id is not null"),
    registryHits: count("select count(*) n from installs where config_json like '%\"via\":\"registry\"%'"),
    builds: count("select count(*) n from builds where state = 'ready'"),
  });
});

// ---------- MOD flows (slice 1: theme) ----------
app.get("/api/packs/:pack/:file", (c) => {
  const f = assetPath(c.req.param("pack"), c.req.param("file"));
  if (!f) return c.json({ error: "not found" }, 404);
  return c.body(readFileSync(f), 200, { "Content-Type": mimeOf(f), "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" });
});
// Network connector for mods (allowlisted per mod; see net.ts).
app.post("/api/net", async (c) => {
  const { digest, url } = (await c.req.json()) as { digest: string; url: string };
  try { return c.json(await netGet(digest, url)); } catch (e) { return c.json({ error: (e as Error).message.slice(0, 300) }, 400); }
});
app.post("/api/threads/:id/messages/:mid/react", async (c) => {
  const { actor, emoji } = (await c.req.json()) as { actor: string; emoji: string | null };
  try { return c.json({ reactions: reactToMessage(c.req.param("id"), c.req.param("mid"), actor, emoji) }); }
  catch (e) { return c.json({ error: (e as Error).message }, 400); }
});
app.get("/api/threads/:id/reactions", (c) => c.json(reactionsFor(c.req.param("id"))));
// Speech (ElevenLabs, server-side key): natural voices and accurate recognition for any app's mods.
app.post("/api/speech/tts", async (c) => {
  const wait = adminDenied(c) ? take(rulesFor("message", clientIp(c.req.header.bind(c.req)))) : null;
  if (wait) return c.json({ error: "slow down" }, 429);
  const { text, lang } = (await c.req.json()) as { text: string; lang?: string };
  try { return c.body(new Uint8Array(await tts(String(text ?? ""), lang ?? "en")), 200, { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" }); }
  catch (e) { return c.json({ error: (e as Error).message }, 503); }
});
app.post("/api/speech/stt", async (c) => {
  const wait = adminDenied(c) ? take(rulesFor("message", clientIp(c.req.header.bind(c.req)))) : null;
  if (wait) return c.json({ error: "slow down" }, 429);
  const buf = Buffer.from(await c.req.arrayBuffer());
  if (buf.length < 500 || buf.length > 3_000_000) return c.json({ error: "audio too short or too long" }, 400);
  try { return c.json(await stt(buf, c.req.header("content-type") ?? "audio/webm", c.req.query("lang") ?? "en")); }
  catch (e) { return c.json({ error: (e as Error).message }, 503); }
});
app.get("/api/threads/:id/messages", (c) => c.json(listMessages(c.req.param("id"))));
app.post("/api/threads/:id/messages", async (c) => {
  const b = (await c.req.json()) as { from: string; text: string; type?: string; payload?: Record<string, unknown>; moduleDigest?: string };
  const wait = adminDenied(c) ? take(rulesFor("message", clientIp(c.req.header.bind(c.req)))) : null;
  if (wait) return c.json({ error: `Slow down: try again in ${wait}s`, retryAfter: wait }, 429);
  if (!b.from || typeof b.text !== "string") return c.json({ error: "from and text required" }, 400);
  return c.json(sendMessage({ threadId: c.req.param("id"), ...b }));
});
app.post("/api/hosts", async (c) => {
  try { return c.json(registerHost(await c.req.json())); }
  catch (e) { return c.json({ error: (e as Error).message.slice(0, 300) }, 400); }
});
app.post("/api/ask", async (c) => {
  const { actor, host, text, threadId } = (await c.req.json()) as { actor: string; host: string; text: string; threadId?: string };
  const wait = adminDenied(c) ? take(rulesFor("ask", clientIp(c.req.header.bind(c.req)), actor)) : null;
  if (wait) return c.json({ error: `You're asking very fast. Try again in ${wait}s.`, retryAfter: wait }, 429);
  return c.json(await ask(actor, host, text, threadId ?? null));
});
app.post("/api/builds", async (c) => {
  const { intentId, answers } = (await c.req.json()) as { intentId: string; answers?: Record<string, string[]> };
  const actor = (db.prepare("select actor_id from intents where id = ?").get(intentId) as { actor_id: string } | undefined)?.actor_id;
  const wait = adminDenied(c) ? take(rulesFor("build", clientIp(c.req.header.bind(c.req)), actor)) : null;
  if (wait) return c.json({ error: `Build limit reached for now (protects the shared demo). Try again in ${Math.ceil(wait / 60)} min.`, retryAfter: wait }, 429);
  try { return c.json(await buildFromIntent(intentId, answers ?? {})); }
  catch (e) { return c.json({ error: (e as Error).message }, 400); }
});
app.post("/api/install", async (c) => {
  const { actor, host, digest } = (await c.req.json()) as { actor: string; host: string; digest: string };
  try { return c.json(await inherit(actor, host, digest)); }
  catch (e) { return c.json({ error: (e as Error).message }, 400); }
});
// A user removes all their own mods from one app (no refunds; the registry keeps them for inheriting later).
app.post("/api/installs/reset", async (c) => {
  const { actor, host } = (await c.req.json()) as { actor: string; host: string };
  if (!actor || !host) return c.json({ error: "actor and host required" }, 400);
  const r = db.prepare("update installs set removed_at = datetime('now') where epoch = ? and actor_id = ? and host_id = ? and removed_at is null").run(currentEpoch(), actor, host);
  return c.json({ removed: Number(r.changes) });
});
// Top-up with a CREEM test checkout; verified on return (see topup.ts).
app.post("/api/topup", async (c) => {
  const { actor, size, returnUrl } = (await c.req.json()) as { actor: string; size: number; returnUrl: string };
  try { return c.json(await createTopup(actor, size, returnUrl)); } catch (e) { return c.json({ error: (e as Error).message.slice(0, 300) }, 400); }
});
app.post("/api/topup/verify", async (c) => {
  const { actor, checkoutId } = (await c.req.json()) as { actor: string; checkoutId: string };
  try { return c.json(await verifyTopup(actor, checkoutId)); } catch (e) { return c.json({ error: (e as Error).message.slice(0, 300) }, 400); }
});
app.get("/api/installs", (c) => c.json(installsFor(c.req.query("actor") ?? "", c.req.query("host") ?? "")));
app.get("/api/credits/:actor", async (c) => {
  try { return c.json({ actor: c.req.param("actor"), balance: await balance(c.req.param("actor")) }); }
  catch (e) { return c.json({ error: (e as Error).message }, 400); }
});
app.get("/api/ledger", (c) =>
  c.json(db.prepare("select actor_id, kind, amount, creem_tx_id, reference, created_at from credit_events where epoch = ? order by created_at desc limit 50").all(currentEpoch())));

// Demo toggles (token-protected once ADMIN_TOKEN is set).
// Admin endpoints: token required when set; in production they refuse entirely without one.
const adminDenied = (c: { req: { header: (k: string) => string | undefined } }) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return process.env.NODE_ENV === "production";
  return c.req.header("x-admin-token") !== token;
};

app.post("/api/admin/ai", async (c) => {
  if (adminDenied(c)) return c.json({ error: "forbidden" }, 403);
  const { enabled } = (await c.req.json()) as { enabled: boolean };
  setAiEnabled(enabled);
  publish({ type: "ai.toggle", enabled });
  return c.json({ ok: true, ai: aiEnabled() });
});

// Retract a build: refund its debit, archive its module and uninstall it everywhere (e.g. a bad result slipped through).
app.post("/api/admin/retract", async (c) => {
  if (adminDenied(c)) return c.json({ error: "forbidden" }, 403);
  const { buildId } = (await c.req.json()) as { buildId: string };
  try { return c.json(await retractBuild(buildId)); } catch (e) { return c.json({ error: (e as Error).message }, 400); }
});
app.get("/api/admin/builds", (c) => {
  if (adminDenied(c)) return c.json({ error: "forbidden" }, 403);
  const rows = db.prepare("select b.id, b.actor_id, b.kind, b.state, b.digest, b.reversal, b.error, b.created_at, b.updated_at, a.capability_key from builds b left join artifacts a on a.digest = b.digest order by b.created_at desc limit 20").all() as { id: string }[];
  const calls = db.prepare("select adapter, op, ms, tokens_out, ok from call_log where build_id = ? order by id");
  return c.json(rows.map((r) => ({ ...r, calls: calls.all(r.id) })));
});

// Admin top-up for testing (CREEM test mode).
app.post("/api/admin/grant", async (c) => {
  if (adminDenied(c)) return c.json({ error: "forbidden" }, 403);
  const { actor, amount } = (await c.req.json()) as { actor: string; amount: number };
  if (!Number.isInteger(amount) || amount <= 0 || amount > 10_000) return c.json({ error: "amount must be 1..10000" }, 400);
  try {
    await grant(actor, amount, `grant_${Date.now()}`);
    const bal = await balance(actor);
    publish({ type: "credits.changed", actor, balance: bal });
    return c.json({ actor, granted: amount, balance: bal });
  } catch (e) { return c.json({ error: (e as Error).message }, 400); }
});

app.post("/api/admin/reset", async (c) => {
  if (adminDenied(c)) return c.json({ error: "forbidden" }, 403);
  const body = (await c.req.json().catch(() => ({}))) as { keepRegistry?: boolean };
  try { return c.json(await resetDemo(body)); } catch (e) { return c.json({ error: (e as Error).message }, 500); }
});

// Marketplace: the registry as a browsable gallery (read-only).
app.get("/api/market", (c) => c.json(listMarket({ sort: c.req.query("sort") === "new" ? "new" : "popular", app: c.req.query("app") || undefined, kind: c.req.query("kind") || undefined })));

// Phone mode (PWA): a per-app manifest so "Add to Home Screen" opens that app full screen as that person.
const APP_NAMES: Record<string, string> = { purr: "Messages", palabra: "Flashcards", pet: "Mochi", race: "Drift" };
app.get("/api/manifest", (c) => {
  const id = c.req.query("app") ?? "";
  const as = (c.req.query("as") ?? "leo").replace(/[^\w-]/g, "").slice(0, 32);
  if (!APP_NAMES[id]) return c.json({ error: "unknown app" }, 404);
  c.header("Content-Type", "application/manifest+json");
  return c.body(JSON.stringify({
    name: `${APP_NAMES[id]} · MOD`, short_name: APP_NAMES[id], id: `/${id}?as=${as}`, start_url: `/${id}?as=${as}&qr=1`, scope: "/",
    display: "standalone", display_override: ["fullscreen", "standalone"], orientation: "portrait", background_color: "#ffffff", theme_color: "#ffffff",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }],
  }));
});

// Landing site (apps/site) at "/", its files under /site/; everything else falls through to the apps.
const siteDist = resolve(env.root, "apps/site/dist");
if (existsSync(siteDist)) {
  const siteRoot = relative(process.cwd(), siteDist).split("\\").join("/");
  app.get("/", serveStatic({ root: siteRoot, path: "index.html" }));
  app.use("/site/*", serveStatic({ root: siteRoot, rewriteRequestPath: (p) => p.replace(/^\/site/, "") }));
}

// Pitch deck (apps/deck, built with base /deck/).
const deckDist = resolve(env.root, "apps/deck/dist");
if (existsSync(deckDist)) {
  const deckRoot = relative(process.cwd(), deckDist).split("\\").join("/");
  app.get("/deck", (c) => c.redirect("/deck/"));
  app.get("/deck/", serveStatic({ root: deckRoot, path: "index.html" }));
  app.use("/deck/*", serveStatic({ root: deckRoot, rewriteRequestPath: (p) => p.replace(/^\/deck/, "") }));
}

// Production: the built apps are served from the same origin as the API and SSE (one origin, §37 R1).
const dist = resolve(env.root, "apps/hosts/dist");
if (existsSync(dist)) {
  const root = relative(process.cwd(), dist).split("\\").join("/");
  app.use("/assets/*", serveStatic({ root }));
  app.use("/favicon.svg", serveStatic({ root }));
  app.use("/icon-*", serveStatic({ root }));
  app.get("*", serveStatic({ root, path: "index.html" })); // client routes: /demo, /purr, /palabra, /pet, /race
}

await ensureActors().catch((e) => console.error(`[engine] CREEM actors not ready: ${(e as Error).message}`));

serve({ fetch: app.fetch, port: env.port }, (info) => {
  console.log(`[engine] listening on http://localhost:${info.port} · epoch ${currentEpoch()} · keys: ${Object.entries(env.has).map(([k, v]) => `${k}=${v ? "set" : "missing"}`).join(" ")}`);
});
