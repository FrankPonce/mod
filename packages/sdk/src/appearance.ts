import type { HostCard } from "@mod/contract";

export const BACKGROUNDS = {
  default: "none",
  glow: "radial-gradient(ellipse at top, var(--mod-accent), var(--mod-bg))",
  dusk: "linear-gradient(135deg, var(--mod-accent), var(--mod-surface2), var(--mod-bg))",
  calm: "linear-gradient(180deg, var(--mod-surface2), var(--mod-bg))",
} as const;
export type BackgroundChoice = { preset: keyof typeof BACKGROUNDS } | { imageUrl: string };

/** No arbitrary CSS or executable URLs cross the appearance action boundary. */
export function parseBackground(input: Record<string, unknown>): BackgroundChoice {
  if (typeof input.preset === "string" && Object.hasOwn(BACKGROUNDS, input.preset)) {
    return { preset: input.preset as keyof typeof BACKGROUNDS };
  }
  if (typeof input.imageUrl === "string" && input.imageUrl.length <= 2048) {
    const url = new URL(input.imageUrl);
    if (url.protocol === "https:" && !url.username && !url.password) return { imageUrl: url.href };
  }
  throw new Error("Choose a background preset or supply an HTTPS image URL");
}
export const backgroundCss = (choice: BackgroundChoice) => "preset" in choice
  ? BACKGROUNDS[choice.preset] : `url(${JSON.stringify(choice.imageUrl)})`;

export const APPEARANCE_ACTIONS: NonNullable<HostCard["actions"]> = [
  { id: "appearance.background.get", description: "Read the user's current app background and available presets. Does not change light/dark mode.", args: '{} -> { selection: {preset:string}|{imageUrl:string}|null, presets: ["default","glow","dusk","calm"] }' },
  { id: "appearance.background.set", description: "Apply and persist an app background. Presets use app colours. default clears the background. Image URLs must be supplied by the user, not invented.", args: '{ preset: "default"|"glow"|"dusk"|"calm" } OR { imageUrl: string /* HTTPS */ }' },
];

export function withAppearanceActions(card: HostCard): HostCard {
  return { ...card, actions: [...(card.actions ?? []).filter((a) => !APPEARANCE_ACTIONS.some((b) => b.id === a.id)), ...APPEARANCE_ACTIONS] };
}
