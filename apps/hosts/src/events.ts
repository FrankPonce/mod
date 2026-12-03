// Client side of the multiplexed event stream (§37 R1).
// The demo shell owns ONE EventSource and relays events to phone iframes over BroadcastChannel.
// A standalone page (real phone / QR guest) opens ONE shared stream for all its subscribers.
// Phones drop connections (sleep, app switch, network change, redeploys), so the stream is self-healing: a watchdog
// reconnects when the server's 15 s heartbeat stops, and every reconnect or return to the foreground triggers a
// RESYNC so views refetch whatever they may have missed.
import { ModEvent as ModEventSchema, type ModEvent } from "@mod/contract";

const CHANNEL = "mod-events";
const RESYNC = "__mod_resync";
const TYPES = ModEventSchema.options.map((o) => o.shape.type.value);

type Handlers = { onEvent: (ev: ModEvent) => void; onResync: () => void };

function openStream(actors: string[], h: Handlers) {
  let es: EventSource | null = null;
  let lastSeen = Date.now();
  let opened = false;
  let closed = false;
  const connect = () => {
    es?.close();
    es = new EventSource(`/api/stream?actors=${encodeURIComponent(actors.join(","))}`);
    const alive = () => { lastSeen = Date.now(); };
    es.addEventListener("ping", alive);
    es.addEventListener("hello", () => { alive(); if (opened) h.onResync(); opened = true; });
    for (const t of TYPES) es.addEventListener(t, ((m: MessageEvent<string>) => { alive(); h.onEvent(JSON.parse(m.data) as ModEvent); }) as EventListener);
    es.onerror = () => { if (es?.readyState === EventSource.CLOSED && !closed) setTimeout(() => { if (!closed) connect(); }, 1500); };
    lastSeen = Date.now();
  };
  connect();
  // Heartbeat watchdog: the server pings every 15 s; 40 s of silence means the connection is dead.
  const watchdog = setInterval(() => { if (Date.now() - lastSeen > 40_000) connect(); }, 10_000);
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - lastSeen > 20_000) connect(); // likely suspended: reconnect (hello → resync)
    else h.onResync();
  };
  const onOnline = () => connect();
  document.addEventListener("visibilitychange", onVisible);
  addEventListener("online", onOnline);
  return () => {
    closed = true;
    clearInterval(watchdog);
    document.removeEventListener("visibilitychange", onVisible);
    removeEventListener("online", onOnline);
    es?.close();
  };
}

/** The demo shell's single stream; events (and resyncs) are relayed to the phone iframes. */
export function startShellStream(actors: string[], onEvent: (ev: ModEvent) => void) {
  const bc = new BroadcastChannel(CHANNEL);
  const stop = openStream(actors, {
    onEvent: (ev) => { onEvent(ev); bc.postMessage(ev); },
    onResync: () => bc.postMessage({ type: RESYNC }),
  });
  return () => { stop(); bc.close(); };
}

// Standalone pages share one stream per actor across all subscribers (Purr, ModProvider, …).
const shared = new Map<string, { subs: Set<Handlers>; stop: () => void }>();

/** Subscribe to this actor's events. onResync fires after a reconnect or a return to the foreground: refetch state. */
export function subscribeEvents(actor: string, onEvent: (ev: ModEvent) => void, onResync?: () => void) {
  const sub: Handlers = { onEvent, onResync: onResync ?? (() => undefined) };
  // Explicit flag set by the demo shell's iframe src (window.parent checks misfire inside other frames).
  const inShell = new URLSearchParams(window.location.search).get("shell") === "1";
  if (inShell) {
    const bc = new BroadcastChannel(CHANNEL);
    bc.onmessage = (m: MessageEvent<ModEvent | { type: typeof RESYNC }>) => (m.data.type === RESYNC ? sub.onResync() : sub.onEvent(m.data as ModEvent));
    return () => bc.close();
  }
  let entry = shared.get(actor);
  if (!entry) {
    const subs = new Set<Handlers>();
    const stop = openStream([actor], { onEvent: (ev) => subs.forEach((s) => s.onEvent(ev)), onResync: () => subs.forEach((s) => s.onResync()) });
    entry = { subs, stop };
    shared.set(actor, entry);
  }
  entry.subs.add(sub);
  return () => {
    const e = shared.get(actor);
    if (!e) return;
    e.subs.delete(sub);
    if (!e.subs.size) { e.stop(); shared.delete(actor); }
  };
}
