// Network connector: the only way a mod reaches the web. Modules stay sealed (CSP connect-src 'none');
// they call mod.net.get(url), the host forwards it here, and the engine fetches it server-side if the URL's host
// is in the mod's manifest (requires.net, recorded at build time from Keenable research + the code itself).
// No cookies or credentials are ever sent. Size/time caps, a short cache and a per-mod rate limit apply.
import { isIP } from "node:net";
import type { ModManifest } from "@mod/contract";
import { getArtifact } from "./registry.ts";
import { db } from "./db.ts";

const MAX_BYTES = 1_500_000;
const cache = new Map<string, { at: number; value: NetResult }>();
const hits = new Map<string, number[]>();

export type NetResult = { ok: boolean; status: number; url: string; contentType: string; text: string; json: unknown | null; truncated: boolean };

export const hostOf = (u: string) => { try { return new URL(u).hostname.toLowerCase(); } catch { return null; } };
export const hostAllowed = (host: string, allowed: string[]) => allowed.some((a) => host === a || host.endsWith(`.${a}`));

function publicHost(host: string) {
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (isIP(host)) return !/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1|fc|fd|fe80)/i.test(host);
  return true;
}

export async function netGet(digest: string, url: string): Promise<NetResult> {
  const a = getArtifact(digest);
  if (!a) throw new Error("unknown mod");
  const allowed = ((JSON.parse(a.manifest_json) as ModManifest).requires.net ?? []).map((h) => h.toLowerCase());
  const check = (u: string) => {
    let parsed: URL;
    try { parsed = new URL(u); } catch { throw new Error("invalid URL"); }
    if (parsed.protocol !== "https:") throw new Error("only https URLs");
    const h = parsed.hostname.toLowerCase();
    if (!publicHost(h)) throw new Error("private addresses are not allowed");
    if (!hostAllowed(h, allowed)) throw new Error(`${h} is not in this mod's allowed sources (${allowed.join(", ") || "none"})`);
    return parsed;
  };
  check(url);

  // Rate limit: 60 requests / minute per mod.
  const now = Date.now();
  const recent = (hits.get(digest) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 60) throw new Error("rate limit: too many requests from this mod");
  hits.set(digest, [...recent, now]);

  const cached = cache.get(url);
  if (cached && now - cached.at < 20_000) return cached.value;

  const t0 = performance.now();
  let current = url;
  let res: Response | null = null;
  for (let hop = 0; hop < 4; hop++) {
    res = await fetch(current, { redirect: "manual", headers: { "User-Agent": "MOD/1.0 (+https://github.com/FrankPonce/mod)", Accept: "application/json, text/*;q=0.9, */*;q=0.5" }, signal: AbortSignal.timeout(8000) });
    const loc = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!loc) break;
    current = check(new URL(loc, current).toString()).toString();
  }
  const contentType = res!.headers.get("content-type") ?? "";
  if (/image|video|audio|octet-stream|zip|pdf/i.test(contentType)) throw new Error(`unsupported content type ${contentType}`);
  const buf = Buffer.from(await res!.arrayBuffer());
  const truncated = buf.length > MAX_BYTES;
  const text = buf.subarray(0, MAX_BYTES).toString("utf8");
  let json: unknown | null = null;
  if (/json/i.test(contentType) || /^\s*[[{]/.test(text)) { try { json = JSON.parse(text); } catch { json = null; } }
  const value: NetResult = { ok: res!.ok, status: res!.status, url: current, contentType, text: json ? "" : text, json, truncated };
  db.prepare("insert into call_log(adapter, op, ms, ok, mode, build_id, at) values('net', ?, ?, ?, 'live', ?, datetime('now'))")
    .run(hostOf(current), Math.round(performance.now() - t0), res!.ok ? 1 : 0, digest.slice(0, 16));
  cache.set(url, { at: now, value });
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  return value;
}
