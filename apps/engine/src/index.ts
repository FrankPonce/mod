import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { streamSSE } from "hono/streaming";
import { env } from "./env.ts";
import { db, currentEpoch, aiEnabled, setAiEnabled } from "./db.ts";
import { publish, subscribe, listenerCount } from "./events.ts";

const app = new Hono();

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    epoch: currentEpoch(),
    ai: aiEnabled(),
    keys: env.has, // booleans only, never values
    sseListeners: listenerCount(),
  }),
);

// Multiplexed event stream: ?actors=leo,mia,sam,console (or omit for all).
app.get("/api/stream", (c) => {
  const q = c.req.query("actors");
  const actors = q ? new Set(q.split(",").filter(Boolean)) : ("all" as const);
  const lastId = Number(c.req.header("Last-Event-ID") ?? 0) || undefined;
  return streamSSE(c, async (stream) => {
    const unsub = subscribe(actors, (id, ev) => {
      void stream.writeSSE({ id: String(id), event: ev.type, data: JSON.stringify(ev) });
    }, lastId);
    await stream.writeSSE({ event: "hello", data: JSON.stringify({ type: "hello", actors: actors === "all" ? [] : [...actors], epoch: currentEpoch() }) });
    stream.onAbort(() => { unsub(); });
    while (!stream.aborted) {
      await stream.sleep(15000);
      await stream.writeSSE({ event: "ping", data: "{}" }); // heartbeat keeps proxies from closing the stream
    }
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

// Demo toggles (token-protected once ADMIN_TOKEN is set).
app.post("/api/admin/ai", async (c) => {
  const token = process.env.ADMIN_TOKEN;
  if (token && c.req.header("x-admin-token") !== token) return c.json({ error: "forbidden" }, 403);
  const { enabled } = (await c.req.json()) as { enabled: boolean };
  setAiEnabled(enabled);
  publish({ type: "ai.toggle", enabled });
  return c.json({ ok: true, ai: aiEnabled() });
});

serve({ fetch: app.fetch, port: env.port }, (info) => {
  console.log(`[engine] listening on http://localhost:${info.port} · epoch ${currentEpoch()} · keys: ${Object.entries(env.has).map(([k, v]) => `${k}=${v ? "set" : "missing"}`).join(" ")}`);
});
