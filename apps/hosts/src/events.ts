// Client side of the multiplexed event stream (§37 R1).
// The demo shell owns ONE EventSource and relays events to phone iframes over BroadcastChannel.
// A standalone page (real phone / QR guest) opens its own single stream.
import { ModEvent as ModEventSchema, type ModEvent } from "@mod/contract";

const CHANNEL = "mod-events";

export function startShellStream(actors: string[], onEvent: (ev: ModEvent) => void) {
  const bc = new BroadcastChannel(CHANNEL);
  const es = new EventSource(`/api/stream?actors=${encodeURIComponent(actors.join(","))}`);
  const handler = (msg: MessageEvent<string>) => {
    const ev = JSON.parse(msg.data) as ModEvent;
    onEvent(ev);
    bc.postMessage(ev);
  };
  // Every event type in the contract (derived, so new events can't be silently dropped).
  const types = ModEventSchema.options.map((o) => o.shape.type.value);
  for (const t of types) es.addEventListener(t, handler as EventListener);
  return () => { es.close(); bc.close(); };
}

/** Inside a phone iframe: listen on the shell's BroadcastChannel; if no shell is present, open our own stream. */
export function subscribeEvents(actor: string, onEvent: (ev: ModEvent) => void) {
  // Explicit flag set by the demo shell's iframe src (window.parent checks misfire inside other frames).
  const inShell = new URLSearchParams(window.location.search).get("shell") === "1";
  if (inShell) {
    const bc = new BroadcastChannel(CHANNEL);
    bc.onmessage = (m: MessageEvent<ModEvent>) => onEvent(m.data);
    return () => bc.close();
  }
  return startShellStream([actor], onEvent);
}
