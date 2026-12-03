// Render check for live-data mods: run the module once in a lightweight DOM with real responses from its sources,
// then confirm the rendered text contains actual values from the data (not just "—" placeholders).
// Runs generated code only inside a node:vm context with a fake DOM and a stub bridge: no filesystem, no process,
// no require; the only I/O is GET requests to the researched hosts, and time is capped.
import { Script, createContext } from "node:vm";
import { parseHTML } from "linkedom";
import { scriptsOf } from "@mod/kit/runtime";
import { hostAllowed, hostOf } from "./net.ts";

// Native timers captured once: the fake DOM's window falls through to Node's global, which we must never overwrite.
const nativeSetTimeout = globalThis.setTimeout.bind(globalThis);
const nativeClearTimeout = globalThis.clearTimeout.bind(globalThis);

const leaves = (v: unknown, out: Set<string>, depth = 0) => {
  if (depth > 8 || out.size > 4000) return;
  if (typeof v === "string") { const t = v.trim(); if (t.length >= 2 && t.length <= 40 && !/^https?:/.test(t)) out.add(t.toLowerCase()); }
  else if (typeof v === "number" && Number.isFinite(v)) { out.add(String(v)); out.add(String(Math.round(v))); }
  else if (Array.isArray(v)) v.slice(0, 200).forEach((x) => leaves(x, out, depth + 1));
  else if (v && typeof v === "object") Object.values(v).slice(0, 200).forEach((x) => leaves(x, out, depth + 1));
};

export type RenderReport = { ok: boolean; text: string; matched: string[]; fetched: number; attempts?: number; errors: string[] };

export async function renderCheck(fragment: string, hosts: string[], waitMs = 15000): Promise<RenderReport> {
  const { window, document } = parseHTML(`<!doctype html><html><head></head><body>${fragment.replace(/<script\b[\s\S]*?<\/script>/gi, "")}</body></html>`);
  const values = new Set<string>();
  const errors: string[] = [];
  let fetched = 0;
  const timers: ReturnType<typeof setTimeout>[] = [];

  let attempts = 0;
  let inflight = 0;
  let lastChange = Date.now();
  const netGet = async (url: string) => {
    attempts++; inflight++; lastChange = Date.now();
    try { return await netGetInner(url); } finally { inflight--; lastChange = Date.now(); }
  };
  const netGetInner = async (url: string) => {
    const h = hostOf(String(url));
    if (!h || !String(url).startsWith("https://") || !hostAllowed(h, hosts)) throw new Error(`${h} not allowed`);
    const r = await fetch(String(url), { headers: { "User-Agent": "MOD/1.0 render-check", Accept: "application/json, text/*;q=0.9" }, signal: AbortSignal.timeout(7000) });
    const text = (await r.text()).slice(0, 1_500_000);
    let json: unknown = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    fetched++;
    if (json) leaves(json, values);
    else for (const m of text.matchAll(/>([^<>]{2,40})</g)) values.add(m[1]!.trim().toLowerCase());
    return { ok: r.ok, status: r.status, url: String(url), contentType: r.headers.get("content-type") ?? "", json, text: json ? "" : text, truncated: false };
  };
  const later = (f: () => void, ms?: number) => {
    const t = nativeSetTimeout(() => { try { f(); } catch (e) { errors.push(String(e)); } }, Math.min(ms ?? 0, waitMs));
    timers.push(t);
    return t;
  };
  const reject = () => Promise.reject(new Error("unavailable in check"));
  const mod = {
    ctx: { actor: "check", locale: "en" },
    data: { get: async () => [] }, assets: { list: async () => [] }, host: { act: async () => ({ ok: true }) },
    net: { get: netGet },
    speech: { say: async () => undefined, listen: reject },
    state: { get: async () => null, set: async () => undefined },
    ui: { toast: () => Promise.resolve(), resize: () => Promise.resolve() },
    text: { normalize: (s: string) => String(s).toLowerCase(), similarity: () => 1 },
  };
  const sandbox: Record<string, unknown> = {
    window, document, mod, console: { log() {}, warn() {}, error: (...a: unknown[]) => errors.push(a.map(String).join(" ").slice(0, 160)), info() {} },
    DOMParser: window.DOMParser, Node: window.Node, HTMLElement: window.HTMLElement, Event: window.Event, CustomEvent: window.CustomEvent,
    navigator: { language: "en", userAgent: "MOD render-check" }, location: { href: "about:srcdoc" },
    setTimeout: later, clearTimeout: nativeClearTimeout, setInterval: later, clearInterval: nativeClearTimeout,
    requestAnimationFrame: (f: (t: number) => void) => later(() => f(0), 16), cancelAnimationFrame: nativeClearTimeout,
    Intl, Date, Math, JSON, Promise, Array, Object, String, Number, Boolean, RegExp, Map, Set, URL, URLSearchParams, Error,
    getComputedStyle: () => ({ getPropertyValue: () => "" }), matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener: () => {}, removeEventListener: () => {},
  };
  sandbox.window = sandbox; // self-contained window; never touch the real global
  sandbox.globalThis = sandbox;
  const context = createContext(sandbox);
  for (const body of scriptsOf(fragment)) {
    try { new Script(body).runInContext(context, { timeout: 1000 }); } catch (e) { errors.push(`script error: ${(e as Error).message.slice(0, 160)}`); }
  }
  // Let async loads and first renders happen; also simulate DOMContentLoaded/load for scripts that wait for them.
  for (const ev of ["DOMContentLoaded", "load"]) try { document.dispatchEvent(new window.Event(ev)); } catch { /* ignore */ }
  // Wait until no request is in flight and the page has been quiet for 800 ms (bounded), so slow sources aren't penalised.
  const start = Date.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const quiet = inflight === 0 && Date.now() - lastChange > 800 && Date.now() - start > 1200;
      if (quiet || Date.now() - start > 15_000) resolve(); else nativeSetTimeout(tick, 150);
    };
    tick();
  });
  timers.forEach(nativeClearTimeout);

  for (const el of [...document.querySelectorAll("style, script")]) el.remove();
  const text = (document.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  const lower = text.toLowerCase();
  // Only values that came from the data count: anything also written in the module's own code is ignored.
  const code = fragment.toLowerCase();
  const matched = [...values].filter((v) => v.length >= 2 && !/^(true|false|null|0|1)$/.test(v) && lower.includes(v) && !code.includes(v)).slice(0, 12);
  // Single-digit values (e.g. "7°" on a cold day) count only as whole numbers in the text, and need more of them.
  const digits = [...values].filter((v) => /^[2-9]$/.test(v) && new RegExp(`(^|[^0-9.:])${v}([^0-9:]|$)`).test(lower)).slice(0, 6);
  const ok = fetched > 0 && (matched.length >= 2 || (matched.length >= 1 && digits.length >= 1) || digits.length >= 3);
  return { ok, text: text.slice(0, 600), matched, fetched, attempts, errors: errors.slice(0, 5) };
}
