// Keenable adapter (SPEC §18). Uses the API key when present, keyless /public paths otherwise.
// Results cached 24 h in research_cache; every call logged. Evidence is data, never instructions.
import { createHash } from "node:crypto";
import { db, aiEnabled } from "../db.ts";

const BASE = "https://api.keenable.ai";

function headers() {
  const key = process.env.KEENABLE_API_KEY;
  return { "Content-Type": "application/json", ...(key ? { "X-API-Key": key } : { "X-Keenable-Title": "MOD" }) };
}
const path = (p: string) => (process.env.KEENABLE_API_KEY ? p : `${p}/public`);

export type FetchResult = { url: string; title: string; structured: Record<string, unknown> | null; mode: "live" | "cached" };

export async function fetchStructured(urls: string[], prompt: string, schema: object, sessionId: string): Promise<FetchResult[]> {
  const cacheKey = createHash("sha256").update(JSON.stringify({ urls, prompt, schema })).digest("hex");
  const hit = db.prepare("select response_json from research_cache where key = ? and created_at > datetime('now','-1 day')").get(cacheKey) as { response_json: string } | undefined;
  if (hit) return (JSON.parse(hit.response_json) as FetchResult[]).map((r) => ({ ...r, mode: "cached" as const }));
  if (!aiEnabled()) throw new Error("AI OFF: research disabled");

  const t0 = performance.now();
  const res = await fetch(`${BASE}${path("/v1/fetch")}`, {
    method: "POST",
    headers: { ...headers(), "X-Keenable-Session-Id": sessionId },
    body: JSON.stringify({ urls, content: { prompt, schema }, retrieval: { max_age_hours: 24 } }),
  });
  const ms = Math.round(performance.now() - t0);
  db.prepare("insert into call_log(adapter, op, ms, ok, mode, build_id, at) values('keenable', 'fetch', ?, ?, 'live', ?, datetime('now'))").run(ms, res.ok ? 1 : 0, sessionId);
  if (!res.ok) throw new Error(`Keenable ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const body = (await res.json()) as { results: { url: string; title?: string; structured?: Record<string, unknown>; error?: unknown }[] };
  const out: FetchResult[] = body.results.map((r) => ({ url: r.url, title: r.title ?? r.url, structured: r.structured ?? null, mode: "live" }));
  db.prepare("insert or replace into research_cache(key, kind, response_json, created_at) values(?, 'fetch', ?, datetime('now'))").run(cacheKey, JSON.stringify(out));
  return out;
}

async function call<T>(op: string, p: string, body: unknown, sessionId: string, cacheKind: string): Promise<{ data: T; mode: "live" | "cached" }> {
  const cacheKey = createHash("sha256").update(JSON.stringify({ op, body })).digest("hex");
  const hit = db.prepare("select response_json from research_cache where key = ? and created_at > datetime('now','-1 day')").get(cacheKey) as { response_json: string } | undefined;
  if (hit) return { data: JSON.parse(hit.response_json) as T, mode: "cached" };
  if (!aiEnabled()) throw new Error("AI OFF: research disabled");
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path(p)}`, { method: "POST", headers: { ...headers(), "X-Keenable-Session-Id": sessionId }, body: JSON.stringify(body) });
  db.prepare("insert into call_log(adapter, op, ms, ok, mode, build_id, at) values('keenable', ?, ?, ?, 'live', ?, datetime('now'))").run(op, Math.round(performance.now() - t0), res.ok ? 1 : 0, sessionId);
  if (!res.ok) throw new Error(`Keenable ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as T;
  db.prepare("insert or replace into research_cache(key, kind, response_json, created_at) values(?, ?, ?, datetime('now'))").run(cacheKey, cacheKind, JSON.stringify(data));
  return { data, mode: "live" };
}

export type SearchHit = { url: string; title: string; snippet: string };
/** Web search (semantic). */
export async function search(query: string, sessionId: string, maxResults = 8): Promise<{ hits: SearchHit[]; mode: "live" | "cached" }> {
  const { data, mode } = await call<{ results?: { url: string; title?: string; snippet?: string }[] }>("search", "/v1/search", { query, max_results: maxResults, mode: "realtime" }, sessionId, "search");
  return { hits: (data.results ?? []).map((r) => ({ url: r.url, title: r.title ?? r.url, snippet: r.snippet ?? "" })), mode };
}

export type PageImages = { url: string; title: string; images: { url: string; alt: string | null }[] };
/** Images found on pages (up to 25 per page). */
export async function fetchImages(urls: string[], sessionId: string, perPage = 25): Promise<{ pages: PageImages[]; mode: "live" | "cached" }> {
  const { data, mode } = await call<{ results?: { url: string; title?: string; images?: { url: string; alt: string | null }[]; error?: unknown }[] }>(
    "fetch.images", "/v1/fetch", { urls: urls.slice(0, 10), content: { images: perPage }, retrieval: { max_age_hours: 168 } }, sessionId, "fetch");
  return { pages: (data.results ?? []).filter((r) => !r.error).map((r) => ({ url: r.url, title: r.title ?? r.url, images: r.images ?? [] })), mode };
}
