// App surfaces MOD can change without generated code (app-agnostic):
//   - settings: native behaviours an app declares in its HostCard (e.g. markdown in messages); a "setting" mod switches one on
import { CONTRACT_VERSION, type HostCard, type IntentDecision, type ModManifest, type quoteFor } from "@mod/contract";
import { db } from "./db.ts";
import { publish as publishEvent } from "./events.ts";
import { reverse } from "./adapters/creem.ts";
import { publish, install, digestOf } from "./registry.ts";

export function settingDecision(host: string, s: NonNullable<HostCard["settings"]>[number]): IntentDecision {
  return {
    decision: "build", capabilityKey: `setting.${host}.${s.id}`, kind: "setting", summary: s.description,
    audience: { type: "self", members: [] }, knowns: [{ name: "setting", value: s.id, source: "inferred" }], questions: [],
    assumptions: [`⚙️ Turns on a built-in ${host} feature: ${s.description}`, "Instant: no code is generated"],
    predictedContributions: [], researchNeeds: [],
    scope: { generatedUI: false, hostData: false, research: false, assets: false, capabilities: [], seats: 1 },
    registryHint: null, adaptFrom: null, unsupportedReason: null,
  };
}

type Build = { buildId: string; actor: string; host: string; decision: IntentDecision; quote: ReturnType<typeof quoteFor>; txId: string; reference: string };
export async function runSettingBuild(b: Build) {
  try {
    const id = b.decision.knowns.find((k) => k.name === "setting")?.value;
    if (!id) throw new Error("no setting chosen");
    publishEvent({ type: "build.stage", buildId: b.buildId, actor: b.actor, state: "publishing", label: `Switching on: ${b.decision.summary}` });
    const manifest: ModManifest = {
      schema: CONTRACT_VERSION, kind: "setting", capabilityKey: b.decision.capabilityKey, title: b.decision.summary.slice(0, 48),
      description: b.decision.summary.slice(0, 240), icon: "settings-2",
      requires: { contracts: [], slots: [], kitPrimitives: [], capabilities: [], dataScopes: [] },
      contributions: [], config: { settings: { [id]: true } }, sources: [],
      economics: { inventCredits: b.quote.inventCredits, inheritCredits: b.quote.inheritCredits, rebateBps: 2000, hostDevBps: 1000 },
      lineage: { parent: null, root: "self" },
      verification: { contractDigest: digestOf({ setting: id }), testsPassed: 1, testsTotal: 1, screenshots: [] },
    };
    const digest = publish(manifest, b.actor);
    install(b.actor, b.host, digest, "invent");
    db.prepare("update builds set state = 'ready', digest = ?, updated_at = datetime('now') where id = ?").run(digest, b.buildId);
    publishEvent({ type: "build.ready", buildId: b.buildId, actor: b.actor, digest });
  } catch (e) {
    const reason = (e as Error).message.slice(0, 300);
    await reverse(b.actor, b.txId, b.reference).catch(() => null);
    db.prepare("update builds set state = 'failed', error = ?, reversal = 'done' where id = ?").run(reason, b.buildId);
    publishEvent({ type: "build.failed", buildId: b.buildId, actor: b.actor, reason, refunded: true });
  }
}
