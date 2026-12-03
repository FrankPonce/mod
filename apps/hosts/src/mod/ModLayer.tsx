// Host-side MOD layer (slice 1): Ask sheet, progressive placeholder, installed theme mod + toggle.
// Moves into @mod/sdk once stable. Colours only via token roles.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Loader2, Moon, Palette as PaletteIcon, Sparkles, Sun, X } from "lucide-react";
import type { HostCard, IntentDecision, ModManifest, Quote, ThemeRecipe, TokenRole } from "@mod/contract";
import { accentFromHex, darkPalette, DEFAULT_RECIPE, lightAccent, ROLE_VARS, type Palette } from "@mod/sdk/theme";
import { backgroundCss, safeHex, safeImageUrl, withAppearanceActions, type Look } from "@mod/sdk";
import { subscribeEvents } from "../events.ts";
import { ModFrame, ModIcon, type ActionHandler, type DataProvider } from "./ModFrame.tsx";
import { CheckoutSheet, FullscreenHint, isPhoneMode } from "./phone.tsx";

type Install = { id: string; digest: string; via: string; manifest: ModManifest };
type AskResult = { intentId: string; decision: IntentDecision; quote: Quote; registry: { digest: string; title: string; price: number; creator: string } | null; balance: number | null };
type Pending = { label: string; slot: string; icon: string } | null;

type Ctx = {
  actor: string; host: string; installs: Install[]; balance: number | null; pending: Pending; stage: string | null;
  openAsk: () => void; theme: "light" | "dark"; toggleTheme: (x: number, y: number) => void;
  card: HostCard; data: DataProvider; toast: (t: string) => void;
  /** Digest installed in this session (build or inherit) — hosts may open it once. */
  justInstalled: string | null; clearJustInstalled: () => void;
  /** Apps register what mods may do (actions) and where the user is (thread) from inside their UI. */
  actRef: { current: ActionHandler | undefined }; threadRef: { current: string | null };
  gift: { from: string; title: string; digest: string } | null; clearGift: () => void;
  refresh: () => Promise<void>; setJustInstalled: (d: string) => void;
  /** A mod screen opened from a header button, shown as a sheet by the MOD layer (works in any app). */
  openScreen: (digest: string | null) => void;
  appearanceAct: ActionHandler;
  themes: Install[]; activeThemeDigest: string | null; chooseTheme: (digest: string | null) => void;
};
const ModCtx = createContext<Ctx | null>(null);
export const useMod = () => useContext(ModCtx)!;

const json = async <T,>(url: string, body?: unknown): Promise<T> => {
  const r = await fetch(url, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined);
  return r.json() as Promise<T>;
};

// Instant intent sketch (§14.1 step 1): no network, one frame.
function sketch(text: string): Pending {
  const t = text.toLowerCase();
  if (/dark|night|theme/.test(t)) return { label: "Dark mode", slot: "header.actions", icon: "moon" };
  return null;
}

function readLightPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const out = {} as Palette;
  for (const [role, v] of Object.entries(ROLE_VARS) as [TokenRole, string][]) out[role] = cs.getPropertyValue(v).trim();
  return out;
}

// ---------- Top-up (CREEM test checkout in a new tab; verified when the user comes back) ----------
const PENDING = "mod.topup.pending";
export async function startTopup(actor: string, host: string, size: 1000 | 3000) {
  const inApp = isPhoneMode(); // QR-opened phones: checkout as a sheet inside the app; elsewhere a new tab
  const r = await json<{ url?: string; checkoutId?: string; error?: string }>("/api/topup", { actor, size, returnUrl: `${location.origin}/${host}?as=${actor}&topup=1${inApp ? "&embedded=1" : ""}` });
  if (r.error || !r.url) throw new Error(r.error ?? "checkout failed");
  localStorage.setItem(PENDING, JSON.stringify({ actor, checkoutId: r.checkoutId, at: Date.now() }));
  if (inApp) dispatchEvent(new CustomEvent("mod:checkout", { detail: r.url }));
  else window.open(r.url, "_blank", "noopener");
  return { inApp };
}
async function checkPendingTopup(actor: string, onDone: (granted: number, balance: number) => void) {
  const fromUrl = new URLSearchParams(location.search).get("checkout_id");
  let pending: { actor: string; checkoutId: string; at: number } | null = null;
  try { pending = JSON.parse(localStorage.getItem(PENDING) ?? "null"); } catch { pending = null; }
  const checkoutId = fromUrl ?? (pending?.actor === actor ? pending.checkoutId : null);
  if (!checkoutId) return;
  if (pending && Date.now() - pending.at > 3_600_000) { localStorage.removeItem(PENDING); return; }
  const r = await json<{ status?: string; granted?: number; balance?: number; error?: string }>("/api/topup/verify", { actor, checkoutId });
  if (r.status === "done") {
    localStorage.removeItem(PENDING);
    if (r.granted) onDone(r.granted, r.balance ?? 0);
    if (fromUrl) history.replaceState(null, "", location.pathname + location.search.replace(/[?&](checkout_id|topup|order_id|customer_id|product_id|request_id|signature)=[^&]*/g, "").replace(/^&/, "?"));
  }
}

