// One multiplexed SSE stream per browser tab (§37 R1): the demo shell subscribes for all actors
// and relays to phone iframes over BroadcastChannel. Events carry ids for Last-Event-ID resume.
import type { ModEvent } from "@mod/contract";

type Listener = (id: number, ev: ModEvent) => void;
type Entry = { id: number; ev: ModEvent; actors: Set<string> | "all" };

const listeners = new Map<number, { actors: Set<string> | "all"; fn: Listener }>();
const history: Entry[] = [];
let nextId = 1;
let nextListener = 1;

function actorsOf(ev: ModEvent): Set<string> | "all" {
  switch (ev.type) {
    case "build.stage": case "build.ready": case "build.failed": case "credits.changed": case "mod.prefetch":
      return new Set([ev.actor]);
    case "invite.new": case "mod.gifted":
      return new Set([ev.to, ev.from]);
    default:
      return "all";
  }
}

const matches = (a: Set<string> | "all", b: Set<string> | "all") =>
  a === "all" || b === "all" || [...a].some((x) => b.has(x));

export function publish(ev: ModEvent) {
  const entry: Entry = { id: nextId++, ev, actors: actorsOf(ev) };
  history.push(entry);
  if (history.length > 500) history.shift();
  for (const l of listeners.values()) if (matches(entry.actors, l.actors)) l.fn(entry.id, ev);
}

export function subscribe(actors: Set<string> | "all", fn: Listener, lastEventId?: number) {
  if (lastEventId) for (const e of history) if (e.id > lastEventId && matches(e.actors, actors)) fn(e.id, e.ev);
  const key = nextListener++;
  listeners.set(key, { actors, fn });
  return () => listeners.delete(key);
}

export const listenerCount = () => listeners.size;
