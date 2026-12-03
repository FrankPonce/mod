import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bath, Coins, Gamepad2, Home, Moon, Shirt, Sparkles, Sun, Utensils } from "lucide-react";
import { HeaderActions, ModScreen, StageBar, useContent, useMod, useSettingValue, useSlot } from "../mod/ModLayer.tsx";
import { ModIcon } from "../mod/ModFrame.tsx";
import { PetSvg, STARTER, type Worn } from "./art.tsx";
import { sanitizeSvg } from "./sanitize.ts";
import { bump, loadPet, mood, savePet, tick, type PetState, type Stats } from "./state.ts";
import { SLOTS, SLOT_SPECS, slotOf, type Slot } from "./wardrobe.ts";

const FOODS = [{ e: "🍎", name: "Apple", price: 5, gain: 15 }, { e: "🍙", name: "Rice ball", price: 8, gain: 25 }, { e: "🍩", name: "Donut", price: 12, gain: 35 }, { e: "🍓", name: "Strawberry", price: 4, gain: 10 }];
const METERS: { k: keyof Stats; label: string; icon: string }[] = [{ k: "hunger", label: "Food", icon: "🍽️" }, { k: "energy", label: "Energy", icon: "⚡" }, { k: "fun", label: "Fun", icon: "🎈" }, { k: "clean", label: "Clean", icon: "🫧" }];

type Item = { id: string; name: string; slot: Slot; category?: string; price: number; node: React.ReactNode; mod?: string };

/** Wardrobe = starter items + items MOD drew for this player (sanitised SVG, layered in the pet's frame). */
function useWardrobe(): Item[] {
  const added = useContent("wardrobe.add");
  return useMemo(() => [
    ...STARTER,
    ...added.flatMap((c) => ((c.args as { items?: { name?: string; slot?: string; category?: string; svg?: string }[] }).items ?? []).flatMap((it, i) => {
      const slot = slotOf(it.slot);
      const id = `mod-${c.digest.slice(0, 10)}-${i}`;
      const svg = slot && it.svg ? sanitizeSvg(String(it.svg), id) : "";
      return svg ? [{ id, name: String(it.name ?? c.title).slice(0, 28), slot: slot!, category: it.category ? String(it.category).slice(0, 24) : undefined, price: 0, mod: c.title, node: <g dangerouslySetInnerHTML={{ __html: svg }} /> }] : [];
    })),
  ], [added]);
}

type Skin = { id: string; name: string; species: string; node: React.ReactNode };
/** Pet bodies MOD drew (pet.skin): "make it a cat" redraws the pet itself; the app still draws the face on top. */
function useSkins(): Skin[] {
  const added = useContent("pet.skin");
  return useMemo(() => added.flatMap((c) => {
    const a = c.args as { name?: string; species?: string; svg?: string };
    const id = `skin-${c.digest.slice(0, 10)}`;
    const svg = a.svg ? sanitizeSvg(String(a.svg), id) : "";
    return svg ? [{ id, name: String(a.name ?? c.title).slice(0, 28), species: String(a.species ?? "pet").slice(0, 24), node: <g dangerouslySetInnerHTML={{ __html: svg }} /> }] : [];
  }), [added]);
}

function Meter({ label, icon, value }: { label: string; icon: string; value: number }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <div className="relative grid h-11 w-11 place-items-center rounded-full bg-surface text-lg" style={{ background: `conic-gradient(var(--mod-accent) ${value * 3.6}deg, var(--mod-border) 0)` }}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-surface" aria-hidden>{icon}</span>
      </div>
      <span className="text-[10px] font-medium text-muted">{label} {value}</span>
    </div>
  );
}

function StarCatch({ onDone }: { onDone: (coins: number) => void }) {
  const [left, setLeft] = useState(15);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);
  useEffect(() => {
    if (left <= 0) { onDone(score); return; }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (left <= 0) return;
    const t = setInterval(() => {
      const id = ++idRef.current;
      setStars((s) => [...s.slice(-6), { id, x: 8 + Math.random() * 78, y: 8 + Math.random() * 70 }]);
      setTimeout(() => setStars((s) => s.filter((x) => x.id !== id)), 1600);
    }, 520);
    return () => clearInterval(t);
  }, [left]);
  return (
    <div className="relative flex-1 overflow-hidden" style={{ background: "var(--pet-room)" }}>
      <div className="absolute left-4 right-4 top-3 flex justify-between text-sm font-semibold"><span>⭐ {score}</span><span>{left}s</span></div>
      {stars.map((s) => (
        <button key={s.id} aria-label="Catch star" onClick={() => { setScore((n) => n + 1); setStars((x) => x.filter((y) => y.id !== s.id)); }}
          className="pet-star absolute grid h-14 w-14 place-items-center text-4xl" style={{ left: `${s.x}%`, top: `${s.y}%` }}>⭐</button>
      ))}
    </div>
  );
}

