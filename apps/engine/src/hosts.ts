// Host registry: apps describe themselves with a HostCard at startup (SPEC §11.2). The engine is app-agnostic.
import { HostCard } from "@mod/contract";
import { db } from "./db.ts";
import { digestOf } from "./registry.ts";

export function registerHost(input: unknown): HostCard {
  const card = HostCard.parse(input);
  db.prepare(`insert into hosts(id, profile_json, profile_hash, updated_at) values(?, ?, ?, datetime('now'))
    on conflict(id) do update set profile_json = excluded.profile_json, profile_hash = excluded.profile_hash, updated_at = excluded.updated_at`)
    .run(card.hostId, JSON.stringify(card), digestOf(card));
  return card;
}

export function getHost(id: string): HostCard | null {
  const row = db.prepare("select profile_json from hosts where id = ?").get(id) as { profile_json: string } | undefined;
  return row ? (JSON.parse(row.profile_json) as HostCard) : null;
}

/** Compact, model-facing description. Host text is data, wrapped by the caller in a tag. */
export function describeHost(card: HostCard | null, id: string): string {
  if (!card) return `${id} (no profile registered)`;
  const cols = card.collections.map((c) => `${c.noun}: ${c.items.map((i) => `${i.label} ${i.count}`).join(", ")}`).join("; ");
  return `${card.name} — ${card.summary} Slots: ${card.slots.join(", ")}. Data: ${card.dataContracts.join(", ")}.`
    + ` Actions: ${JSON.stringify(card.actions ?? [])}.`
    + (card.deviceCapabilities.length ? ` Device: ${card.deviceCapabilities.join(", ")}.` : "")
    + (cols ? ` Collections (${cols}).` : "");
}