export function ModProvider({ actor, card: inputCard, data, children }: { actor: string; card: HostCard; data: DataProvider; children: ReactNode }) {
  const card = useMemo(() => withAppearanceActions(inputCard), [inputCard]);
  const host = card.hostId;
  // Appearance layer (SDK): background + accent are the user's own choices, independent of light/dark mode.
  const lookKey = `mod.look.${actor}.${host}`;
  const [look, setLook] = useState<Look>(() => {
    try { return { background: null, accentHex: null, ...(JSON.parse(localStorage.getItem(lookKey) ?? "{}") as Partial<Look>) }; }
    catch { return { background: null, accentHex: null }; }
  });
  const saveLook = (next: Look) => { localStorage.setItem(lookKey, JSON.stringify(next)); setLook(next); };
  const appearanceAct: ActionHandler = (action, args, from) => {
    if (action === "appearance.get") {
      // What the user actually sees: their own pick, else the active theme's picture.
      const themeBg = (themeMod?.manifest.config as { background?: { src: string } | null } | undefined)?.background?.src ?? null;
      const assets = (from.manifest.config as { assets?: { id: string; src?: string }[] }).assets ?? [];
      const effective = look.background ?? themeBg;
      return { background: assets.find((a) => a.src === effective)?.id ?? effective, accentHex: look.accentHex, mode: theme, source: look.background ? "user" : themeBg ? "theme" : "none" };
    }
    if (action !== "appearance.set") throw new Error("Unknown appearance action");
    const next = { ...look };
    if ("background" in args) {
      const v = args.background;
      // An asset id from the calling mod's own pack, or a safe image URL.
      const asset = typeof v === "string" ? ((from.manifest.config as { assets?: { id: string; src?: string; url: string }[] }).assets ?? []).find((x) => x.id === v) : null;
      next.background = v === null ? null : asset ? safeImageUrl(asset.src ?? asset.url) : safeImageUrl(v);
    }
    if ("accentHex" in args) next.accentHex = args.accentHex === null ? null : safeHex(args.accentHex);
    saveLook(next);
    if (args.mode === "light" || args.mode === "dark") { setTheme(args.mode); localStorage.setItem(`mod.theme.${actor}.${host}`, args.mode); }
    return { ...next, mode: args.mode ?? theme };
  };
  const [toastText, setToastText] = useState<string | null>(null);
  const [justInstalled, setJustInstalled] = useState<string | null>(null);
  const [gift, setGift] = useState<Ctx["gift"]>(null);
  const [screen, setScreen] = useState<string | null>(null);
  const actRef = useRef<ActionHandler | undefined>(undefined);
  const threadRef = useRef<string | null>(null);
  const toast = useCallback((t: string) => { setToastText(t); setTimeout(() => setToastText((x) => (x === t ? null : x)), 2600); }, []);
  const [installs, setInstalls] = useState<Install[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [stage, setStage] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const checkRef = useRef<() => void>(() => undefined);
  const [theme, setTheme] = useState<"light" | "dark">(() => (localStorage.getItem(`mod.theme.${actor}.${host}`) as "dark") ?? "light");
  const light = useRef<Palette | null>(null);

  useEffect(() => {
    const check = () => void checkPendingTopup(actor, (granted, bal) => { setBalance(bal); toast(`+${granted.toLocaleString()} credits added 🎉`); });
    check();
    const open = (e: Event) => setCheckoutUrl((e as CustomEvent<string>).detail);
    addEventListener("focus", check);
    addEventListener("mod:checkout", open);
    checkRef.current = check;
    return () => { removeEventListener("focus", check); removeEventListener("mod:checkout", open); };
  }, [actor]); // eslint-disable-line react-hooks/exhaustive-deps
  const refresh = useCallback(async () => {
    setInstalls(await json<Install[]>(`/api/installs?actor=${actor}&host=${host}`));
    const c = await json<{ balance?: number }>(`/api/credits/${actor}`);
    if (typeof c.balance === "number") setBalance(c.balance);
  }, [actor, host]);

  useEffect(() => { light.current = readLightPalette(); void refresh(); }, [refresh]);
  // Any app joins MOD by registering its card; the engine knows nothing app-specific until then.
  useEffect(() => { void json("/api/hosts", card); }, [card]);
  useEffect(() => subscribeEvents(actor, (ev) => {
    if ("actor" in ev && ev.actor !== actor) return;
    if (ev.type === "build.stage") setStage(ev.label);
    if (ev.type === "build.ready") { setStage(null); setPending(null); setJustInstalled(ev.digest); void refresh(); }
    if (ev.type === "build.failed") { setStage(`Failed: ${ev.reason}${ev.refunded ? " · credits refunded" : ""}`); setPending(null); setTimeout(() => setStage(null), 6000); }
    if (ev.type === "credits.changed") setBalance(ev.balance);
    if (ev.type === "mod.revoked") void refresh();
    if (ev.type === "demo.reset") {
      for (const k of Object.keys(localStorage)) if (k.startsWith("mod.")) localStorage.removeItem(k);
      location.reload();
    }
    if (ev.type === "mod.gifted" && ev.to === actor && ev.host === host) { setGift({ from: ev.from, title: ev.title, digest: ev.digest }); setJustInstalled(ev.digest); void refresh(); }
  }, () => void refresh()), [actor, host, refresh]);

  // The most recently installed theme wins (e.g. a custom "dark + orange + flowers" over a plain dark mode).
  const themes = installs.filter((i) => i.manifest.kind === "theme");
  const activeKey = `mod.activeTheme.${actor}.${host}`;
  const [activeTheme, setActiveTheme] = useState<string | null>(() => localStorage.getItem(activeKey));
  // Active theme: the user's pick ("none" = app default), else the newest one.
  const themeMod = activeTheme === "none" ? undefined : themes.find((t) => t.digest === activeTheme) ?? [...themes].reverse()[0];
  const chooseTheme = (digest: string | null) => {
    localStorage.setItem(activeKey, digest ?? "none");
    setActiveTheme(digest ?? "none");
    const m = digest ? themes.find((t) => t.digest === digest) : null;
    const mode = digest ? ((m?.manifest.config as { mode?: "light" | "dark" | null })?.mode ?? "dark") : "light";
    setTheme(mode); localStorage.setItem(`mod.theme.${actor}.${host}`, mode);
  };
  // A theme installed just now applies its own mode (only if it asked for one) and clears older user choices it replaces.
  useEffect(() => {
    const m = justInstalled ? installs.find((i) => i.digest === justInstalled && i.manifest.kind === "theme") : null;
    if (!m) return;
    const cfg = m.manifest.config as { mode?: "light" | "dark" | null; background?: { src: string } | null; recipe?: ThemeRecipe };
    if (cfg.mode) { setTheme(cfg.mode); localStorage.setItem(`mod.theme.${actor}.${host}`, cfg.mode); }
    saveLook({ background: cfg.background?.src ? null : look.background, accentHex: cfg.recipe?.accentHue != null ? null : look.accentHex });
  }, [justInstalled, installs, actor, host]); // eslint-disable-line react-hooks/exhaustive-deps

  // Palette: dark mode uses the theme recipe (or the default); the accent (user's or theme's) applies in BOTH modes.
  useEffect(() => {
    const root = document.documentElement;
    for (const v of Object.values(ROLE_VARS)) root.style.removeProperty(v);
    if (!light.current) return;
    const recipe: ThemeRecipe = (themeMod?.manifest.config as { recipe?: ThemeRecipe } | undefined)?.recipe ?? DEFAULT_RECIPE;
    const userAccent = look.accentHex ? accentFromHex(look.accentHex) : null;
    const hue = userAccent?.hue ?? recipe.accentHue;
    const chroma = userAccent?.chroma ?? recipe.accentChroma ?? 0.16;
    if (theme === "dark") {
      const { dark } = darkPalette(light.current, { ...recipe, accentHue: hue ?? null, accentChroma: hue != null ? chroma : recipe.accentChroma });
      for (const [role, v] of Object.entries(ROLE_VARS) as [TokenRole, string][]) root.style.setProperty(v, dark[role]);
      root.style.colorScheme = "dark";
    } else {
      if (hue != null) for (const [role, val] of Object.entries(lightAccent(hue, chroma)) as [TokenRole, string][]) root.style.setProperty(ROLE_VARS[role], val);
      root.style.colorScheme = "light";
    }
    // Reference look ("make it look like Instagram DMs"): exact researched tokens for its own mode, plus an optional
    // gradient on outgoing/primary surfaces. Only hex values reach CSS.
    const ref = (themeMod?.manifest.config as { look?: { mode: "light" | "dark"; tokens: Partial<Record<TokenRole, string>>; bubbleOutGradient: string[] | null; gradientAngle: number | null } } | undefined)?.look;
    delete root.dataset.modGrad; root.style.removeProperty("--mod-bubble-out-image");
    const hexOk = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-fA-F]{6}$/.test(x);
    if (ref && ref.mode === theme) {
      for (const [role, val] of Object.entries(ref.tokens ?? {}) as [TokenRole, string][]) if (hexOk(val) && ROLE_VARS[role]) root.style.setProperty(ROLE_VARS[role], val);
      const stops = (ref.bubbleOutGradient ?? []).filter(hexOk);
      if (stops.length >= 2) {
        root.style.setProperty("--mod-bubble-out-image", `linear-gradient(${Math.round(ref.gradientAngle ?? 180)}deg, ${stops.join(", ")})`);
        root.dataset.modGrad = "1";
      }
    }
  }, [theme, themeMod, look.accentHex]);

  // Design tokens from the active theme (any app): type scale, font family, corner radius, hidden regions.
  useEffect(() => {
    const root = document.documentElement;
    const t = (themeMod?.manifest.config as { tokens?: { fontScale?: number | null; fontFamily?: string | null; radiusPx?: number | null; hide?: string[] } } | undefined)?.tokens ?? {};
    if (t.radiusPx != null) root.style.setProperty("--mod-radius", `${Math.max(0, Math.min(32, t.radiusPx))}px`); else root.style.removeProperty("--mod-radius");
    if (t.fontScale) { root.style.setProperty("--mod-font-scale", String(Math.max(0.8, Math.min(1.6, t.fontScale)))); root.dataset.modScale = "1"; }
    else { root.style.removeProperty("--mod-font-scale"); delete root.dataset.modScale; }
    let link = document.getElementById("mod-font") as HTMLLinkElement | null;
    if (t.fontFamily && /^[A-Za-z0-9 ]{2,40}$/.test(t.fontFamily)) {
      if (!link) { link = document.createElement("link"); link.id = "mod-font"; link.rel = "stylesheet"; document.head.appendChild(link); }
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(t.fontFamily).replace(/%20/g, "+")}:wght@400;600;700&display=swap`;
      root.style.setProperty("--mod-font", `"${t.fontFamily}", system-ui, sans-serif`);
    } else { link?.remove(); root.style.removeProperty("--mod-font"); }
    const allowed = new Set((card.regions ?? []).filter((r) => r.hideable).map((r) => r.id));
    let style = document.getElementById("mod-hide") as HTMLStyleElement | null;
    const rules = (t.hide ?? []).filter((id) => allowed.has(id)).map((id) => `[data-region=${JSON.stringify(id)}]{display:none!important}`).join("");
    if (rules) { if (!style) { style = document.createElement("style"); style.id = "mod-hide"; document.head.appendChild(style); } style.textContent = rules; }
    else style?.remove();
  }, [themeMod, card.regions]);

  // Background picture: the user's choice, else the theme's; shown in light AND dark mode.
  useEffect(() => {
    const root = document.documentElement;
    const src = look.background ?? (themeMod?.manifest.config as { background?: { src: string } | null } | undefined)?.background?.src ?? null;
    if (!src) { root.style.removeProperty("--mod-bg-image"); delete root.dataset.modBg; }
    else { root.style.setProperty("--mod-bg-image", backgroundCss(src)); root.dataset.modBg = "1"; }
  }, [look.background, themeMod]);

  const toggleTheme = (x: number, y: number) => {
    const next = theme === "light" ? "dark" : "light";
    localStorage.setItem(`mod.theme.${actor}.${host}`, next);
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { setTheme(next); return; }
    const t = doc.startViewTransition(() => setTheme(next));
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    void t.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" },
    ));
  };

  const ctx: Ctx = { actor, host, installs, balance, pending, stage, openAsk: () => setAskOpen(true), theme, toggleTheme, card, data, toast,
    justInstalled, clearJustInstalled: () => setJustInstalled(null), actRef, threadRef, gift, clearGift: () => setGift(null),
    refresh, setJustInstalled, openScreen: setScreen, appearanceAct, themes, activeThemeDigest: themeMod?.digest ?? null, chooseTheme };
  const screenInstall = installs.find((i) => i.digest === screen);
  return (
    <ModCtx.Provider value={ctx}>
      {children}
      {askOpen && <AskSheet onClose={() => setAskOpen(false)} onSketch={setPending} onDone={refresh} onInstalled={setJustInstalled} />}
      {checkoutUrl && <CheckoutSheet url={checkoutUrl} onClose={(paid) => { setCheckoutUrl(null); if (paid) checkRef.current(); }} />}
      {!checkoutUrl && <FullscreenHint />}
      {screenInstall && (
        <div className="fixed inset-0 z-40 flex flex-col bg-bg" role="dialog" aria-label={screenInstall.manifest.title}>
          <div className="flex items-center justify-between border-b border-line bg-surface px-4 pb-2.5 pt-[max(12px,env(safe-area-inset-top))]">
            <div className="text-[15px] font-semibold">{screenInstall.manifest.title}</div>
            <button aria-label="Close" onClick={() => setScreen(null)} className="grid h-9 w-9 place-items-center rounded-full bg-surface2"><X size={18} /></button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col"><ModScreen install={screenInstall} /></div>
        </div>
      )}
      {toastText && <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[85%] rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-lg">{toastText}</div>}
    </ModCtx.Provider>
  );
}

/** Header actions slot: placeholder while building, then the installed contributions. */
export function HeaderActions() {
  const { installs, pending, theme, toggleTheme, openAsk, openScreen, justInstalled, clearJustInstalled, themes, activeThemeDigest, chooseTheme } = useMod();
  const hasTheme = installs.some((i) => i.manifest.kind === "theme");
  const [picker, setPicker] = useState(false);
  const buttons = useSlot("header.actions").filter((b) => b.contribution.template === "button");
  // A header mod installed just now opens its screen once.
  useEffect(() => {
    if (justInstalled && buttons.some((b) => b.digest === justInstalled)) { openScreen(justInstalled); clearJustInstalled(); }
  }, [justInstalled, buttons, openScreen, clearJustInstalled]);
  return (
    <div className="flex items-center gap-1">
      {pending?.slot === "header.actions" && (
        <div aria-label={`${pending.label} is being built`} className="mod-skeleton h-9 w-9 rounded-full" />
      )}
      {buttons.map((b) => b.contribution.template === "button" && (
        <button key={b.id} aria-label={b.contribution.label} onClick={() => openScreen(b.digest)}
          className="mod-pop grid h-9 w-9 place-items-center rounded-full bg-surface2 text-accent transition active:scale-95">
          <ModIcon name={b.contribution.icon} size={18} />
        </button>
      ))}
      {themes.length >= 2 && (
        // 2+ themes: a binary toggle no longer fits the user's model, so it becomes a theme selector.
        <div className="relative">
          <button aria-label="Choose a theme" aria-haspopup="menu" aria-expanded={picker} onClick={() => setPicker((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-ink transition active:scale-95">
            <PaletteIcon size={18} />
          </button>
          {picker && (
            <div role="menu" className="mod-pop absolute right-0 top-11 z-50 w-60 overflow-hidden rounded-mod border border-line bg-surface p-1 shadow-xl">
              {[{ digest: null as string | null, title: "Default", sub: "The app's own look" }, ...themes.map((t) => ({ digest: t.digest as string | null, title: t.manifest.title, sub: t.manifest.description }))].map((o) => (
                <button key={o.digest ?? "default"} role="menuitemradio" aria-checked={activeThemeDigest === o.digest}
                  onClick={() => { chooseTheme(o.digest); setPicker(false); }}
                  className={`flex w-full items-start gap-2 rounded-[10px] px-3 py-2 text-left text-sm hover:bg-surface2 ${activeThemeDigest === o.digest ? "bg-surface2" : ""}`}>
                  <span className="mt-0.5 w-4 text-accent">{activeThemeDigest === o.digest ? "✓" : ""}</span>
                  <span className="min-w-0"><span className="block truncate font-medium">{o.title}</span><span className="block truncate text-xs text-muted">{o.sub}</span></span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {hasTheme && themes.length < 2 && (
        <button
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={(e) => toggleTheme(e.clientX, e.clientY)}
          className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-ink transition active:scale-95"
          style={{ viewTransitionName: "mod-theme-toggle" }}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      )}
      <button aria-label="Ask MOD for a feature" onClick={openAsk} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-accent transition active:scale-95">
        <Sparkles size={18} />
      </button>
    </div>
  );
}

/** Thin build-progress line under the header (real stage text from the engine). */
export function StageBar() {
  const { stage } = useMod();
  if (!stage) return null;
  return (
    <div className="flex items-center gap-2 border-b border-line bg-surface2 px-4 py-1.5 text-xs text-muted" role="status">
      <Loader2 size={13} className="animate-spin" /> <span className="truncate">{stage}</span>
    </div>
  );
}

function AskSheet({ onClose, onSketch, onDone, onInstalled }: { onClose: () => void; onSketch: (p: Pending) => void; onDone: () => Promise<void>; onInstalled: (digest: string) => void }) {
  const { actor, host, balance, threadRef } = useMod();
  const [text, setText] = useState("");
  const [res, setRes] = useState<AskResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [shortBy, setShortBy] = useState(false);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  const toggle = (qid: string, v: string, multi: boolean) => setPicks((p) => {
    const cur = p[qid] ?? [];
    if (!multi) return { ...p, [qid]: [v] };
    if (v === "all") return { ...p, [qid]: ["all"] };
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur.filter((x) => x !== "all"), v];
    return { ...p, [qid]: next.length ? next : ["all"] };
  });

  const submit = async () => {
    if (!text.trim()) return;
    onSketch(sketch(text)); // placeholder appears immediately
    setBusy(true);
    try {
      const r = await json<AskResult & { error?: string }>("/api/ask", { actor, host, text, threadId: threadRef.current });
      if (r.error) { setNote(r.error); onSketch(null); return; } // e.g. rate limited
      setPicks(Object.fromEntries(r.decision.questions.map((q) => [q.id, q.defaultValue ? [q.defaultValue] : []])));
      setRes(r);
    } finally { setBusy(false); }
  };
  const build = async () => {
    if (!res) return;
    setBusy(true);
    const r = await json<{ needsTopUp?: boolean; error?: string; price?: number; balance?: number }>("/api/builds", { intentId: res.intentId, answers: picks });
    setBusy(false);
    if (r.error) { setNote(r.error); onSketch(null); return; }
    if (r.needsTopUp) { setNote(`This needs ${r.price} credits and you have ${r.balance}. Top up to continue:`); setShortBy(true); onSketch(null); return; }
    const c = res.decision.predictedContributions[0];
    if (c) onSketch({ label: c.label, slot: c.slot, icon: c.icon }); // placeholder where the mod will land
    onClose();
  };
  const inheritIt = async () => {
    if (!res?.registry) return;
    setBusy(true);
    const r = await json<{ error?: string; ms?: number; split?: { creator: number; creatorActor: string | null } }>("/api/install", { actor, host, digest: res.registry.digest });
    setBusy(false);
    if (r.error) { setNote(r.error); onSketch(null); return; }
    onSketch(null);
    await onDone();
    onInstalled(res.registry.digest);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-ink/30" onClick={() => { onSketch(null); onClose(); }}>
      <div className="w-full rounded-t-[22px] border-t border-line bg-surface p-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-accent" /> Ask MOD for a feature</div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span>{balance ?? "…"} credits</span>
            <button type="button" onClick={() => setShortBy(true)} className="font-medium text-accent">Top up</button>
            <button aria-label="Close" onClick={() => { onSketch(null); onClose(); }}><X size={18} /></button>
          </div>
        </div>
        {!res ? (
          <div className="flex gap-2">
            <input autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="e.g. dark mode please" className="h-11 flex-1 rounded-full border border-line bg-bg px-4 text-[15px] outline-none focus:border-accent" />
            <button onClick={submit} disabled={busy} className="h-11 rounded-full bg-accent px-4 text-sm font-medium text-on-accent disabled:opacity-60">
              {busy ? <Loader2 size={16} className="animate-spin" /> : "Ask"}
            </button>
          </div>
        ) : res.decision.decision === "unsupported" ? (
          <p className="text-sm text-muted">{res.decision.unsupportedReason}</p>
        ) : res.registry ? (
          <div>
            <div className="text-[15px] font-semibold">{res.registry.title}</div>
            <p className="mt-1 text-sm text-muted">Already invented by {res.registry.creator}. Install instantly — no AI needed.</p>
            <button onClick={inheritIt} disabled={busy} className="mt-3 h-11 w-full rounded-full bg-accent text-sm font-semibold text-on-accent disabled:opacity-60">
              {busy ? "Installing…" : `Install · ${res.registry.price} credits`}
            </button>
          </div>
        ) : (
          <div>
            <div className="text-[15px] font-semibold">{res.decision.summary}</div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {res.decision.assumptions.map((a) => <li key={a} className="rounded-full bg-surface2 px-2.5 py-1 text-xs text-muted">{a}</li>)}
            </ul>
            {res.decision.questions.map((q) => (
              <fieldset key={q.id} className="mt-3">
                <legend className="mb-1.5 text-sm font-medium">{q.text}</legend>
                {q.kind === "text" && (
                  <input autoFocus value={picks[q.id]?.[0] ?? ""} onChange={(e) => setPicks((p) => ({ ...p, [q.id]: [e.target.value] }))}
                    placeholder="e.g. dogs, dinosaurs, tacos" maxLength={60}
                    className="h-10 w-full rounded-full border border-line bg-bg px-4 text-sm outline-none focus:border-accent" />
                )}
                <div className="flex flex-wrap gap-1.5">
                  {q.options.map((o) => {
                    const on = (picks[q.id] ?? []).includes(o.value);
                    return (
                      <button key={o.value} type="button" aria-pressed={on} disabled={o.disabled} title={o.disabledReason ?? undefined}
                        onClick={() => toggle(q.id, o.value, q.kind === "multi")}
                        className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${on ? "border-accent bg-accent text-on-accent" : "border-line bg-bg text-ink"} disabled:opacity-50`}>
                        {o.label}{o.detail && <span className={on ? "opacity-80" : "text-muted"}> · {o.detail}</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <div className="mt-3 space-y-1 text-xs text-muted">
              {res.quote.lines.map((l) => <div key={l.label} className="flex justify-between"><span>{l.label}</span><span>{l.credits}</span></div>)}
            </div>
            <button onClick={build} disabled={busy || res.decision.questions.some((q) => q.kind === "text" && !(picks[q.id]?.[0] ?? "").trim())} className="mt-3 h-11 w-full rounded-full bg-accent text-sm font-semibold text-on-accent disabled:opacity-60">
              {busy ? "Starting…" : res.decision.decision === "adapt" ? `Update · ${res.quote.adaptCredits} credits` : `Build · ${res.quote.inventCredits} credits`}
            </button>
            <p className="mt-2 text-center text-[11px] text-muted">Charged only now; refunded automatically if the build fails.</p>
          </div>
        )}
        {note && <p className="mt-2 text-xs text-danger">{note}</p>}
        {shortBy && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([1000, 3000] as const).map((size) => (
              <button key={size} type="button" disabled={busy}
                onClick={async () => { setBusy(true); try { const { inApp } = await startTopup(actor, host, size); setNote(inApp ? "Pay with test card 4111 1111 1111 1111 (any future date and CVC). Your credits appear here when you're done." : "Checkout opened in a new tab (test card 4111 1111 1111 1111, any future date and CVC). Your credits appear here when you come back."); } catch (e) { setNote((e as Error).message); } finally { setBusy(false); } }}
                className="rounded-mod border border-line bg-surface2 px-3 py-2.5 text-left transition active:scale-[0.98] disabled:opacity-60">
                <div className="text-sm font-semibold">{size.toLocaleString()} credits</div>
                <div className="text-xs text-muted">{size === 1000 ? "€10" : "€25 · best value"} · CREEM test mode</div>
              </button>
            ))}
          </div>
        )}
        {!res && (
          <button type="button" className="mt-3 w-full text-center text-[11px] text-muted underline-offset-2 hover:underline"
            onClick={async () => {
              if (!confirm("Remove all your mods from this app and reset its look? (Credits aren't refunded.)")) return;
              await json("/api/installs/reset", { actor, host });
              for (const k of Object.keys(localStorage)) if (k.startsWith(`mod.`) && k.includes(`.${actor}.${host}`)) localStorage.removeItem(k);
              location.reload();
            }}>
            Reset my mods in this app
          </button>
        )}
      </div>
    </div>
  );
}

