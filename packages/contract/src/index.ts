// MOD contracts: the single source of truth shared by engine, SDK and hosts.
// Mirrors docs/SPEC.md §11, §13, §17, §19. Frozen after T+20; changes go through the lead.
import { z } from "zod";

export const CONTRACT_VERSION = "mod.v2" as const;

// ---------- Host profile / App Genome (§11.2, §11.2a) ----------
export const TokenRole = z.enum([
  "bg", "surface", "surface2", "text", "textMuted", "accent", "accentText", "border",
  "bubbleOut", "bubbleOutText", "bubbleIn", "bubbleInText", "danger", "success",
]);
export type TokenRole = z.infer<typeof TokenRole>;

export const SlotId = z.enum([
  "header.actions", "composer.actions", "composer.tray", "nav.tab", "screen",
  "settings.section", "card.actions", "theme.tokens", "inline.card",
  "message.renderer:mod.sticker", "message.renderer:mod.card",
]);
export type SlotId = z.infer<typeof SlotId>;

export const SlotDef = z.object({
  id: SlotId,
  kind: z.enum(["inline", "panel", "tab", "screen", "action"]),
  maxWidthPx: z.number().int().positive(),
  maxHeightPx: z.number().int().positive(),
  maxCount: z.number().int().positive().optional(),
  description: z.string(),
});
export type SlotDef = z.infer<typeof SlotDef>;

// Any app can be a host: ids are slugs, never a fixed list.
export const HostId = z.string().regex(/^[a-z][a-z0-9-]{1,31}$/);
export type HostId = z.infer<typeof HostId>;

export const HostProfile = z.object({
  hostId: HostId,
  name: z.string(),
  version: z.string(),
  contract: z.literal(CONTRACT_VERSION),
  locale: z.string(),
  slots: z.array(SlotDef),
  tokens: z.object({
    roles: z.record(TokenRole, z.string()), // role -> css variable name
    light: z.record(z.string(), z.string()),
    dark: z.record(z.string(), z.string()).optional(),
    contrastPairs: z.array(z.tuple([TokenRole, TokenRole])),
  }),
  kitVersion: z.string(),
  dataContracts: z.array(z.object({ id: z.string(), effect: z.enum(["read", "write"]), scopes: z.array(z.string()) })),
  capabilities: z.array(z.object({ id: z.string(), providers: z.array(z.string()) })),
  failureGuards: z.array(z.string()),
  exemplars: z.array(z.string()),
  profileHash: z.string(),
});
export type HostProfile = z.infer<typeof HostProfile>;

// ---------- Host card: what an app tells MOD about itself at runtime (model-facing subset of the profile) ----------
// Engine code never names a specific app; everything app-specific arrives through this card.
export const HostCollection = z.object({
  dataContract: z.string(),            // e.g. "decks.v1"
  noun: z.string(),                    // plural, e.g. "decks", "playlists", "chats"
  itemNoun: z.string(),                // e.g. "cards", "songs", "messages"
  items: z.array(z.object({ id: z.string(), label: z.string(), count: z.number().int().nonnegative() })).max(12),
});
export type HostCollection = z.infer<typeof HostCollection>;

