// Appearance layer (SDK-native, every app): background picture, accent colour and light/dark mode, each independent.
// Mods change it through two actions the SDK adds to every host card; the app needs no code of its own.
import type { HostCard } from "@mod/contract";

export type Look = { background: string | null; accentHex: string | null };

export const APPEARANCE_ACTIONS: NonNullable<HostCard["actions"]> = [
  {
    id: "appearance.set",
    description: "Change how the whole app looks for this user. Pass only what changes; null resets that part. Light/dark mode only changes if you pass mode.",
    args: '{ background?: string /* an asset id from mod.assets.list(), or an https image URL */ | null; accentHex?: "#rrggbb" | null; mode?: "light" | "dark" }',
  },
  { id: "appearance.get", description: "Read the current look.", args: '{} -> { background: string | null /* asset id or URL */; accentHex: string | null; mode: "light" | "dark" }' },
];

export function withAppearanceActions(card: HostCard): HostCard {
  return { ...card, actions: [...(card.actions ?? []).filter((a) => !APPEARANCE_ACTIONS.some((b) => b.id === a.id) && !a.id.startsWith("appearance.")), ...APPEARANCE_ACTIONS] };
}

/** Only https images or same-origin asset paths cross the boundary; never CSS or script URLs. */
export function safeImageUrl(input: unknown): string {
  if (typeof input !== "string" || input.length > 2048) throw new Error("background must be an asset id or an https URL");
  if (input.startsWith("/api/packs/") && !input.includes("..")) return input;
  const url = new URL(input);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("background images must be https");
  return url.href;
}

export const safeHex = (input: unknown): string => {
  if (typeof input !== "string" || !/^#[0-9a-fA-F]{6}$/.test(input)) throw new Error("accentHex must look like #rrggbb");
  return input.toLowerCase();
};

export const backgroundCss = (src: string) => `url(${JSON.stringify(src)})`;
