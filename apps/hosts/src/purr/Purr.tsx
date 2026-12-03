import { useCallback, useEffect, useRef, useState } from "react";
import { Gift, Send, X } from "lucide-react";
import type { ChatMessage, ModManifest } from "@mod/contract";
import { subscribeEvents } from "../events.ts";
import { HeaderActions, ModScreen, StageBar, inheritMod, useMod, useSetting, useSettingValue, useSlot } from "../mod/ModLayer.tsx";
import { RichText } from "./RichText.tsx";
import { ModIcon } from "../mod/ModFrame.tsx";

// Story context shown above the live conversation (static, same for both phones).
const SEED: { id: string; from: string; text: string }[] = [
  { id: "s1", from: "mia", text: "Mamá asked again if you're coming to Madrid 😄" },
  { id: "s2", from: "leo", text: "Yes!! I'm practising my Spanish every night" },
  { id: "s3", from: "mia", text: "Dinner with the whole family on the 20th then" },
  { id: "s4", from: "leo", text: "Perfecto. Slightly terrified." },
  { id: "s5", from: "mia", text: "They'll love you. Just say 'la comida está buenísima' a lot" },
];

const PEER: Record<string, string> = { leo: "mia", mia: "leo", sam: "leo" };
const NAME: Record<string, string> = { leo: "Leo", mia: "Mia", sam: "Sam" };
const dmThread = (a: string, b: string) => `dm:${[a, b].sort().join(":")}`;

const api = async <T,>(url: string, body?: unknown): Promise<T> =>
  (await fetch(url, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined)).json() as Promise<T>;