export const HostCard = z.object({
  hostId: HostId,
  name: z.string().max(40),
  summary: z.string().max(200),       // one line: what the app is for
  locale: z.string(),
  slots: z.array(SlotId),
  dataContracts: z.array(z.string()),
  deviceCapabilities: z.array(z.string()), // what the device/app can offer, e.g. "speech.speak"
  collections: z.array(HostCollection),
  /** What mod.data.get(contract) returns, as a short TypeScript-like shape, so generated code fits any app. */
  dataShapes: z.record(z.string(), z.string().max(400)).optional(),
  /** The app's UI anatomy in its own words (screens, regions, components, what can be restyled), so the planner
   *  understands requests in UI-design terms ("the bubbles", "the header", "a tab"). */
  anatomy: z.string().max(1200).optional(),
  /** Native behaviours the app can switch on for a user (e.g. rich-text formatting in messages). A "setting" mod
   *  turns one on. The planner picks by description; the engine never knows what a setting does, the app does. */
  settings: z.array(z.object({ id: z.string(), description: z.string().max(200), /** optional parameters, e.g. '{ emoji: string }' */ params: z.string().max(200).optional() })).optional(),
  /** Named parts of the app's UI (mark elements with data-region="id"); hideable ones can be hidden by appearance mods. */
  regions: z.array(z.object({ id: z.string(), description: z.string().max(120), hideable: z.boolean() })).optional(),
  /** Actions a mod may ask the app to perform via mod.host.act(id, args); the app checks each call.
   *  Actions marked content: true add the app's own content (e.g. a flashcard deck); "content" mods carry their args. */
  actions: z.array(z.object({ id: z.string(), description: z.string().max(200), args: z.string().max(300), content: z.boolean().optional(), /** extra spec for generating this action's args (e.g. a drawing frame) */ guide: z.string().max(2000).optional() })).optional(),
});
export type HostCard = z.infer<typeof HostCard>;

// ---------- Module kinds & manifest (§11.1, §11.3) ----------
export const ModKind = z.enum(["theme", "card", "feature", "section", "setting", "content"]);
export type ModKind = z.infer<typeof ModKind>;

export const ThemeRecipe = z.object({
  name: z.string().max(32),
  baseL: z.number().min(0.12).max(0.28),
  surfaceStepL: z.number().min(0.02).max(0.08),
  chromaScale: z.number().min(0.3).max(1),
  accentL: z.number().min(0.6).max(0.88),
  textL: z.number().min(0.88).max(0.99),
  mutedL: z.number().min(0.6).max(0.82),
  hueShift: z.number().min(-15).max(15),
  contrastTarget: z.enum(["AA", "AAA"]),
  /** Accent colour the user asked for, as an OKLCH hue in degrees (orange ≈ 50, red ≈ 25, green ≈ 145, blue ≈ 255, purple ≈ 300, pink ≈ 350). Null keeps the app's accent hue. */
  accentHue: z.number().min(0).max(360).nullable(),
  /** Accent saturation (OKLCH chroma); vivid ≈ 0.18, muted ≈ 0.08. Null keeps the app's. */
  accentChroma: z.number().min(0.03).max(0.26).nullable(),
  /** Background picture the user asked for, as a short image search phrase (e.g. "field of flowers"); null for none. */
  backgroundQuery: z.string().max(60).nullable(),
});
export type ThemeRecipe = z.infer<typeof ThemeRecipe>;

export const CapabilityReq = z.object({
  id: z.enum(["speech.recognize", "speech.speak", "audio.level", "media.lottie", "net.connector", "geo.location"]),
  lang: z.string().optional(),
  prefer: z.enum(["privacy", "compat"]).optional(),
  providers: z.array(z.string()).optional(),
});
export type CapabilityReq = z.infer<typeof CapabilityReq>;

export const Contribution = z.discriminatedUnion("template", [
  z.object({ template: z.literal("button"), slot: z.enum(["header.actions", "composer.actions", "card.actions"]), icon: z.string(), label: z.string(), opens: SlotId.optional() }),
  z.object({ template: z.literal("frame"), slot: z.enum(["composer.tray", "screen", "inline.card"]), entry: z.string(), heightHint: z.number().int() }),
  z.object({ template: z.literal("tab"), slot: z.literal("nav.tab"), icon: z.string(), label: z.string(), route: z.string() }),
  z.object({ template: z.literal("assetMessage"), slot: z.literal("message.renderer:mod.sticker"), messageType: z.string() }),
  z.object({ template: z.literal("themeToggle"), slot: z.enum(["settings.section", "header.actions"]) }),
  z.object({ template: z.literal("themeRecipe"), slot: z.literal("theme.tokens") }),
]);
export type Contribution = z.infer<typeof Contribution>;

