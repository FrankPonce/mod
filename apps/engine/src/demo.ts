// Demo reset (SPEC §37 R3): new epoch → fresh CREEM actors at starting balances, demo-made mods archived,
// conversations and installs start empty (everything is epoch-scoped). Persistent house/dev accounts stay.
import { db, nextEpoch } from "./db.ts";
import { publish } from "./events.ts";
import { createActors } from "./adapters/creem.ts";

export const START_BALANCES = { leo: 150, mia: 50, sam: 100 };

export async function resetDemo(opts: { keepRegistry?: boolean } = {}) {
  const t0 = performance.now();
  const epoch = nextEpoch();
  await createActors(epoch, START_BALANCES);
  if (!opts.keepRegistry) db.prepare("update artifacts set visibility = 'archived' where partition = 'demo'").run();
  publish({ type: "demo.reset", epoch });
  return { epoch, balances: START_BALANCES, keepRegistry: !!opts.keepRegistry, ms: Math.round(performance.now() - t0) };
}
