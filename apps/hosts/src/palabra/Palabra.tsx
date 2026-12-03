import { useEffect, useMemo, useState } from "react";
import { Layers, Settings, Volume2 } from "lucide-react";
import { subscribeEvents } from "../events.ts";
import { HeaderActions, ModScreen, StageBar, useContent, useMod, useSlot } from "../mod/ModLayer.tsx";
import { ModIcon } from "../mod/ModFrame.tsx";
import { DECKS, type Deck } from "./decks.ts";

function speak(text: string) {
  // Called only from click handlers (user activation, §37 R6).
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-ES";
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith("es"));
  if (voice) u.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function DeckView({ deck, onBack }: { deck: Deck; onBack: () => void }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = deck.cards[i]!;
  return (
    <div className="flex flex-1 flex-col px-5 py-4">
      <button onClick={onBack} className="self-start text-sm text-muted">← {deck.title}</button>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="mt-6 grid flex-1 place-items-center rounded-mod border border-line bg-surface p-6 text-center shadow-sm transition active:scale-[0.99]"
      >
        <div>
          <div className="text-3xl font-semibold tracking-tight">{flipped ? card.back_en : card.front_es}</div>
          <div className="mt-2 text-xs text-muted">{flipped ? "English" : "Español · tap to flip"}</div>
        </div>
      </button>
      <div className="mt-5 flex items-center justify-between">
        <button onClick={() => { setI((n) => Math.max(0, n - 1)); setFlipped(false); }} className="rounded-full px-4 py-2 text-sm text-muted">Back</button>
        <button
          aria-label="Listen"
          onClick={() => speak(card.front_es)}
          className="grid h-12 w-12 place-items-center rounded-full bg-accent text-on-accent transition active:scale-95"
        >
          <Volume2 size={20} />
        </button>
        <button onClick={() => { setI((n) => Math.min(deck.cards.length - 1, n + 1)); setFlipped(false); }} className="rounded-full px-4 py-2 text-sm font-medium text-accent">Next</button>
      </div>
      <div className="mt-3 text-center text-xs text-muted">{i + 1} / {deck.cards.length}</div>
    </div>
  );
}

export function Palabra({ actor }: { actor: string }) {
  const [open, setOpen] = useState<Deck | null>(null);
  const [tab, setTab] = useState<string>("cards"); // "cards" or an installed mod's digest
  const modTabs = useSlot("nav.tab");
  const { pending, justInstalled, clearJustInstalled } = useMod();
  const building = pending && (pending.slot === "nav.tab" || pending.slot === "screen");
  const activeMod = modTabs.find((t) => t.digest === tab);
  // A tab installed just now opens itself (the "it just appeared" moment); reloads don't.
  useEffect(() => {
    if (justInstalled && modTabs.some((t) => t.digest === justInstalled)) { setTab(justInstalled); clearJustInstalled(); }
  }, [justInstalled, modTabs, clearJustInstalled]);
  // Decks = built-in decks + decks added by content mods (rendered natively, removed with the mod).
  const added = useContent("decks.add");
  const decks = useMemo<Deck[]>(() => [...DECKS, ...added.map((c) => {
    const a = c.args as { title?: string; cards?: { es?: string; en?: string }[] };
    const id = `mod-${c.digest.slice(0, 8)}`;
    return { id, title: a.title ?? c.title, cards: (a.cards ?? []).filter((x) => x.es && x.en).map((x, i) => ({ id: `${id}-${i}`, deckId: id, front_es: String(x.es), back_en: String(x.en) })) };
  }).filter((d) => d.cards.length)], [added]);
  const inlineCards = useSlot("inline.card");
  const total = useMemo(() => decks.reduce((s, d) => s + d.cards.length, 0), [decks]);
  useEffect(() => subscribeEvents(actor, () => { /* mod events wired in the next slice */ }), [actor]);

  return (
    <div className="flex h-full flex-col bg-bg text-ink">
      <header className="flex items-center justify-between border-b border-line bg-surface px-5 pb-3 pt-[max(14px,env(safe-area-inset-top))]">
        <div>
          <div className="text-lg font-semibold tracking-tight">Flashcards</div>
          <div className="text-xs text-muted">{total} words · Spanish</div>
        </div>
        <div data-slot="header.actions"><HeaderActions /></div>
      </header>
      <StageBar />

      {activeMod ? (
        <div className="flex min-h-0 flex-1 flex-col"><ModScreen install={activeMod} /></div>
      ) : open ? (
        <DeckView deck={open} onBack={() => setOpen(null)} />
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
          {/* slot: inline.card — mod cards sit above the decks */}
          {inlineCards.map((c) => <div key={c.id} data-slot="inline.card" className="overflow-hidden rounded-mod border border-line bg-surface"><ModScreen install={c} fill={false} /></div>)}
          {decks.map((d) => (
            <button
              key={d.id}
              onClick={() => setOpen(d)}
              className="flex w-full items-center justify-between rounded-mod border border-line bg-surface px-4 py-4 text-left transition active:scale-[0.99]"
            >
              <div>
                <div className="text-base font-semibold">{d.title}</div>
                <div className="text-xs text-muted">{d.cards.length} cards</div>
              </div>
              <span className="text-sm text-accent">Study →</span>
            </button>
          ))}
        </div>
      )}

      {/* slot: nav.tab — mods add tabs here (e.g. Speaking) */}
      <nav data-slot="nav.tab" className="flex border-t border-line bg-surface pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5">
        <button onClick={() => setTab("cards")} aria-current={tab === "cards" ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-0.5 py-1 ${tab === "cards" ? "text-accent" : "text-muted"}`}>
          <Layers size={20} /><span className="text-[11px] font-medium">Cards</span>
        </button>
        {modTabs.map((t) => t.contribution.template === "tab" && (
          <button key={t.id} onClick={() => setTab(t.digest)} aria-current={tab === t.digest ? "page" : undefined}
            className={`mod-pop flex flex-1 flex-col items-center gap-0.5 py-1 ${tab === t.digest ? "text-accent" : "text-muted"}`}>
            <ModIcon name={t.contribution.icon} size={20} /><span className="text-[11px] font-medium">{t.contribution.label}</span>
          </button>
        ))}
        {building && !modTabs.some((t) => t.contribution.template === "tab" && t.contribution.label === pending.label) && (
          <div aria-label={`${pending.label} is being built`} className="flex flex-1 flex-col items-center gap-1 py-1">
            <div className="mod-skeleton h-5 w-5 rounded-md" /><div className="mod-skeleton h-2.5 w-12 rounded-full" />
          </div>
        )}
        <button className="flex flex-1 flex-col items-center gap-0.5 py-1 text-muted">
          <Settings size={20} /><span className="text-[11px]">Settings</span>
        </button>
      </nav>
    </div>
  );
}