export const SourceRef = z.object({
  url: z.string().url(),
  title: z.string(),
  quote: z.string().nullable(),
  fetchedAt: z.string(),
  mode: z.enum(["live", "cached", "replay", "curated"]),
});
export type SourceRef = z.infer<typeof SourceRef>;

export const ModManifest = z.object({
  schema: z.literal(CONTRACT_VERSION),
  kind: ModKind,
  capabilityKey: z.string(),
  title: z.string().max(48),
  description: z.string().max(240),
  icon: z.string(),
  requires: z.object({
    contracts: z.array(z.string()),
    slots: z.array(SlotId),
    kitPrimitives: z.array(z.string()),
    capabilities: z.array(CapabilityReq),
    dataScopes: z.array(z.string()),
    actions: z.array(z.string()).optional(),
    /** Web hosts this mod may read through the engine's network proxy (mod.net.get). */
    net: z.array(z.string()).optional(),
  }),
  contributions: z.array(Contribution),
  config: z.unknown().optional(),
  pack: z.object({ packDigest: z.string() }).optional(),
  seats: z.object({ included: z.number().int().min(1) }).optional(),
  sources: z.array(SourceRef),
  economics: z.object({
    inventCredits: z.number().int(),
    inheritCredits: z.number().int(),
    rebateBps: z.number().int(),
    hostDevBps: z.number().int(),
    parentRebateBps: z.number().int().optional(),
  }),
  lineage: z.object({ parent: z.string().nullable(), root: z.string() }),
  verification: z.object({
    contractDigest: z.string(),
    testsPassed: z.number().int(),
    testsTotal: z.number().int(),
    screenshots: z.array(z.string()),
  }),
  bundle: z.object({ sha256: z.string(), bytes: z.number().int(), format: z.literal("mcp-app-html") }).optional(),
});
export type ModManifest = z.infer<typeof ModManifest>;

// ---------- Resolver / clarify (§13) ----------
export const ClarifyOption = z.object({
  value: z.string(),
  label: z.string(),
  detail: z.string().nullable(),
  previewAssetUrl: z.string().nullable(),
  disabled: z.boolean(),
  disabledReason: z.string().nullable(),
});

export const ClarifyQuestion = z.object({
  id: z.string(),
  text: z.string().max(100),
  kind: z.enum(["single", "multi", "entity", "text"]),
  options: z.array(ClarifyOption).max(5),
  allowOther: z.boolean(),
  defaultValue: z.string().nullable(),
});
export type ClarifyQuestion = z.infer<typeof ClarifyQuestion>;

export const IntentDecision = z.object({
  decision: z.enum(["reuse", "adapt", "compose", "clarify", "build", "unsupported"]),
  capabilityKey: z.string(),
  kind: ModKind,
  summary: z.string(),
  audience: z.object({ type: z.enum(["self", "thread", "named"]), members: z.array(z.string()) }),
  knowns: z.array(z.object({ name: z.string(), value: z.string(), source: z.enum(["user", "inferred", "default"]) })),
  questions: z.array(ClarifyQuestion).max(3),
  assumptions: z.array(z.string()),
  predictedContributions: z.array(z.object({ slot: SlotId, label: z.string(), icon: z.string(), heightHint: z.number().int() })),
  researchNeeds: z.array(z.object({ purpose: z.enum(["api", "license", "library", "standard", "content", "vetting"]), query: z.string() })),
  scope: z.object({
    generatedUI: z.boolean(),
    hostData: z.boolean(),
    research: z.boolean(),
    assets: z.boolean(),
    capabilities: z.array(z.string()),
    seats: z.number().int().min(1),
  }),
  registryHint: z.string().nullable(),
  adaptFrom: z.string().nullable(),
  unsupportedReason: z.string().nullable(),
});
export type IntentDecision = z.infer<typeof IntentDecision>;

// ---------- Quote (§19.3) ----------
export const QuoteLine = z.object({ label: z.string(), credits: z.number().int() });
export const Quote = z.object({
  lines: z.array(QuoteLine),
  inventCredits: z.number().int(),
  inheritCredits: z.number().int(),
  adaptCredits: z.number().int(),
  includedSeats: z.number().int(),
  budget: z.object({ maxOutputTokens: z.number().int(), maxSeconds: z.number().int() }),
});
export type Quote = z.infer<typeof Quote>;

