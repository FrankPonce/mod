import { useEffect, useMemo, useState } from "react";
import { Coins, Download, Gift, Store, User } from "lucide-react";
import { ModIcon } from "../mod/ModFrame.tsx";
import { PetSvg, type Worn } from "../pet/art.tsx";
import { sanitizeSvg } from "../pet/sanitize.ts";
import { slotOf } from "../pet/wardrobe.ts";

// Mirrors apps/engine/src/market.ts (GET /api/market). Kept local so the host bundle never imports engine code.
type Preview =
  | { type: "theme"; accent: { l: number; c: number; h: number } | null; bgL: number; background: string | null; font: string | null }
  | { type: "pack"; thumbs: string[]; total: number }
  | { type: "ui"; placement: string; slots: string[] }
  | { type: "setting"; keys: string[] }
  | { type: "content"; action: string; label: string | null; count: number | null; items?: ContentItem[] }
  | { type: "none" };

type ContentItem = { name: string; slot: string | null; category: string | null; svg: string | null };

type Item = {
  digest: string; kind: string; title: string; description: string; icon: string; capabilityKey: string;
  creator: { id: string; name: string }; app: { id: string; name: string } | null;
  inheritPrice: number; inventPrice: number; inherits: number; gifts: number; installs: number; creatorEarned: number;
  publishedAt: string; preview: Preview;
};
type MarketData = { items: Item[]; apps: { id: string; name: string }[]; kinds: string[] };
type Sort = "popular" | "new";

const KIND_LABEL: Record<string, string> = {
  theme: "Theme", setting: "App setting", content: "App content", feature: "Feature", card: "Live card", section: "Section",
};
const kindLabel = (k: string) => KIND_LABEL[k] ?? k;

// The demo apps' display names (a host card's own name is used for any other app).
const APP_NAME: Record<string, string> = { purr: "Messages", palabra: "Flashcards", pet: "Mochi" };
const appName = (a: { id: string; name: string }) => APP_NAME[a.id] ?? a.name;

