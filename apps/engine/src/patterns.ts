// UI pattern library: where kinds of features conventionally live in apps and how they behave.
// Used three ways: (1) taught to the resolver, (2) enforced after resolving (slot order), (3) given to codegen as do/don't rules.
// App-agnostic: patterns speak the shared slot vocabulary; each app's card says which slots it actually offers.
import type { IntentDecision, SlotId } from "@mod/contract";

export type UiPattern = {
  id: string;
  name: string;
  /** Words that signal this pattern in a request or capability key. */
  signals: string[];
  kind: IntentDecision["kind"];
  /** Preferred slots in order; the first one the app offers wins. */
  slots: SlotId[];
  do: string[];
  dont: string[];
  /** The feature is a vehicle for artwork (stickers, emoji…): it must ship with a pack, found or drawn. */
  needsAssets?: boolean;
  /** What kind of artwork: small stickers (found or drawn) or photos (found with Keenable). */
  assetKind?: "stickers" | "photos";
  /** Curated references for the convention (shown as sources, mode "curated"). */
  refs: { title: string; url: string }[];
};

export const PATTERNS: UiPattern[] = [
  {
    id: "appearance-controls", name: "Appearance menu / background picker / theme chooser",
    signals: ["background menu", "background picker", "wallpaper picker", "background settings", "theme picker", "bg menu"],
    kind: "feature", slots: ["header.actions", "screen"], needsAssets: true, assetKind: "photos",
    do: ["A gallery of the provided photos (mod.assets.list) as large tappable thumbnails; tapping one applies it immediately with mod.host.act('appearance.set', { background: id })", "A 'None' option that resets with { background: null }", "Show which one is active (mod.host.act('appearance.get'))", "Optional accent colour swatches via { accentHex }", "Never change light/dark mode unless the user asked"],
    dont: ["Applying one background instead of offering a choice", "Inventing image URLs"],
    refs: [{ title: "Material 3: Image lists", url: "https://m3.material.io/components/lists/overview" }],
  },
  {
    id: "media-picker", name: "Media picker (stickers, emoji, GIFs)",
    signals: ["sticker", "stickers", "emoji", "gif", "gifs", "meme", "memes", "reaction pack", "kaomoji"],
    kind: "feature", slots: ["composer.tray", "composer.actions"], needsAssets: true,
    do: ["Button beside the message box opens a tray above it", "Grid of 4 per row, tap once to send, no confirmation", "Recently used first if there are many", "Tray closes or stays open like a keyboard; never navigates away"],
    dont: ["A separate tab or screen", "A send button per item", "Headers, fake chat bubbles or a preview of the conversation"],
    refs: [{ title: "Material 3: Bottom sheets", url: "https://m3.material.io/components/bottom-sheets/overview" }],
  },
  {
    id: "compose-helper", name: "Compose helper (quick replies, translate, rewrite, templates)",
    signals: ["quick reply", "quick replies", "translate", "translation", "rewrite", "template", "templates", "suggest reply", "autocorrect", "phrasebook"],
    kind: "feature", slots: ["composer.tray", "composer.actions"],
    do: ["Lives next to the message box", "Shows a short list of options; one tap sends or inserts", "Keeps the user's draft in focus"],
    dont: ["A separate screen", "Long forms"],
    refs: [{ title: "Material 3: Chips", url: "https://m3.material.io/components/chips/overview" }],
  },
  {
    id: "quick-toggle", name: "Quick toggle (appearance, mute, focus)",
    signals: ["dark mode", "dark", "night", "theme", "mute", "focus mode", "do not disturb", "font size", "larger text", "high contrast"],
    kind: "theme", slots: ["header.actions", "settings.section"],
    do: ["One icon button in the header", "Instant and reversible; remembers the choice", "Animates the change, respects reduced motion"],
    dont: ["A tab or a screen for a single switch", "Confirmation dialogs"],
    refs: [{ title: "Apple HIG: Dark Mode", url: "https://developer.apple.com/design/human-interface-guidelines/dark-mode" }],
  },
  {
    id: "practice-session", name: "Practice session / game / quiz",
    signals: ["practice", "practise", "quiz", "game", "drill", "exercise", "test me", "flashcard game", "speaking", "pronunciation", "listening", "workout", "challenge"],
    kind: "section", slots: ["nav.tab", "screen"],
    do: ["Its own tab: a focused full-screen flow", "Clear start action, one item at a time, visible progress", "Immediate feedback per item and a short summary at the end", "Resumes where the user left off"],
    dont: ["Cramming into a header button or popover", "Showing every item at once"],
    refs: [{ title: "Material 3: Navigation bar", url: "https://m3.material.io/components/navigation-bar/overview" }],
  },
  {
    id: "progress-dashboard", name: "Progress / stats dashboard",
    signals: ["stats", "statistics", "progress", "streak", "dashboard", "history", "analytics", "insights", "leaderboard"],
    kind: "section", slots: ["nav.tab", "screen"],
    do: ["A tab with 2–4 headline numbers first, detail below", "Charts only where trend matters"],
    dont: ["Dense tables on mobile", "More than one chart above the fold"],
    refs: [{ title: "Material 3: Cards", url: "https://m3.material.io/components/cards/overview" }],
  },
  {
    id: "live-info", name: "Live info card (weather, transit, prices, scores, countdowns)",
    signals: ["weather", "bus", "tram", "train", "departures", "arrivals", "price", "stock", "score", "countdown", "forecast", "live"],
    kind: "card", slots: ["inline.card", "screen"],
    do: ["Glanceable card: one headline value, 2–3 supporting facts", "Shows when it was updated"],
    dont: ["Full-screen takeovers", "Auto-refreshing faster than the data changes"],
    refs: [{ title: "Material 3: Cards", url: "https://m3.material.io/components/cards/overview" }],
  },
  {
    id: "item-action", name: "Per-item action (on a card or message)",
    signals: ["mark as", "favourite", "favorite", "bookmark", "pronounce this", "hard card", "hard cards", "flag", "star", "star this", "share card"],
    kind: "feature", slots: ["card.actions", "header.actions"],
    do: ["Small icon button on the item itself", "Immediate visual state change"],
    dont: ["A separate screen to perform it"],
    refs: [{ title: "Material 3: Icon buttons", url: "https://m3.material.io/components/icon-buttons/overview" }],
  },
  {
    id: "preferences", name: "Preferences",
    signals: ["setting", "settings", "preference", "preferences", "notification", "notifications", "reminder time", "language setting"],
    kind: "feature", slots: ["settings.section", "screen"],
    do: ["A section in settings with labelled controls and sensible defaults"],
    dont: ["A tab of its own"],
    refs: [{ title: "Apple HIG: Settings", url: "https://developer.apple.com/design/human-interface-guidelines/settings" }],
  },
  {
    id: "utility-tool", name: "Utility tool (timer, converter, calculator, notes)",
    signals: ["timer", "stopwatch", "converter", "convert", "calculator", "notes", "scratchpad", "reminder", "pomodoro"],
    kind: "feature", slots: ["header.actions", "screen"],
    do: ["Header button opens a focused screen; returns to where the user was"],
    dont: ["A permanent tab for an occasional tool"],
    refs: [{ title: "Material 3: Top app bar", url: "https://m3.material.io/components/top-app-bar/overview" }],
  },
];

