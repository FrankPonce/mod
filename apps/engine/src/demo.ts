// Demo reset (SPEC §37 R3): new epoch → fresh CREEM actors at starting balances, demo-made mods archived,
// conversations and installs start empty (everything is epoch-scoped). Persistent house/dev accounts stay.
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { db, nextEpoch, currentEpoch } from "./db.ts";
import { env } from "./env.ts";
import { publish } from "./events.ts";
import { createActors, reverse, balance } from "./adapters/creem.ts";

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

/** Refund a build's debit, archive its module and remove its installs. Idempotent. */
export async function retractBuild(buildId: string) {
  const b = db.prepare("select id, actor_id, digest, creem_tx_id, reversal from builds where id = ?").get(buildId) as
    { id: string; actor_id: string; digest: string | null; creem_tx_id: string | null; reversal: string | null } | undefined;
  if (!b) throw new Error("unknown build");
  let refunded = false;
  if (b.creem_tx_id && b.reversal !== "done") {
    await reverse(b.actor_id, b.creem_tx_id, `build_${b.id}`);
    db.prepare("update builds set reversal = 'done', state = 'retracted' where id = ?").run(b.id);
    refunded = true;
  }
  if (b.digest) {
    db.prepare("update artifacts set visibility = 'archived' where digest = ?").run(b.digest);
    db.prepare("update installs set removed_at = datetime('now') where digest = ? and removed_at is null").run(b.digest);
  }
  const bal = await balance(b.actor_id);
  publish({ type: "credits.changed", actor: b.actor_id, balance: bal });
  if (b.digest) publish({ type: "mod.revoked", digest: b.digest });
  return { buildId, refunded, archived: !!b.digest, balance: bal };
}