// ---------- Acceptance contract (§17.1, §41.2) ----------
export const Step = z.discriminatedUnion("do", [
  z.object({ do: z.literal("mount"), entry: z.string() }),
  z.object({ do: z.literal("click"), role: z.string(), name: z.string() }),
  z.object({ do: z.literal("type"), label: z.string(), text: z.string() }),
  z.object({ do: z.literal("wait"), ms: z.number().int().max(5000) }),
  z.object({ do: z.literal("expectText"), text: z.string() }),
  z.object({ do: z.literal("expectRole"), role: z.string(), name: z.string().optional(), count: z.number().int().optional() }),
  z.object({ do: z.literal("expectToolCall"), tool: z.string(), match: z.record(z.string(), z.unknown()).optional() }),
  z.object({ do: z.literal("expectNoConsoleErrors") }),
  z.object({ do: z.literal("expectWithinSlot") }),
  z.object({ do: z.literal("expectImagesLoaded") }),
  z.object({ do: z.literal("reloadFrame") }),
  z.object({ do: z.literal("switchActor"), actor: z.string() }),
  z.object({ do: z.literal("screenshot"), name: z.string() }),
]);
export type Step = z.infer<typeof Step>;

export const AcceptanceContract = z.object({
  criteria: z.array(z.object({ id: z.string(), text: z.string() })),
  layout: z.object({
    regions: z.array(z.object({
      id: z.string(),
      kind: z.enum(["header", "list", "grid", "card", "button", "ring", "text"]),
      heightPx: z.number().int(),
    })),
  }),
  tests: z.array(z.object({
    id: z.string(),
    criterion: z.string(),
    host: HostId,
    theme: z.enum(["light", "dark"]),
    mocks: z.record(z.string(), z.unknown()),
    steps: z.array(Step),
  })),
});
export type AcceptanceContract = z.infer<typeof AcceptanceContract>;

// ---------- Speaking practice (§6.1) ----------
export const LessonSpec = z.object({
  title: z.string().max(48),
  deckIds: z.union([z.array(z.string()), z.literal("all")]),
  mix: z.array(z.object({ type: z.enum(["listenRepeat", "readAloud", "translateSpeak", "sentence"]), count: z.number().int().min(1) })),
  ordering: z.enum(["weakFirst", "random", "deckOrder"]),
  passThreshold: z.number().int().min(60).max(85),
  attemptsPerItem: z.number().int().min(1).max(3),
  slowRate: z.number().min(0.6).max(0.8),
  xpPerItem: z.number().int().min(5).max(20),
  copy: z.object({ great: z.string().max(24), good: z.string().max(24), retry: z.string().max(24), silence: z.string().max(40) }),
  sentences: z.array(z.object({
    cardId: z.string(), text: z.string(), translation: z.string(),
    source: z.object({ id: z.number().int(), license: z.string(), owner: z.string() }),
  })),
});
export type LessonSpec = z.infer<typeof LessonSpec>;

// ---------- Build state & events (§4.7, §23) ----------
export const BuildState = z.enum(["queued", "researching", "contracting", "manufacturing", "bundling", "testing", "publishing", "ready", "failed", "cancelled"]);
export type BuildState = z.infer<typeof BuildState>;