export function Purr({ actor }: { actor: string }) {
  const peer = PEER[actor] ?? "leo";
  const thread = dmThread(actor, peer);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [tray, setTray] = useState<string | null>(null); // digest of the open tray mod
  const listRef = useRef<HTMLDivElement>(null);
  const { actRef, threadRef, installs, refresh, gift, clearGift, justInstalled, clearJustInstalled, pending, toast, host, setJustInstalled } = useMod();

  const trayButtons = useSlot("composer.actions");
  const formatting = useSetting("messages.formatting");
  // Double-tap reaction (a "setting" mod chooses the emoji). Reactions sync live via msg.reacted.
  const tapReaction = useSettingValue<{ emoji?: string } | true>("messages.doubleTapReaction");
  const tapEmoji = tapReaction === true ? "❤️" : tapReaction?.emoji ?? null;
  const [reactions, setReactions] = useState<Record<string, Record<string, string>>>({});
  const [popped, setPopped] = useState<string | null>(null);
  useEffect(() => { void api<Record<string, Record<string, string>>>(`/api/threads/${thread}/reactions`).then(setReactions); }, [thread]);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const react = (messageId: string) => {
    if (!tapEmoji) return;
    const mine = reactions[messageId]?.[actor];
    void api(`/api/threads/${thread}/messages/${encodeURIComponent(messageId)}/react`, { actor, emoji: mine === tapEmoji ? null : tapEmoji });
    if (mine !== tapEmoji) { setPopped(messageId); setTimeout(() => setPopped((p) => (p === messageId ? null : p)), 700); }
  };
  const onTap = (messageId: string) => {
    const now = Date.now();
    if (lastTap.current && lastTap.current.id === messageId && now - lastTap.current.at < 320) { lastTap.current = null; react(messageId); }
    else lastTap.current = { id: messageId, at: now };
  };
  const trayFrames = useSlot("composer.tray");
  const openTray = trayFrames.find((t) => t.digest === tray);

  // Live conversation: initial load + msg.new events (one SSE stream per tab, relayed by the shell).
  useEffect(() => { threadRef.current = thread; void api<ChatMessage[]>(`/api/threads/${thread}/messages`).then(setMsgs); }, [thread, threadRef]);
  const addMsg = useCallback((msg: ChatMessage) => setMsgs((m) => (m.some((x) => x.id === msg.id) ? m : [...m, msg])), []);
  useEffect(() => subscribeEvents(actor, (ev) => {
    if (ev.type === "msg.new" && ev.threadId === thread) addMsg(ev.message);
    if (ev.type === "msg.reacted" && ev.threadId === thread) setReactions((r) => ({ ...r, [ev.messageId]: ev.reactions }));
  }, () => {
    // Reconnected or back in the foreground: catch up on anything the stream missed.
    void api<ChatMessage[]>(`/api/threads/${thread}/messages`).then(setMsgs);
    void api<Record<string, Record<string, string>>>(`/api/threads/${thread}/reactions`).then(setReactions);
  }), [actor, thread, addMsg]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, tray]);

  // A tray mod installed just now (built or gifted) opens itself once.
  useEffect(() => {
    if (justInstalled && trayFrames.some((t) => t.digest === justInstalled)) { setTray(justInstalled); clearJustInstalled(); }
  }, [justInstalled, trayFrames, clearJustInstalled]);

  // The sender sees their message as soon as the server stores it (not only when the stream echoes it back).
  const post = useCallback(async (m: { type?: string; text: string; payload?: Record<string, unknown>; moduleDigest?: string }) => {
    const saved = await api<ChatMessage>(`/api/threads/${thread}/messages`, { from: actor, ...m });
    if (saved && (saved as { id?: string }).id) addMsg(saved);
    return saved;
  }, [thread, actor, addMsg]);

  // What mods may do in Purr (declared in purr/host.ts). Purr resolves asset ids itself, so mods never inject URLs.
  useEffect(() => {
    actRef.current = async (action, args, from) => {
      if (action !== "chat.send") throw new Error(`unknown action ${action}`);
      const text = String(args.text ?? "").slice(0, 200);
      if (args.type === "mod.sticker") {
        const assets = (from.manifest.config as { assets?: { id: string; label: string; src: string }[] }).assets ?? [];
        const a = assets.find((x) => x.id === args.asset);
        if (!a) throw new Error("unknown sticker");
        await post({ type: "mod.sticker", text: text || `[sticker] ${a.label}`, payload: { asset: a.id, label: a.label, src: a.src }, moduleDigest: from.digest });
      } else {
        if (!text) throw new Error("empty message");
        await post({ text, moduleDigest: from.digest });
      }
      return { ok: true };
    };
    return () => { actRef.current = undefined; };
  }, [actRef, post]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    void post({ text });
  };

  const hasMod = (digest: string | null) => !!digest && installs.some((i) => i.digest === digest);
  const getIt = async (digest: string) => {
    const r = await inheritMod(actor, host, digest);
    if (r.error) { toast(r.error); return; }
    await refresh();
    setJustInstalled(digest);
  };

  return (
    <div className="flex h-full flex-col bg-bg text-ink">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
        <div data-region="header.avatar" className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-semibold text-on-accent">{NAME[peer]?.[0]}</div>
        <div className="flex-1">
          <div className="text-[15px] font-semibold leading-tight">{NAME[peer]}</div>
          <div data-region="header.subtitle" className="text-xs text-muted">Messages</div>
        </div>
        <div data-slot="header.actions"><HeaderActions /></div>
      </header>
      <StageBar />

      {gift && (
        <div role="status" className="mod-pop flex items-center gap-3 border-b border-line bg-surface2 px-4 py-2.5 text-sm">
          <Gift size={18} className="shrink-0 text-accent" />
          <span className="flex-1"><b>{NAME[gift.from] ?? gift.from}</b> gave you <b>{gift.title}</b>. It's in your composer.</span>
          <button aria-label="Dismiss" onClick={clearGift} className="text-muted"><X size={16} /></button>
        </div>
      )}

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {[...SEED.map((s) => ({ ...s, type: "text", payload: null, moduleDigest: null })), ...msgs].map((m) => {
          const mine = m.from === actor;
          const sticker = m.type === "mod.sticker" && typeof m.payload?.src === "string";
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              {sticker ? (
                // slot: message.renderer:mod.sticker — Purr renders sticker messages from the engine's pack endpoint
                <img src={String(m.payload!.src)} alt={String(m.payload!.label ?? m.text)} className="mod-pop h-32 w-32 drop-shadow-sm" />
              ) : (
                <div onPointerUp={() => onTap(m.id)} className={`relative max-w-[78%] select-none rounded-mod px-3.5 py-2 text-[15px] leading-snug ${mine ? "rounded-br-md bg-out text-on-out" : "rounded-bl-md bg-in text-on-in"}`}>
                  {popped === m.id && <span aria-hidden className="mod-heart pointer-events-none absolute inset-0 grid place-items-center text-4xl">{tapEmoji}</span>}
                  {formatting ? <RichText text={m.text} /> : m.text}
                  {"at" in m && m.at && <span data-region="message.timestamp" className="ml-2 align-bottom text-[10px] opacity-60">{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
                </div>
              )}
              {reactions[m.id] && Object.keys(reactions[m.id]!).length > 0 && (
                <div className={`mod-pop -mt-2 flex gap-0.5 rounded-full border border-line bg-surface px-1.5 py-0.5 text-sm shadow-sm ${mine ? "mr-2" : "ml-2"}`} aria-label={`Reactions: ${Object.entries(reactions[m.id]!).map(([who, e]) => `${e} from ${NAME[who] ?? who}`).join(", ")}`}>
                  {[...new Set(Object.values(reactions[m.id]!))].join("")}{Object.keys(reactions[m.id]!).length > 1 && <span className="ml-0.5 text-xs text-muted">{Object.keys(reactions[m.id]!).length}</span>}
                </div>
              )}
              {!mine && m.moduleDigest && !hasMod(m.moduleDigest) && (
                <button onClick={() => getIt(m.moduleDigest!)} className="mt-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-accent">
                  {m.type === "mod.sticker" ? "Get these stickers" : "Get this feature"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* slot: composer.tray — the open tray mod, in its sandbox */}
      {openTray && (
        <div data-slot="composer.tray" className="mod-pop max-h-[300px] overflow-hidden border-t border-line bg-bg">
          <ModScreen install={openTray} fill={false} />
        </div>
      )}

      <footer className="flex items-center gap-2 border-t border-line bg-surface px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5">
        {/* slot: composer.actions — one button per tray mod, plus a placeholder while one is being built */}
        <div data-slot="composer.actions" className="flex gap-1">
          {trayButtons.map((b) => b.contribution.template === "button" && (
            <button key={b.id} aria-label={b.contribution.label} aria-pressed={tray === b.digest} onClick={() => setTray((t) => (t === b.digest ? null : b.digest))}
              className={`mod-pop grid h-10 w-10 place-items-center rounded-full transition active:scale-95 ${tray === b.digest ? "bg-accent text-on-accent" : "bg-surface2 text-accent"}`}>
              <ModIcon name={(b.manifest as ModManifest).icon} size={19} />
            </button>
          ))}
          {pending && (pending.slot === "composer.tray" || pending.slot === "composer.actions") && trayButtons.length === 0 && (
            <div aria-label={`${pending.label} is being built`} className="mod-skeleton h-10 w-10 rounded-full" />
          )}
        </div>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message"
          className="h-10 min-w-0 flex-1 rounded-full border border-line bg-bg px-4 text-[15px] outline-none focus:border-accent"
        />
        <button aria-label="Send" onClick={send} className="grid h-10 w-10 place-items-center rounded-full bg-accent text-on-accent transition active:scale-95">
          <Send size={17} />
        </button>
      </footer>
    </div>
  );
}
