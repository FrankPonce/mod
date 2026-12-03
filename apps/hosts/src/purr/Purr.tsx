import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { subscribeEvents } from "../events.ts";

type Msg = { id: string; from: string; text: string };

const SEED: Msg[] = [
  { id: "1", from: "mia", text: "Mamá asked again if you're coming to Madrid 😄" },
  { id: "2", from: "leo", text: "Yes!! I'm practising my Spanish every night" },
  { id: "3", from: "mia", text: "Dinner with the whole family on the 20th then" },
  { id: "4", from: "leo", text: "Perfecto. Slightly terrified." },
  { id: "5", from: "mia", text: "They'll love you. Just say 'la comida está buenísima' a lot" },
];

const PEER: Record<string, string> = { leo: "mia", mia: "leo", sam: "leo" };
const NAME: Record<string, string> = { leo: "Leo", mia: "Mia", sam: "Sam" };

export function Purr({ actor }: { actor: string }) {
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const peer = PEER[actor] ?? "leo";

  useEffect(() => subscribeEvents(actor, () => { /* messages + mod events wired in the next slice */ }), [actor]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [msgs]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMsgs((m) => [...m, { id: crypto.randomUUID(), from: actor, text }]);
    setDraft("");
  };

  return (
    <div data-host="purr" className="flex h-full flex-col bg-bg text-ink">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-semibold text-on-accent">
          {NAME[peer]?.[0]}
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-semibold leading-tight">{NAME[peer]}</div>
          <div className="text-xs text-muted">Purr</div>
        </div>
        {/* slot: header.actions (mods contribute here) */}
        <div data-slot="header.actions" className="flex gap-1" />
      </header>

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {msgs.map((m) => {
          const mine = m.from === actor;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[78%] rounded-mod px-3.5 py-2 text-[15px] leading-snug ${
                  mine ? "rounded-br-md bg-out text-on-out" : "rounded-bl-md bg-in text-on-in"
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* slot: composer.tray (panel above the composer) */}
      <div data-slot="composer.tray" />

      <footer className="flex items-center gap-2 border-t border-line bg-surface px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5">
        {/* slot: composer.actions */}
        <div data-slot="composer.actions" className="flex gap-1" />
        <button
          aria-label="Ask MOD for a feature"
          className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-accent transition active:scale-95"
        >
          <Sparkles size={18} />
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message"
          className="h-10 flex-1 rounded-full border border-line bg-bg px-4 text-[15px] outline-none focus:border-accent"
        />
        <button
          aria-label="Send"
          onClick={send}
          className="grid h-10 w-10 place-items-center rounded-full bg-accent text-on-accent transition active:scale-95"
        >
          <Send size={17} />
        </button>
      </footer>
    </div>
  );
}
