// Marketplace: a read-only view of the registry (published mods), with installs, creator earnings and a small preview.
// No writes, no external calls. App-agnostic: app names come from each HostCard's profile in the `hosts` table.
import { inheritSplit, type ModManifest } from "@mod/contract";
import { db } from "./db.ts";

export type MarketPreview =
  | { type: "theme"; accent: { l: number; c: number; h: number } | null; bgL: number; background: string | null; font: string | null }
  | { type: "pack"; thumbs: string[]; total: number }
  | { type: "ui"; placement: string; slots: string[] }
  | { type: "setting"; keys: string[] }
  | { type: "content"; action: string; label: string | null; count: number | null; items: ContentItem[] }
  | { type: "none" };

/** Items a content mod adds (e.g. drawn clothing). Raw markup: the client must sanitize `svg` before rendering it. */
export type ContentItem = { name: string; slot: string | null; category: string | null; svg: string | null };

export type MarketItem = {
  digest: string;
  kind: string;
  title: string;
  description: string;
  icon: string;
  capabilityKey: string;
  creator: { id: string; name: string };
  app: { id: string; name: string } | null;
  inheritPrice: number;
  inventPrice: number;
  /** Paid inherits by other users. */
  inherits: number;
  /** Free seats given to people in the creator's thread. */
  gifts: number;
  /** All active installs (creator's own + inherits + gifts). */
  installs: number;
  /** Credits the creator earned from inherits (their 20% share). */
  creatorEarned: number;
  publishedAt: string;
  preview: MarketPreview;
};

export type MarketQuery = { sort?: "popular" | "new"; app?: string; kind?: string; includeArchived?: boolean; limit?: number };

type Row = { digest: string; kind: string; title: string; capability_key: string; manifest_json: string; creator_actor: string | null; published_at: string };
type InstallRow = { digest: string; actor_id: string; host_id: string; config_json: string; created_at: string };

const PLACEMENT: Record<string, string> = {
  "header.actions": "Header button",
  "composer.actions": "Composer button",
  "composer.tray": "Composer tray",
  "nav.tab": "Tab",
  screen: "Full screen",
  "settings.section": "Settings",
  "card.actions": "Card action",
  "inline.card": "Inline card",
  "message.renderer:mod.sticker": "Sticker messages",
  "message.renderer:mod.card": "Card messages",
  "theme.tokens": "Theme",
};

const titleCase = (s: string) => s.replace(/(^|[-_ ])(\w)/g, (_, sep: string, c: string) => (sep ? " " : "") + c.toUpperCase());
const asObj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
// Only same-origin pack files or https images go to the browser; data: URIs stay in the manifest (they can be large).
const thumbUrl = (v: unknown): string | null => (typeof v === "string" && (v.startsWith("/api/packs/") || v.startsWith("https://")) ? v : null);

function previewOf(m: ModManifest): MarketPreview {
  const cfg = asObj(m.config);
  if (m.kind === "theme") {
    const r = asObj(cfg.recipe);
    const tokens = asObj(cfg.tokens);
    const h = num(r.accentHue), c = num(r.accentChroma);
    return {
      type: "theme",
      accent: h !== null && c !== null ? { l: num(r.accentL) ?? 0.72, c, h } : null,
      bgL: num(r.baseL) ?? 0.19,
      background: thumbUrl(asObj(cfg.background).src),
      font: typeof tokens.fontFamily === "string" ? tokens.fontFamily : null,
    };
  }
  const assets = Array.isArray(cfg.assets) ? cfg.assets.map(asObj) : [];
  if (assets.length) {
    const thumbs = assets.map((a) => thumbUrl(a.src) ?? thumbUrl(a.url)).filter((u): u is string => !!u);
    if (thumbs.length) return { type: "pack", thumbs: thumbs.slice(0, 4), total: assets.length };
  }
  if (m.kind === "setting") return { type: "setting", keys: Object.keys(asObj(cfg.settings)) };
  if (m.kind === "content" && typeof cfg.action === "string") {
    const args = asObj(cfg.args);
    const str = (v: unknown, max: number) => (typeof v === "string" && v ? v.slice(0, max) : null);
    const list = Array.isArray(args.items) ? args.items.map(asObj) : [];
    const items = list.slice(0, 6).map((it) => ({
      name: str(it.name, 40) ?? "Item", slot: str(it.slot, 24), category: str(it.category, 24),
      svg: typeof it.svg === "string" && it.svg.length <= 20_000 ? it.svg : null,
    }));
    const count = Array.isArray(args.cards) ? args.cards.length : list.length || null;
    return { type: "content", action: cfg.action, label: typeof args.title === "string" ? args.title : null, count, items };
  }
  const slots = [...new Set(m.contributions.map((c) => c.slot))];
  // The slot where the UI actually lives (frame/tab) beats the button that opens it.
  const main = m.contributions.find((c) => c.template === "frame" || c.template === "tab") ?? m.contributions[0];
  if (main) {
    const opener = m.contributions.find((c) => c.template === "button");
    const placement = opener && main !== opener ? `${PLACEMENT[opener.slot] ?? opener.slot} → ${PLACEMENT[main.slot] ?? main.slot}` : PLACEMENT[main.slot] ?? main.slot;
    return { type: "ui", placement, slots };
  }
  return { type: "none" };
}

