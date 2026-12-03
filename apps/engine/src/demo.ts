// Demo reset (SPEC §37 R3): new epoch → fresh CREEM actors at starting balances, demo-made mods archived,
// conversations and installs start empty (everything is epoch-scoped). Persistent house/dev accounts stay.
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { db, nextEpoch, currentEpoch } from "./db.ts";
import { env } from "./env.ts";
import { publish } from "./events.ts";
import { createActors } from "./adapters/creem.ts";

export const START_BALANCES = { leo: 150, mia: 50, sam: 100 };

/** First boot on a fresh machine (e.g. a new deploy): create the demo actors for the current epoch. */
export async function ensureActors() {
  mkdirSync(env.dataDir, { recursive: true });
  if (existsSync(resolve(env.dataDir, "creem-actors.json")) || !process.env.CREEM_API_KEY) return;
  await createActors(currentEpoch(), START_BALANCES);
  console.log(`[engine] created demo actors for epoch ${currentEpoch()}`);
}

export async function resetDemo(opts: { keepRegistry?: boolean } = {}) {
  const t0 = performance.now();
  const epoch = nextEpoch();
  await createActors(epoch, START_BALANCES);
  if (!opts.keepRegistry) db.prepare("update artifacts set visibility = 'archived' where partition = 'demo'").run();
  publish({ type: "demo.reset", epoch });
  return { epoch, balances: START_BALANCES, keepRegistry: !!opts.keepRegistry, ms: Math.round(performance.now() - t0) };
}