const norm = (s: string) => ` ${s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ")} `;

/** Best matching pattern for a request (most signal hits; multi-word signals count double). */
export function matchPattern(text: string): UiPattern | null {
  const t = norm(text);
  if (/\b(backgrounds?|wallpapers?)\b/.test(t)
    && /\b(menus?|pickers?|choosers?|selectors?|editors?|settings|controls|options)\b/.test(t)) {
    return PATTERNS.find((p) => p.id === "appearance-controls")!;
  }
  let best: { p: UiPattern; score: number } | null = null;
  for (const p of PATTERNS) {
    const score = p.signals.reduce((s, sig) => s + (t.includes(norm(sig)) ? (sig.includes(" ") ? 2 : 1) : 0), 0);
    if (score > 0 && (!best || score > best.score)) best = { p, score };
  }
  return best?.p ?? null;
}

/** Compact table for the resolver prompt. */
/** Catalogue for the planner: id, purpose and conventional placement. */
export const PATTERN_CATALOG = PATTERNS.map((p) => `- ${p.id}: ${p.name} (slots ${p.slots.join(" > ")})`).join("\n");

export const PATTERN_GUIDE = PATTERNS.map((p) => `- ${p.name} → kind "${p.kind}", slots ${p.slots.join(" > ")}. Not: ${p.dont[0]}.`).join("\n");

/** Re-rank the decision's contributions to the convention, limited to slots the app offers. */
export function applyPattern(d: IntentDecision, p: UiPattern, offered: string[]): IntentDecision {
  if (d.kind === "theme" && p.kind !== "theme" && p.id !== "appearance-controls") return d;
  const slots = p.slots.filter((s) => offered.length === 0 || offered.includes(s));
  if (!slots.length) return d;
  const first = d.predictedContributions[0];
  const label = first?.label ?? d.summary.slice(0, 24);
  const icon = first?.icon ?? "sparkles";
  const kept = d.predictedContributions.filter((c) => slots.includes(c.slot));
  const ordered = slots.map((s) => kept.find((c) => c.slot === s) ?? { slot: s, label, icon, heightHint: s === "composer.tray" ? 280 : 48 });
  if (p.id === "appearance-controls") return {
    ...d, kind: "feature", capabilityKey: d.kind === "theme" || d.capabilityKey.startsWith("theme.") ? "appearance.background.controls" : d.capabilityKey,
    summary: d.kind === "theme" ? "Choose and change the app background from a menu" : d.summary,
    predictedContributions: d.kind === "theme" ? ordered.map((c) => ({ ...c, label: "Backgrounds", icon: "image" })) : ordered,
    scope: { ...d.scope, generatedUI: true },
  };
  return { ...d, kind: d.kind === "theme" ? d.kind : p.kind, predictedContributions: ordered };
}