type Installed = Install & { contribution: ModManifest["contributions"][number] };
/** Installed mods contributing to a slot (any app, any slot). */
/** Native app behaviours switched on by "setting" mods (the app decides what each id does). */
/** Content added by "content" mods for one of the app's content actions (the app renders it natively). */
export function useContent(action: string): { digest: string; title: string; args: Record<string, unknown> }[] {
  const { installs } = useMod();
  return installs.filter((i) => i.manifest.kind === "content" && (i.manifest.config as { action?: string }).action === action)
    .map((i) => ({ digest: i.digest, title: i.manifest.title, args: (i.manifest.config as { args: Record<string, unknown> }).args }));
}

export function useSetting(id: string): boolean {
  return useSettingValue(id) != null;
}
/** The value a setting mod set: true, or its params (e.g. { emoji: "❤️" }); null when off. Newest install wins. */
export function useSettingValue<T = unknown>(id: string): T | null {
  const { installs } = useMod();
  const hit = [...installs].reverse().find((i) => i.manifest.kind === "setting" && (i.manifest.config as { settings?: Record<string, unknown> }).settings?.[id] != null);
  return hit ? ((hit.manifest.config as { settings: Record<string, unknown> }).settings[id] as T) : null;
}

export function useSlot(slot: string): Installed[] {
  const { installs } = useMod();
  return installs.flatMap((i) => i.manifest.contributions.filter((c) => c.slot === slot).map((contribution) => ({ ...i, contribution })));
}

/** Screen for an installed mod: the sandboxed frame, themed and wired to this app's data. */
export function ModScreen({ install, fill = true }: { install: Install; fill?: boolean }) {
  const { actor, card, data, theme, toast, actRef, appearanceAct } = useMod();
  const act: ActionHandler = (a, args, from) => {
    if (a.startsWith("appearance.")) return appearanceAct(a, args, from);
    if (!actRef.current) throw new Error("this app has no actions");
    return actRef.current(a, args, from);
  };
  return <ModFrame manifest={install.manifest} digest={install.digest} actor={actor} locale={card.locale} data={data} act={act} theme={theme} onToast={toast} fill={fill} />;
}

/** Inherit a mod from the registry (used by "get these stickers" style prompts). */
export async function inheritMod(actor: string, host: string, digest: string) {
  return json<{ error?: string; price?: number }>("/api/install", { actor, host, digest });
}
export type { Install };
