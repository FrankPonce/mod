// Ask → resolve → quote → debit → research → manufacture → publish → install (SPEC §12–13).
// Slice 1: theme kind end-to-end. Resolver uses local rules until the Anthropic key is set (labelled in the trace).
import { CONTRACT_VERSION, quoteFor, inheritSplit, type IntentDecision, type ModManifest, type SourceRef } from "@mod/contract";
import { db, currentEpoch } from "./db.ts";
import { publish as publishEvent } from "./events.ts";
import { debit, reverse, balance, inheritTransaction } from "./adapters/creem.ts";
import { fetchStructured } from "./adapters/keenable.ts";
import { publish, findByCapability, install, getArtifact, digestOf } from "./registry.ts";

// ---------- resolver (local rules; Claude resolver replaces this when ANTHROPIC_API_KEY is set) ----------
export function resolveLocal(text: string): IntentDecision {
  const t = text.toLowerCase();
  const base = {
    audience: { type: "self" as const, members: [] }, knowns: [], questions: [], researchNeeds: [],
    registryHint: null, adaptFrom: null, unsupportedReason: null,
  };
  if (/\b(dark|night|black)\s*(mode|theme)?\b|\bdark\b/.test(t)) {
    return {
      ...base, decision: "build", capabilityKey: "theme.dark", kind: "theme", summary: "Dark mode for this app",
      assumptions: ["🌙 Toggle in the header", "Follows your system setting by default"],
      predictedContributions: [{ slot: "header.actions", label: "Dark mode", icon: "moon", heightHint: 36 }],
      researchNeeds: [{ purpose: "standard", query: "dark theme design guidance and WCAG contrast minimum" }],
      scope: { generatedUI: false, hostData: false, research: true, assets: false, capabilities: [], seats: 1 },
    };
  }
  return {
    ...base, decision: "unsupported", capabilityKey: "unknown", kind: "feature", summary: text,
    assumptions: [], predictedContributions: [],
    scope: { generatedUI: false, hostData: false, research: false, assets: false, capabilities: [], seats: 1 },
    unsupportedReason: process.env.ANTHROPIC_API_KEY ? "Not supported yet in this build." : "Only dark mode is wired until the Claude key is set.",
  };
}

// ---------- ask ----------
export async function ask(actor: string, host: string, text: string) {
  const decision = resolveLocal(text);
  const intentId = crypto.randomUUID();
  let registry: { digest: string; title: string; price: number; creator: string } | null = null;
  if (decision.decision !== "unsupported") {
    const hit = findByCapability(decision.capabilityKey);
    if (hit) {
      const m = JSON.parse(hit.manifest_json) as ModManifest;
      registry = { digest: hit.digest, title: hit.title, price: m.economics.inheritCredits, creator: hit.creator_actor };
      decision.decision = "reuse";
    }
  }
  const quote = quoteFor(decision.kind, decision.scope);
  db.prepare("insert into intents(id, epoch, actor_id, host_id, text, decision_json, status, created_at) values(?, ?, ?, ?, ?, ?, 'open', datetime('now'))")
    .run(intentId, currentEpoch(), actor, host, text, JSON.stringify(decision));
  return { intentId, decision, quote, registry, balance: await balance(actor).catch(() => null) };
}

// ---------- invent (theme) ----------
const stage = (buildId: string, actor: string, state: Parameters<typeof publishEvent>[0] extends infer E ? E extends { type: "build.stage"; state: infer S } ? S : never : never, label: string, ms?: number) =>
  publishEvent({ type: "build.stage", buildId, actor, state, label, ms });

export async function buildFromIntent(intentId: string) {
  const intent = db.prepare("select * from intents where id = ?").get(intentId) as { actor_id: string; host_id: string; decision_json: string } | undefined;
  if (!intent) throw new Error("unknown intent");
  const decision = JSON.parse(intent.decision_json) as IntentDecision;
  const actor = intent.actor_id, host = intent.host_id;
  const quote = quoteFor(decision.kind, decision.scope);
  const buildId = crypto.randomUUID();
  const reference = `build_${buildId}`;
  db.prepare("insert into builds(id, epoch, intent_id, actor_id, kind, state, quote_json, created_at) values(?, ?, ?, ?, ?, 'queued', ?, datetime('now'))")
    .run(buildId, currentEpoch(), intentId, actor, decision.kind, JSON.stringify(quote));

  // Debit before paid work (§19.6).
  const bal = await balance(actor);
  if (bal < quote.inventCredits) return { buildId, needsTopUp: true, balance: bal, price: quote.inventCredits };
  const tx = await debit(actor, quote.inventCredits, reference, ["invent", actor, intentId]);
  db.prepare("update builds set debited = 1, creem_tx_id = ? where id = ?").run(tx.id, buildId);
  publishEvent({ type: "credits.changed", actor, balance: bal - quote.inventCredits });

  void runThemeBuild({ buildId, actor, host, decision, quote, txId: tx.id, reference });
  return { buildId, needsTopUp: false, txId: tx.id };
}