// ---------- Chat messages (generic thread backend used by messaging hosts) ----------
export const ChatMessage = z.object({
  id: z.string(),
  threadId: z.string(),
  from: z.string(),
  type: z.string(),                     // "text" or a mod message type, e.g. "mod.sticker"
  text: z.string().max(2000),           // always present: the fallback for apps without the renderer
  payload: z.record(z.string(), z.unknown()).nullable(),
  moduleDigest: z.string().nullable(),  // the mod that produced it (lets the recipient inherit it)
  at: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessage>;

export const ModEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hello"), actors: z.array(z.string()), epoch: z.number().int() }),
  z.object({ type: z.literal("build.stage"), buildId: z.string(), actor: z.string(), state: BuildState, label: z.string(), ms: z.number().optional() }),
  z.object({ type: z.literal("build.ready"), buildId: z.string(), actor: z.string(), digest: z.string() }),
  z.object({ type: z.literal("build.failed"), buildId: z.string(), actor: z.string(), reason: z.string(), refunded: z.boolean() }),
  z.object({ type: z.literal("msg.new"), threadId: z.string(), message: z.lazy(() => ChatMessage) }),
  z.object({ type: z.literal("msg.reacted"), threadId: z.string(), messageId: z.string(), reactions: z.record(z.string(), z.string()) }),
  z.object({ type: z.literal("mod.gifted"), to: z.string(), from: z.string(), digest: z.string(), host: z.string(), title: z.string() }),
  z.object({ type: z.literal("invite.new"), to: z.string(), digest: z.string(), from: z.string() }),
  z.object({ type: z.literal("credits.changed"), actor: z.string(), balance: z.number().int() }),
  z.object({ type: z.literal("mod.prefetch"), actor: z.string(), digest: z.string(), urls: z.array(z.string()) }),
  z.object({ type: z.literal("mod.revoked"), digest: z.string() }),
  z.object({ type: z.literal("ai.toggle"), enabled: z.boolean() }),
  z.object({ type: z.literal("demo.reset"), epoch: z.number().int() }),
]);
export type ModEvent = z.infer<typeof ModEvent>;

// ---------- Pricing (§19.3), deterministic, never LLM-priced ----------
export function quoteFor(kind: ModKind, scope: IntentDecision["scope"]): Quote {
  const lines: z.infer<typeof QuoteLine>[] = [];
  if (kind === "theme" || kind === "card" || kind === "setting") lines.push({ label: "Declarative module", credits: 10 });
  else if (kind === "content") lines.push({ label: "Generated content", credits: 20 });
  else lines.push({ label: "Generated UI module", credits: 60 });
  if (scope.hostData) lines.push({ label: "Host data / shared state", credits: 20 });
  if (scope.research) lines.push({ label: "Research (Keenable)", credits: 10 });
  if (scope.assets) lines.push({ label: "Artwork (licensed or drawn)", credits: 10 });
  // Only real device capabilities are priced (models sometimes list app features here).
  if (scope.capabilities.some((c) => /^(speech|audio)\./.test(c))) lines.push({ label: "Device capability (mic/speech)", credits: 20 });
  if (scope.capabilities.includes("net.connector")) lines.push({ label: "Live web data (Keenable + proxy)", credits: 20 });
  const extraSeats = Math.max(0, scope.seats - 2);
  if (extraSeats > 0) lines.push({ label: `Extra seats ×${extraSeats}`, credits: 10 * extraSeats });
  const inventCredits = lines.reduce((s, l) => s + l.credits, 0);
  const roundTo5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);
  return {
    lines,
    inventCredits,
    inheritCredits: roundTo5(inventCredits * 0.25),
    adaptCredits: roundTo5(inventCredits * 0.5),
    includedSeats: Math.min(2, Math.max(1, scope.seats)),
    budget: { maxOutputTokens: kind === "theme" || kind === "card" || kind === "setting" ? 2000 : 12000, maxSeconds: kind === "theme" || kind === "card" || kind === "setting" ? 20 : 120 },
  };
}

// Split of an inherit payment among parties (§19.2, U4). Integers only; remainder goes to the house.
export function inheritSplit(price: number, opts: { rebateBps: number; hostDevBps: number; parentRebateBps?: number; hasParent: boolean }) {
  const creator = Math.floor((price * opts.rebateBps) / 10000);
  const hostDev = Math.floor((price * opts.hostDevBps) / 10000);
  const parent = opts.hasParent ? Math.floor((price * (opts.parentRebateBps ?? 0)) / 10000) : 0;
  const house = price - creator - hostDev - parent;
  return { creator, hostDev, parent, house };
}