export function Pet({ actor }: { actor: string }) {
  const [pet, setPetRaw] = useState<PetState>(() => loadPet(actor));
  const setPet = useCallback((f: (p: PetState) => PetState) => setPetRaw((p) => { const n = f(tick(p)); savePet(actor, n); return n; }), [actor]);
  const [tab, setTab] = useState("home");
  const [tray, setTray] = useState(false);
  const [anim, setAnim] = useState<"" | "jump" | "eat" | "wash">("");
  const [toast, setToast] = useState<string | null>(null);
  const [game, setGame] = useState(false);
  const [cat, setCat] = useState<Slot | "all">("all");
  const { pending, justInstalled, clearJustInstalled, actRef } = useMod();
  const modTabs = useSlot("nav.tab");
  const inlineCards = useSlot("inline.card");
  const fur = useSettingValue<{ hex?: string }>("pet.furColor");
  const renamed = useSettingValue<{ name?: string }>("pet.name");
  const wardrobe = useWardrobe();
  const skins = useSkins();
  const skin = skins.find((k) => k.id === pet.skin) ?? null;
  const petName = (renamed?.name ? String(renamed.name).slice(0, 20) : null) ?? pet.name;
  const activeMod = modTabs.find((t) => t.digest === tab);

  // Needs keep decaying while the app is open.
  useEffect(() => { const t = setInterval(() => setPet((p) => p), 10_000); return () => clearInterval(t); }, [setPet]);
  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 1800); };
  const play = (a: typeof anim) => { setAnim(a); setTimeout(() => setAnim(""), a === "wash" ? 1400 : 650); };

  // New mod: a tab opens itself; new clothes open the wardrobe and get worn straight away.
  useEffect(() => {
    if (!justInstalled) return;
    if (modTabs.some((t) => t.digest === justInstalled)) { setTab(justInstalled); clearJustInstalled(); return; }
    const newSkin = skins.find((k) => k.id === `skin-${justInstalled.slice(0, 10)}`);
    if (newSkin) { setPet((p) => ({ ...p, skin: newSkin.id, species: newSkin.species })); setTab("home"); clearJustInstalled(); return; }
    const fresh = wardrobe.filter((w) => w.id.startsWith(`mod-${justInstalled.slice(0, 10)}`));
    if (fresh.length) {
      setPet((p) => ({ ...p, outfit: { ...p.outfit, ...Object.fromEntries(fresh.map((w) => [w.slot, w.id])) } }));
      setTab("wardrobe"); clearJustInstalled();
    }
  }, [justInstalled, modTabs, wardrobe, skins, clearJustInstalled, setPet]);

  // What mods may do here (declared in pet/host.ts).
  useEffect(() => {
    actRef.current = async (action, args) => {
      if (action === "pet.reward") {
        const coins = Math.max(0, Math.min(25, Math.round(Number(args.coins) || 0)));
        setPet((p) => ({ ...p, coins: p.coins + coins, stats: bump(p.stats, "fun", 8) }));
        flash(`+${coins} coins${args.reason ? ` · ${String(args.reason).slice(0, 40)}` : ""}`);
        return { ok: true, coins };
      }
      if (action === "pet.feed") {
        setPet((p) => ({ ...p, stats: bump(p.stats, "hunger", 15) }));
        play("eat");
        return { ok: true };
      }
      throw new Error(`unknown action ${action}`);
    };
    return () => { actRef.current = undefined; };
  }, [actRef, setPet]); // eslint-disable-line react-hooks/exhaustive-deps

  const worn: Worn[] = SLOTS.flatMap((s) => { const it = wardrobe.find((w) => w.id === pet.outfit[s]); return it ? [{ slot: s, node: it.node, key: it.id }] : []; });
  const m = mood(pet.stats);
  const feed = (f: (typeof FOODS)[number]) => {
    if (pet.coins < f.price) return flash("Not enough coins. Play a game!");
    setPet((p) => ({ ...p, coins: p.coins - f.price, asleep: false, stats: bump(p.stats, "hunger", f.gain) }));
    play("eat"); setTray(false);
  };
  const wear = (it: Item) => {
    const owned = it.price === 0 || pet.owned.includes(it.id);
    if (!owned) {
      if (pet.coins < it.price) return flash(`${it.name} costs ${it.price} coins`);
      setPet((p) => ({ ...p, coins: p.coins - it.price, owned: [...p.owned, it.id], outfit: { ...p.outfit, [it.slot]: it.id } }));
      return flash(`Bought ${it.name}!`);
    }
    setPet((p) => ({ ...p, outfit: { ...p.outfit, [it.slot]: p.outfit[it.slot] === it.id ? undefined : it.id } }));
  };

  const petView = (size: string) => (
    <div className={anim === "jump" ? "pet-jump" : pet.asleep ? "" : "pet-bob"}>
      <PetSvg className={size} mood={m} asleep={pet.asleep} eating={anim === "eat"} worn={worn} skin={skin?.node} species={skin?.species}
        onClick={() => { if (!pet.asleep) { play("jump"); setPet((p) => ({ ...p, stats: bump(p.stats, "fun", 2) })); } }} />
    </div>
  );

  return (
    <div className="pet-root flex h-full flex-col bg-bg text-ink" style={fur?.hex ? ({ "--pet-fur": fur.hex } as React.CSSProperties) : undefined}>
      <header className="flex items-center justify-between border-b border-line bg-surface px-5 pb-3 pt-[max(14px,env(safe-area-inset-top))]">
        <div>
          <div className="text-lg font-semibold tracking-tight">{petName}</div>
          <div className="flex items-center gap-1 text-xs text-muted"><Coins size={12} /> {pet.coins} coins · {m === "happy" ? "happy" : m === "meh" ? "a bit grumpy" : "needs you!"}</div>
        </div>
        <div data-slot="header.actions"><HeaderActions /></div>
      </header>
      <StageBar />

      <div className="relative flex min-h-0 flex-1 flex-col">
        {activeMod ? <ModScreen install={activeMod} /> : tab === "wardrobe" ? (
          <div className="flex-1 overflow-y-auto">
            <div className="grid place-items-center py-3" style={{ background: "var(--pet-room)" }}>{petView("h-44 w-44")}</div>
            {skins.length > 0 && (
              <div className="px-4 pt-3">
                <div className="mb-1.5 text-xs font-semibold text-muted">Looks</div>
                <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
                  {[{ id: null as string | null, name: "Original", species: "mochi", node: undefined as React.ReactNode }, ...skins].map((k) => (
                    <button key={k.id ?? "original"} aria-pressed={(pet.skin ?? null) === k.id} onClick={() => setPet((p) => ({ ...p, skin: k.id, species: k.species }))}
                      className={`flex w-20 shrink-0 flex-col items-center rounded-mod border bg-surface p-1.5 ${(pet.skin ?? null) === k.id ? "border-accent ring-2 ring-accent" : "border-line"}`}>
                      <PetSvg className="h-14 w-14" mood="happy" asleep={false} eating={false} worn={[]} skin={k.node} />
                      <span className="line-clamp-1 text-[10px] font-medium">{k.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div role="tablist" aria-label="Wardrobe categories" className="flex gap-1.5 overflow-x-auto px-4 pt-3 [scrollbar-width:none]">
              {(["all", ...SLOTS.filter((sl) => wardrobe.some((w) => w.slot === sl))] as const).map((k) => (
                <button key={k} role="tab" aria-selected={cat === k} onClick={() => setCat(k)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${cat === k ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted"}`}>
                  {k === "all" ? "All" : `${SLOT_SPECS[k].icon} ${SLOT_SPECS[k].label}`}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2.5 p-4">
              {wardrobe.filter((it) => cat === "all" || it.slot === cat).map((it) => {
                const on = pet.outfit[it.slot] === it.id;
                const owned = it.price === 0 || pet.owned.includes(it.id);
                return (
                  <button key={it.id} onClick={() => wear(it)} aria-pressed={on}
                    className={`flex flex-col items-center rounded-mod border bg-surface p-2 text-center transition active:scale-95 ${on ? "border-accent ring-2 ring-accent" : "border-line"}`}>
                    <PetSvg className="h-16 w-16" mood="happy" asleep={false} eating={false} skin={skin?.node} worn={[{ slot: it.slot, node: it.node, key: it.id }]} />
                    <span className="mt-1 line-clamp-1 text-[11px] font-medium">{it.name}</span>
                    <span className="text-[10px] text-muted">{on ? "Wearing" : owned ? it.mod ? `✨ ${it.category ?? "made by you"}` : "Owned" : `🪙 ${it.price}`}</span>
                  </button>
                );
              })}
            </div>
            <p className="px-5 pb-5 text-center text-xs text-muted">Want something new? Tap ✨ and ask for any outfit: “a pirate hat”, “a red hoodie and sneakers”…</p>
          </div>
        ) : tab === "games" ? (
          game ? <StarCatch onDone={(n) => { setGame(false); setPet((p) => ({ ...p, coins: p.coins + n * 2, stats: bump(bump(p.stats, "fun", 20), "energy", -8) })); flash(`Star Catch: +${n * 2} coins`); }} /> : (
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              <button onClick={() => setGame(true)} className="flex w-full items-center gap-3 rounded-mod border border-line bg-surface p-4 text-left active:scale-[0.99]">
                <span className="text-3xl">⭐</span>
                <span className="flex-1"><span className="block font-semibold">Star Catch</span><span className="text-xs text-muted">Tap the stars for 15 s · 2 coins each</span></span>
                <span className="text-sm font-medium text-accent">Play</span>
              </button>
              <p className="text-center text-xs text-muted">More games? Tap ✨ and describe one. It appears as a new tab.</p>
            </div>
          )
        ) : (
          <div className={`flex flex-1 flex-col overflow-y-auto transition-[filter] ${pet.asleep ? "brightness-[0.55]" : ""}`}>
            <div data-region="home.room" className="relative grid flex-1 place-items-center pt-4" style={{ background: "var(--pet-room)" }}>
              {petView("h-60 w-60")}
              {anim === "wash" && [12, 30, 55, 70, 84].map((x, i) => <span key={x} className="pet-bubble absolute bottom-16 text-3xl" style={{ left: `${x}%`, animationDelay: `${i * 0.12}s` }}>🫧</span>)}
              {pet.asleep && <span className="absolute right-10 top-8 text-2xl">💤</span>}
            </div>
            <div data-region="home.meters" className="flex gap-1 bg-bg px-4 pt-3">
              {METERS.map((x) => <Meter key={x.k} label={x.label} icon={x.icon} value={pet.stats[x.k]} />)}
            </div>
            {inlineCards.map((c) => <div key={c.id} data-slot="inline.card" className="mx-4 mt-3 overflow-hidden rounded-mod border border-line bg-surface"><ModScreen install={c} fill={false} /></div>)}
            {tray && (
              <div className="mod-pop mx-4 mt-3 flex justify-around rounded-mod border border-line bg-surface p-2">
                {FOODS.map((f) => <button key={f.e} onClick={() => feed(f)} className="flex flex-col items-center rounded-xl px-2 py-1 active:scale-90"><span className="text-3xl">{f.e}</span><span className="text-[10px] text-muted">🪙 {f.price}</span></button>)}
              </div>
            )}
            <div data-region="home.actions" className="grid grid-cols-4 gap-2 px-4 py-3">
              {[
                { label: "Feed", icon: <Utensils size={20} />, on: () => setTray((t) => !t), off: pet.asleep },
                { label: "Play", icon: <Sparkles size={20} />, on: () => { if (pet.stats.energy < 10) return flash("Too tired to play"); play("jump"); setPet((p) => ({ ...p, stats: bump(bump(p.stats, "fun", 12), "energy", -6) })); }, off: pet.asleep },
                { label: "Wash", icon: <Bath size={20} />, on: () => { play("wash"); setPet((p) => ({ ...p, stats: bump(p.stats, "clean", 100) })); }, off: pet.asleep },
                { label: pet.asleep ? "Wake" : "Sleep", icon: pet.asleep ? <Sun size={20} /> : <Moon size={20} />, on: () => setPet((p) => ({ ...p, asleep: !p.asleep })), off: false },
              ].map((b) => (
                <button key={b.label} onClick={b.on} disabled={b.off} className="flex flex-col items-center gap-1 rounded-mod bg-accent py-2.5 text-on-accent transition active:scale-95 disabled:opacity-40">
                  {b.icon}<span className="text-[11px] font-semibold">{b.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {toast && <div role="status" className="mod-pop pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-bg shadow">{toast}</div>}
      </div>

      <nav data-slot="nav.tab" className="flex border-t border-line bg-surface pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5">
        {[{ id: "home", label: "Home", icon: <Home size={20} /> }, { id: "wardrobe", label: "Wardrobe", icon: <Shirt size={20} /> }, { id: "games", label: "Games", icon: <Gamepad2 size={20} /> }].map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setGame(false); }} aria-current={tab === t.id ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-0.5 py-1 ${tab === t.id ? "text-accent" : "text-muted"}`}>
            {t.icon}<span className="text-[11px] font-medium">{t.label}</span>
          </button>
        ))}
        {modTabs.map((t) => t.contribution.template === "tab" && (
          <button key={t.id} onClick={() => setTab(t.digest)} aria-current={tab === t.digest ? "page" : undefined}
            className={`mod-pop flex flex-1 flex-col items-center gap-0.5 py-1 ${tab === t.digest ? "text-accent" : "text-muted"}`}>
            <ModIcon name={t.contribution.icon} size={20} /><span className="text-[11px] font-medium">{t.contribution.label}</span>
          </button>
        ))}
        {pending && (pending.slot === "nav.tab" || pending.slot === "screen") && (
          <div aria-label={`${pending.label} is being built`} className="flex flex-1 flex-col items-center gap-1 py-1"><div className="mod-skeleton h-5 w-5 rounded-md" /><div className="mod-skeleton h-2.5 w-12 rounded-full" /></div>
        )}
      </nav>
    </div>
  );
}