// Engine timestamps are SQLite `datetime('now')`: UTC without a zone marker.
const toDate = (s: string) => new Date(s.includes("T") ? s : `${s.replace(" ", "T")}Z`);
function ago(s: string) {
  const sec = Math.max(0, (Date.now() - toDate(s).getTime()) / 1000);
  if (sec < 60) return "just now";
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} h ago`;
  return toDate(s).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function Market() {
  const params = new URLSearchParams(window.location.search);
  const [sort, setSort] = useState<Sort>(params.get("sort") === "new" ? "new" : "popular");
  const [app, setApp] = useState(params.get("app") ?? "");
  const [kind, setKind] = useState(params.get("kind") ?? "");
  const [data, setData] = useState<MarketData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { document.title = "MOD · Marketplace"; }, []);

  // Keep the URL shareable: /market?sort=new&app=purr&kind=theme
  useEffect(() => {
    const p = new URLSearchParams();
    if (sort !== "popular") p.set("sort", sort);
    if (app) p.set("app", app);
    if (kind) p.set("kind", kind);
    const qs = p.toString();
    history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [sort, app, kind]);

  useEffect(() => {
    const ctrl = new AbortController();
    const load = () =>
      fetch(`/api/market?sort=${sort}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((d: MarketData) => { setData(d); setError(null); })
        .catch((e: Error) => { if (e.name !== "AbortError") setError(e.message); });
    load();
    const onFocus = () => load();
    addEventListener("focus", onFocus);
    return () => { ctrl.abort(); removeEventListener("focus", onFocus); };
  }, [sort]);

  // Filtering is client-side so the facet lists stay complete and switching is instant.
  const items = useMemo(
    () => (data?.items ?? []).filter((i) => (!app || i.app?.id === app) && (!kind || i.kind === kind)),
    [data, app, kind],
  );
  // Known apps are always offered, even before anyone has published a mod for them.
  const appOptions = useMemo(() => {
    const m = new Map(Object.entries(APP_NAME));
    for (const a of data?.apps ?? []) m.set(a.id, appName(a));
    return [...m].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  }, [data]);
  const totals = useMemo(() => {
    const all = data?.items ?? [];
    return { mods: all.length, installs: all.reduce((n, i) => n + i.installs, 0), earned: all.reduce((n, i) => n + i.creatorEarned, 0) };
  }, [data]);

  return (
    <div className="min-h-full bg-bg text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-6 pb-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-on-accent" aria-hidden>
              <Store className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">MOD Marketplace</h1>
              <p className="text-sm text-muted">
                Features people asked for, built once. Inherit one for less; its creator earns 20%.
              </p>
            </div>
          </div>
          {data && (
            <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <Stat label="mods published" value={totals.mods} />
              <Stat label="installs" value={totals.installs} />
              <Stat label="credits earned by creators" value={totals.earned} />
            </dl>
          )}
          <div className="grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap" role="group" aria-label="Sort and filter">
            <fieldset className="col-span-2 flex justify-self-start rounded-full border border-line bg-surface2 p-0.5">
              <legend className="sr-only">Sort by</legend>
              {(["popular", "new"] as const).map((s) => (
                <label
                  key={s}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                    sort === s ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  <input type="radio" name="sort" value={s} checked={sort === s} onChange={() => setSort(s)} className="sr-only" />
                  {s === "popular" ? "Popular" : "New"}
                </label>
              ))}
            </fieldset>
            <Select label="App" value={app} onChange={setApp} options={appOptions} all="All apps" />
            <Select label="Kind" value={kind} onChange={setKind} options={(data?.kinds ?? []).map((k) => ({ value: k, label: kindLabel(k) }))} all="All kinds" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <p className="sr-only" aria-live="polite">{data ? `${plural(items.length, "mod")} shown` : ""}</p>
        {error && !data ? (
          <div role="alert" className="rounded-mod border border-line bg-surface p-6 text-center">
            <p className="font-medium">Couldn't load the marketplace.</p>
            <p className="mt-1 text-sm text-muted">{error}. Is the engine running?</p>
          </div>
        ) : !data ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading mods">
            {Array.from({ length: 6 }, (_, i) => <li key={i} className="mod-skeleton h-64 rounded-mod" />)}
          </ul>
        ) : items.length === 0 ? (
          <div className="rounded-mod border border-dashed border-line bg-surface p-8 text-center">
            <p className="font-medium">{data.items.length ? "No mods match these filters." : "No mods published yet."}</p>
            <p className="mt-1 text-sm text-muted">
              {data.items.length ? "Try another app or kind." : "Ask an app for a feature; once it's built it shows up here."}
            </p>
            {(app || kind) && (
              <button onClick={() => { setApp(""); setKind(""); }} className="mt-4 rounded-full bg-accent px-4 py-2 text-sm font-medium text-on-accent">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => <li key={i.digest} className="flex"><ModCard item={i} /></li>)}
          </ul>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="sr-only">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
      <span className="text-muted" aria-hidden>{label}</span>
    </div>
  );
}

