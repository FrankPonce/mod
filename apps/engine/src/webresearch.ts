// Web research for any feature that needs outside data (no topic is hard-coded):
//   Keenable search → Keenable reads the top pages and extracts public, keyless endpoints → the engine tries them
//   and keeps a real response sample → codegen gets sources + samples → the hosts used become the mod's net allowlist.
import { search, fetchStructured } from "./adapters/keenable.ts";
import { hostOf } from "./net.ts";

export type WebSource = { url: string; format: string; description: string; sample: string | null; status: number | null };
export type WebResearch = { sources: WebSource[]; pages: { url: string; title: string }[]; hosts: string[] };

const SCHEMA = {
  type: "object",
  properties: {
    endpoints: {
      type: "array",
      items: {
        type: "object",
        properties: {
          url: { type: "string", description: "Full https URL of a machine-readable endpoint (JSON, XML, CSV, RSS, GTFS-realtime as JSON) with example parameters filled in" },
          needs_key: { type: ["boolean", "null"], description: "true if an API key, login or registration is required" },
          format: { type: ["string", "null"] },
          description: { type: ["string", "null"] },
        },
      },
    },
    public_page: { type: ["string", "null"], description: "If no endpoint exists: the best public page URL that shows this data" },
  },
};

async function tryEndpoint(url: string): Promise<{ status: number | null; sample: string | null }> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": "MOD/1.0 (+https://github.com/FrankPonce/mod)", Accept: "application/json, text/*;q=0.9" }, signal: AbortSignal.timeout(7000) });
    const type = r.headers.get("content-type") ?? "";
    if (/image|video|audio|octet-stream|pdf|zip/i.test(type)) return { status: r.status, sample: null };
    const text = (await r.text()).slice(0, 1800);
    return { status: r.status, sample: text };
  } catch { return { status: null, sample: null }; }
}

/** Find public data sources for a feature. Throws only on Keenable errors; returns empty when nothing fits. */
export async function researchWeb(feature: string, request: string, buildId: string, stage: (l: string) => void): Promise<WebResearch> {
  stage(`Keenable is searching the web for data sources: "${feature.slice(0, 60)}"…`);
  const queries = [`${request} public API JSON real-time`, `${feature} open data feed developer API no key`, `${request}`];
  const found = await Promise.all(queries.map((q) => search(q, buildId, 5).then((r) => r.hits).catch(() => [])));
  const pages = [...new Map(found.flat().map((h) => [h.url, { url: h.url, title: h.title }])).values()].slice(0, 6);
  if (!pages.length) return { sources: [], pages: [], hosts: [] };

  stage(`Keenable is reading ${pages.length} pages for usable endpoints…`);
  const ev = await fetchStructured(pages.map((p) => p.url),
    `We want to build: ${feature}. List public machine-readable endpoints on or linked from this page that return this data, with real example URLs. Mark needs_key true if a key, login or sign-up is required. Answer only from the page.`,
    SCHEMA, buildId).catch(() => []);
  const candidates: { url: string; format: string; description: string }[] = [];
  const publicPages: string[] = [];
  for (const e of ev) {
    const s = (e.structured ?? {}) as { endpoints?: { url?: string; needs_key?: boolean | null; format?: string | null; description?: string | null }[]; public_page?: string | null };
    for (const ep of s.endpoints ?? []) if (ep.url?.startsWith("https://") && ep.needs_key !== true) candidates.push({ url: ep.url, format: ep.format ?? "", description: ep.description ?? "" });
    if (s.public_page?.startsWith("https://")) publicPages.push(s.public_page);
  }
  const unique = [...new Map(candidates.map((c) => [c.url, c])).values()].slice(0, 5);

  stage(`Trying ${unique.length} endpoint${unique.length === 1 ? "" : "s"} for a live sample…`);
  const tried = await Promise.all(unique.map(async (c) => ({ ...c, ...(await tryEndpoint(c.url)) })));
  const working = tried.filter((t) => t.status !== null && t.status < 400 && t.sample);
  const sources: WebSource[] = (working.length ? working : tried).slice(0, 4);
  for (const p of publicPages.slice(0, 2)) if (!sources.some((s) => s.url === p)) sources.push({ url: p, format: "html", description: "public page with the data", sample: null, status: null });
  const hosts = [...new Set(sources.map((s) => hostOf(s.url)).filter((h): h is string => !!h))];
  stage(working.length
    ? `Found ${working.length} working source${working.length === 1 ? "" : "s"}: ${hosts.join(", ")}`
    : sources.length ? `No endpoint answered; building from ${hosts.join(", ")}` : "No public data source found");
  return { sources, pages, hosts };
}
