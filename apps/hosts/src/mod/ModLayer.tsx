// Host-side MOD layer (slice 1): Ask sheet, progressive placeholder, installed theme mod + toggle.
// Moves into @mod/sdk once stable. Colours only via token roles.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, Moon, Sparkles, Sun, X } from "lucide-react";
import type { HostCard, IntentDecision, ModManifest, Quote, ThemeRecipe, TokenRole } from "@mod/contract";
import { darkPalette, ROLE_VARS, type Palette } from "@mod/sdk/theme";
import { subscribeEvents } from "../events.ts";

type Install = { id: string; digest: string; via: string; manifest: ModManifest };
type AskResult = { intentId: string; decision: IntentDecision; quote: Quote; registry: { digest: string; title: string; price: number; creator: string } | null; balance: number | null };
type Pending = { label: string; slot: string; icon: string } | null;

type Ctx = {
  actor: string; host: string; installs: Install[]; balance: number | null; pending: Pending; stage: string | null;
  openAsk: () => void; theme: "light" | "dark"; toggleTheme: (x: number, y: number) => void;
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

export function ModProvider({ actor, card, children }: { actor: string; card: HostCard; children: ReactNode }) {
  const host = card.hostId;
  const [installs, setInstalls] = useState<Install[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [stage, setStage] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => (localStorage.getItem(`mod.theme.${actor}.${host}`) as "dark") ?? "light");
  const light = useRef<Palette | null>(null);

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
    if (ev.type === "build.ready") { setStage(null); setPending(null); void refresh(); }
    if (ev.type === "build.failed") { setStage(`Failed: ${ev.reason}${ev.refunded ? " · credits refunded" : ""}`); setPending(null); setTimeout(() => setStage(null), 6000); }
    if (ev.type === "credits.changed") setBalance(ev.balance);
  }), [actor, refresh]);

  const themeMod = installs.find((i) => i.manifest.kind === "theme");
  // Apply palette whenever theme or installed recipe changes.
  useEffect(() => {
    const root = document.documentElement;
    if (!themeMod || theme === "light" || !light.current) {
      for (const v of Object.values(ROLE_VARS)) root.style.removeProperty(v);
      root.style.colorScheme = "light";
      return;
    }
    const recipe = (themeMod.manifest.config as { recipe: ThemeRecipe }).recipe;
    const { dark } = darkPalette(light.current, recipe);
    for (const [role, v] of Object.entries(ROLE_VARS) as [TokenRole, string][]) root.style.setProperty(v, dark[role]);
    root.style.colorScheme = "dark";
  }, [theme, themeMod]);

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

  const ctx: Ctx = { actor, host, installs, balance, pending, stage, openAsk: () => setAskOpen(true), theme, toggleTheme };
  return (
    <ModCtx.Provider value={ctx}>
      {children}
      {askOpen && <AskSheet onClose={() => setAskOpen(false)} onSketch={setPending} onDone={refresh} />}
    </ModCtx.Provider>
  );
}

/** Header actions slot: placeholder while building, then the installed contributions. */
export function HeaderActions() {
  const { installs, pending, theme, toggleTheme, openAsk } = useMod();
  const hasTheme = installs.some((i) => i.manifest.kind === "theme");
  return (
    <div className="flex items-center gap-1">
      {pending?.slot === "header.actions" && !hasTheme && (
        <div aria-label="Dark mode is being built" className="mod-skeleton h-9 w-9 rounded-full" />
      )}
      {hasTheme && (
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

function AskSheet({ onClose, onSketch, onDone }: { onClose: () => void; onSketch: (p: Pending) => void; onDone: () => Promise<void> }) {
  const { actor, host, balance } = useMod();
  const [text, setText] = useState("");
  const [res, setRes] = useState<AskResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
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
      const r = await json<AskResult>("/api/ask", { actor, host, text });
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
    if (r.needsTopUp) { setNote(`Needs ${r.price} credits — you have ${r.balance}. Top up coming next.`); onSketch(null); return; }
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
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-ink/30" onClick={() => { onSketch(null); onClose(); }}>
      <div className="w-full rounded-t-[22px] border-t border-line bg-surface p-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-accent" /> Ask MOD for a feature</div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span>{balance ?? "…"} credits</span>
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
            <button onClick={build} disabled={busy} className="mt-3 h-11 w-full rounded-full bg-accent text-sm font-semibold text-on-accent disabled:opacity-60">
              {busy ? "Starting…" : `Build · ${res.quote.inventCredits} credits`}
            </button>
            <p className="mt-2 text-center text-[11px] text-muted">Charged only now; refunded automatically if the build fails.</p>
          </div>
        )}
        {note && <p className="mt-2 text-xs text-danger">{note}</p>}
      </div>
    </div>
  );
}