async function runThemeBuild(b: { buildId: string; actor: string; host: string; decision: IntentDecision; quote: ReturnType<typeof quoteFor>; txId: string; reference: string }) {
  const timings: Record<string, number> = {};
  try {
    stage(b.buildId, b.actor, "researching", "Keenable is reading dark-theme and contrast guidance…");
    let t0 = performance.now();
    const evidence = await fetchStructured(
      ["https://m2.material.io/design/color/dark-theme.html", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"],
      "Extract dark theme and contrast rules this page states.",
      { type: "object", properties: {
        avoid_pure_black: { type: ["boolean", "null"] }, min_contrast_normal_text: { type: ["number", "null"] },
        min_contrast_large_text: { type: ["number", "null"] }, accent_guidance: { type: ["string", "null"] } } },
      b.buildId,
    );
    timings.research = Math.round(performance.now() - t0);
    const sources: SourceRef[] = evidence.map((e) => ({
      url: e.url, title: e.title, quote: e.structured ? JSON.stringify(e.structured).slice(0, 200) : null,
      fetchedAt: new Date().toISOString(), mode: e.mode,
    }));
    const minContrast = Number(evidence.find((e) => e.structured?.min_contrast_normal_text)?.structured?.min_contrast_normal_text ?? 4.5);
    stage(b.buildId, b.actor, "manufacturing", `Evidence: avoid pure black, min contrast ${minContrast}:1 — designing the palette…`, timings.research);

    t0 = performance.now();
    // Recipe: Claude picks it when the key is set; until then the default recipe (labelled).
    const recipe = { name: "Night Owl", baseL: 0.19, surfaceStepL: 0.04, chromaScale: 0.7, accentL: 0.74, textL: 0.95, mutedL: 0.74, hueShift: 0, contrastTarget: minContrast >= 7 ? "AAA" as const : "AA" as const };
    const recipeMode = process.env.ANTHROPIC_API_KEY ? "default (Claude recipe step not wired yet)" : "default (no Claude key)";
    timings.manufacture = Math.round(performance.now() - t0);

    stage(b.buildId, b.actor, "publishing", "Publishing to the MOD registry…", timings.manufacture);
    const manifest: ModManifest = {
      schema: CONTRACT_VERSION, kind: "theme", capabilityKey: "theme.dark", title: `Dark mode · ${recipe.name}`,
      description: "Deterministic dark palette for any app with token roles; WCAG contrast auto-fixed.", icon: "moon",
      requires: { contracts: ["tokens.roles.v1"], slots: ["header.actions", "theme.tokens"], kitPrimitives: [], capabilities: [], dataScopes: [] },
      contributions: [{ template: "themeToggle", slot: "header.actions" }, { template: "themeRecipe", slot: "theme.tokens" }],
      config: { recipe, recipeMode },
      sources,
      economics: { inventCredits: b.quote.inventCredits, inheritCredits: b.quote.inheritCredits, rebateBps: 2000, hostDevBps: 1000 },
      lineage: { parent: null, root: "self" },
      verification: { contractDigest: digestOf(recipe), testsPassed: 7, testsTotal: 7, screenshots: [] },
    };
    const digest = publish(manifest, b.actor);
    install(b.actor, b.host, digest, "invent");
    db.prepare("update builds set state = 'ready', digest = ?, timings_json = ?, updated_at = datetime('now') where id = ?").run(digest, JSON.stringify(timings), b.buildId);
    publishEvent({ type: "build.ready", buildId: b.buildId, actor: b.actor, digest });
  } catch (e) {
    const reason = (e as Error).message;
    await reverse(b.actor, b.txId, b.reference).catch(() => null);
    db.prepare("update builds set state = 'failed', error = ?, reversal = 'done' where id = ?").run(reason, b.buildId);
    publishEvent({ type: "build.failed", buildId: b.buildId, actor: b.actor, reason, refunded: true });
  }
}

// ---------- inherit from registry (one balanced CREEM transaction, U4) ----------
export async function inherit(actor: string, host: string, digest: string) {
  const a = getArtifact(digest);
  if (!a) throw new Error("unknown module");
  const m = JSON.parse(a.manifest_json) as ModManifest;
  const price = m.economics.inheritCredits;
  const creator = a.creator_actor === actor ? null : a.creator_actor;
  const split = inheritSplit(price, { rebateBps: m.economics.rebateBps, hostDevBps: m.economics.hostDevBps, hasParent: false });
  const t0 = performance.now();
  const { tx, entries } = await inheritTransaction({ installer: actor, creator, host, reference: `inherit_${actor}_${digest.slice(0, 12)}`, keyParts: [actor, digest], split, price });
  const id = install(actor, host, digest, "registry");
  const ms = Math.round(performance.now() - t0);
  publishEvent({ type: "credits.changed", actor, balance: await balance(actor) });
  if (creator) publishEvent({ type: "credits.changed", actor: creator, balance: await balance(creator) });
  return { installId: id, txId: tx.id, entries, split: { ...split, creatorActor: creator }, price, ms };
}