/** Published mods for the marketplace. Read-only. */
export function listMarket(q: MarketQuery = {}): { items: MarketItem[]; apps: { id: string; name: string }[]; kinds: string[] } {
  const rows = db.prepare(`select digest, kind, title, capability_key, manifest_json, creator_actor, published_at from artifacts
    where ${q.includeArchived ? "1 = 1" : "visibility = 'registry'"}`).all() as Row[];
  const digests = rows.map((r) => r.digest);

  const appNames = new Map<string, string>();
  for (const h of db.prepare("select id, profile_json from hosts").all() as { id: string; profile_json: string }[]) {
    try { appNames.set(h.id, String(JSON.parse(h.profile_json).name ?? h.id)); } catch { appNames.set(h.id, h.id); }
  }
  const actorNames = new Map<string, string>();
  for (const a of db.prepare("select id, name from actors where name is not null order by epoch").all() as { id: string; name: string }[]) actorNames.set(a.id, a.name);

  // App each mod was made for: the host of the build that produced it, else the host of its first install.
  const builtFor = new Map<string, string>();
  for (const b of db.prepare(`select b.digest, i.host_id from builds b join intents i on i.id = b.intent_id
    where b.digest is not null order by b.created_at`).all() as { digest: string; host_id: string }[]) {
    if (!builtFor.has(b.digest)) builtFor.set(b.digest, b.host_id);
  }

  const installs = new Map<string, InstallRow[]>();
  if (digests.length) {
    const all = db.prepare("select digest, actor_id, host_id, config_json, created_at from installs where removed_at is null order by created_at").all() as InstallRow[];
    for (const i of all) (installs.get(i.digest) ?? installs.set(i.digest, []).get(i.digest)!).push(i);
  }

  let items: MarketItem[] = [];
  for (const r of rows) {
    let m: ModManifest;
    try { m = JSON.parse(r.manifest_json) as ModManifest; } catch { continue; }
    const ins = installs.get(r.digest) ?? [];
    const via = (i: InstallRow) => { try { return String(JSON.parse(i.config_json).via); } catch { return ""; } };
    const inherits = ins.filter((i) => via(i) === "registry" && i.actor_id !== r.creator_actor).length;
    const gifts = ins.filter((i) => via(i) === "gift").length;
    const econ = m.economics ?? { inventCredits: 0, inheritCredits: 0, rebateBps: 0, hostDevBps: 0 };
    const share = inheritSplit(econ.inheritCredits, { rebateBps: econ.rebateBps, hostDevBps: econ.hostDevBps, hasParent: false }).creator;
    const appId = builtFor.get(r.digest) ?? ins[0]?.host_id ?? null;
    const creatorId = r.creator_actor ?? "unknown";
    items.push({
      digest: r.digest,
      kind: r.kind,
      title: r.title,
      description: m.description ?? "",
      icon: m.icon || "sparkles",
      capabilityKey: r.capability_key,
      creator: { id: creatorId, name: actorNames.get(creatorId) ?? titleCase(creatorId) },
      app: appId ? { id: appId, name: appNames.get(appId) ?? titleCase(appId) } : null,
      inheritPrice: econ.inheritCredits,
      inventPrice: econ.inventCredits,
      inherits,
      gifts,
      installs: ins.length,
      creatorEarned: inherits * share,
      publishedAt: r.published_at,
      preview: previewOf(m),
    });
  }

  // Facets come from everything published, before the app/kind filter, so the filter never hides its own options.
  const apps = [...new Map(items.filter((i) => i.app).map((i) => [i.app!.id, i.app!])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const kinds = [...new Set(items.map((i) => i.kind))].sort();

  if (q.app) items = items.filter((i) => i.app?.id === q.app);
  if (q.kind) items = items.filter((i) => i.kind === q.kind);
  const byNew = (a: MarketItem, b: MarketItem) => b.publishedAt.localeCompare(a.publishedAt);
  items.sort(q.sort === "new" ? byNew : (a, b) => b.inherits - a.inherits || b.installs - a.installs || byNew(a, b));
  return { items: items.slice(0, Math.min(Math.max(q.limit ?? 200, 1), 500)), apps, kinds };
}