function Select({ label, value, onChange, options, all }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; all: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-9 w-full rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        <option value="">{all}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function ModCard({ item: i }: { item: Item }) {
  const titleId = `mod-${i.digest.slice(0, 12)}`;
  return (
    <article aria-labelledby={titleId} className="flex w-full flex-col overflow-hidden rounded-mod border border-line bg-surface shadow-sm">
      <PreviewArt item={i} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface2 text-accent" aria-hidden>
            <ModIcon name={i.icon.replace(/^lucide-/, "")} className="size-4" />
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 text-xs font-medium text-muted">{kindLabel(i.kind)}</span>
          {i.app && <span className="truncate text-xs text-muted">for {appName(i.app)}</span>}
        </div>
        <h2 id={titleId} className="line-clamp-2 font-semibold leading-snug">{i.title}</h2>
        {i.description && <p className="line-clamp-2 text-sm text-muted">{i.description}</p>}
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <User className="size-3.5" aria-hidden />
          <span>by <span className="font-medium text-ink">{i.creator.name}</span></span>
          <span aria-hidden>·</span>
          <time dateTime={toDate(i.publishedAt).toISOString()} title={toDate(i.publishedAt).toLocaleString()}>{ago(i.publishedAt)}</time>
        </p>
        <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-3 text-xs">
          <Metric icon={<Coins className="size-3.5" />} label="Inherit price" value={`${i.inheritPrice} cr`} />
          <Metric icon={<Download className="size-3.5" />} label="Downloads" value={String(i.inherits + i.gifts)}
            hint={i.gifts ? `${plural(i.inherits, "inherit")}, ${plural(i.gifts, "gift")}` : plural(i.inherits, "inherit")} />
          <Metric icon={<Gift className="size-3.5" />} label="Creator earned" value={`${i.creatorEarned} cr`} />
        </dl>
      </div>
    </article>
  );
}

function Metric({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5" title={hint}>
      <dt className="flex items-center gap-1 text-muted"><span aria-hidden>{icon}</span>{label}</dt>
      <dd className="font-semibold tabular-nums text-ink">{value}{hint && <span className="sr-only"> ({hint})</span>}</dd>
    </div>
  );
}

// A small, honest picture of what the mod is: palette for themes, stickers for packs, placement for generated UI.
function PreviewArt({ item: i }: { item: Item }) {
  const p = i.preview;
  const box = "relative h-28 shrink-0 overflow-hidden border-b border-line";
  if (p.type === "theme") {
    const hue = p.accent?.h ?? 270;
    const bg = `oklch(${p.bgL} 0.02 ${hue})`;
    const surface = `oklch(${Math.min(p.bgL + 0.06, 0.4)} 0.025 ${hue})`;
    const accent = p.accent ? `oklch(${p.accent.l} ${p.accent.c} ${p.accent.h})` : "var(--mod-accent)";
    return (
      <div className={box} style={{ background: bg }} role="img" aria-label={`Theme preview: dark background${p.accent ? " with a coloured accent" : ""}${p.background ? " and a background photo" : ""}`}>
        {p.background && <img src={p.background} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-45" />}
        <div className="absolute inset-x-4 top-4 flex flex-col gap-2">
          <span className="h-5 w-3/5 rounded-full" style={{ background: surface }} />
          <span className="ml-auto h-5 w-2/5 rounded-full" style={{ background: accent }} />
          <span className="h-5 w-1/2 rounded-full" style={{ background: surface }} />
        </div>
        {p.font && <span className="absolute right-3 bottom-2 rounded bg-surface/80 px-1.5 text-[11px] text-ink">{p.font}</span>}
      </div>
    );
  }
  if (p.type === "pack") {
    return (
      <div className={`${box} flex items-center justify-center gap-2 bg-surface2 px-3`} role="img" aria-label={`Pack of ${p.total} images`}>
        {p.thumbs.map((t) => <img key={t} src={t} alt="" loading="lazy" className="size-16 rounded-lg bg-surface object-contain p-1 sm:size-[4.5rem]" />)}
        {p.total > p.thumbs.length && <span className="text-xs font-medium text-muted">+{p.total - p.thumbs.length}</span>}
      </div>
    );
  }
  if (p.type === "ui") return <PlacementArt placement={p.placement} slots={p.slots} icon={i.icon} />;
  if (p.type === "content" && p.items?.some((it) => it.svg && slotOf(it.slot))) return <WardrobeArt item={i} items={p.items} />;
  const label = p.type === "setting" ? p.keys.join(", ") || "App setting"
    : p.type === "content" ? `${p.label ?? p.action}${p.count ? ` · ${plural(p.count, "item")}` : ""}` : kindLabel(i.kind);
  return (
    <div className={`${box} flex items-center justify-center gap-2 bg-surface2 px-4 text-center`}>
      <ModIcon name={i.icon.replace(/^lucide-/, "")} className="size-6 shrink-0 text-accent" aria-hidden />
      <span className="line-clamp-2 text-sm font-medium text-ink">{label}</span>
    </div>
  );
}

// Tiny phone wireframe highlighting the slot the generated UI lives in.
function PlacementArt({ placement, slots, icon }: { placement: string; slots: string[]; icon: string }) {
  const on = (s: string) => slots.includes(s);
  const hi = "bg-accent text-on-accent";
  const lo = "bg-line";
  const ic = <ModIcon name={icon.replace(/^lucide-/, "")} className="size-3" aria-hidden />;
  return (
    <div className="relative flex h-28 shrink-0 items-center gap-4 overflow-hidden border-b border-line bg-surface2 px-4" role="img" aria-label={`Lives in: ${placement}`}>
      <div className="flex h-24 w-14 shrink-0 flex-col gap-1 rounded-lg border-2 border-ink/70 bg-surface p-1">
        <div className="flex h-3 items-center justify-end gap-0.5">
          <span className={`h-2 w-5 rounded-sm ${lo}`} />
          <span className={`grid size-3 place-items-center rounded-sm ${on("header.actions") ? hi : lo}`}>{on("header.actions") && ic}</span>
        </div>
        <div className={`flex-1 rounded-sm ${on("screen") || on("inline.card") || slots.some((s) => s.startsWith("message.renderer")) ? "bg-accent/25 ring-1 ring-accent" : "bg-surface2"}`} />
        {on("composer.tray") && <div className="h-4 rounded-sm bg-accent/25 ring-1 ring-accent" />}
        {(on("composer.actions") || on("composer.tray")) && (
          <div className="flex h-3 items-center gap-0.5">
            <span className={`grid size-3 place-items-center rounded-sm ${on("composer.actions") ? hi : lo}`}>{on("composer.actions") && ic}</span>
            <span className={`h-2 flex-1 rounded-sm ${lo}`} />
          </div>
        )}
        {on("nav.tab") && (
          <div className="flex h-3 items-center justify-around">
            <span className={`h-2 w-2 rounded-sm ${lo}`} />
            <span className={`grid size-3 place-items-center rounded-sm ${hi}`}>{ic}</span>
            <span className={`h-2 w-2 rounded-sm ${lo}`} />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted">Lives in</p>
        <p className="text-sm font-medium text-ink">{placement}</p>
      </div>
    </div>
  );
}

// Drawn clothing (wardrobe.add): sanitize each item's SVG exactly like the pet app does, then show Mochi wearing it.
function WardrobeArt({ item: i, items }: { item: Item; items: ContentItem[] }) {
  const worn = useMemo(() => {
    const out: Worn[] = [];
    items.forEach((it, n) => {
      const slot = slotOf(it.slot);
      if (!slot || !it.svg || out.some((w) => w.slot === slot)) return; // one item per slot, like an outfit
      const svg = sanitizeSvg(it.svg, `mk-${i.digest.slice(0, 8)}-${n}`);
      if (svg) out.push({ slot, key: `${n}`, node: <g dangerouslySetInnerHTML={{ __html: svg }} /> });
    });
    return out;
  }, [i.digest, items]);
  const names = items.map((it) => it.name);
  return (
    <div className="relative flex h-28 shrink-0 items-center gap-3 overflow-hidden border-b border-line bg-surface2 px-3"
      role="img" aria-label={`Mochi wearing ${names.join(", ")}`}>
      <div className="pet-root size-24 shrink-0" aria-hidden>
        <PetSvg mood="happy" asleep={false} eating={false} worn={worn} className="size-full" />
      </div>
      <ul className="flex min-w-0 flex-wrap gap-1" aria-hidden>
        {names.map((n, k) => (
          <li key={k} className="truncate rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-ink">{n}</li>
        ))}
      </ul>
    </div>
  );
}
