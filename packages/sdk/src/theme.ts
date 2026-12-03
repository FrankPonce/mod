// Deterministic theme engine (SPEC §4.4–4.5): ThemeRecipe + any host's LIGHT tokens → dark tokens,
// then WCAG contrast auto-fix on the host's declared pairs. Pure functions: same input, same output.
import { converter, formatHex, wcagContrast } from "culori";
import type { ThemeRecipe, TokenRole } from "@mod/contract";

const toOklch = converter("oklch");

export const DEFAULT_RECIPE: ThemeRecipe = {
  name: "Night Owl", baseL: 0.19, surfaceStepL: 0.04, chromaScale: 0.7,
  accentL: 0.74, textL: 0.95, mutedL: 0.74, hueShift: 0, contrastTarget: "AA",
  accentHue: null, accentChroma: null, backgroundQuery: null,
};

export const CONTRAST_PAIRS: [TokenRole, TokenRole][] = [
  ["text", "bg"], ["text", "surface"], ["textMuted", "surface"], ["textMuted", "bg"],
  ["accentText", "accent"], ["bubbleOutText", "bubbleOut"], ["bubbleInText", "bubbleIn"],
];

const BG_STEP: Partial<Record<TokenRole, number>> = { bg: 0, surface: 1, surface2: 2, bubbleIn: 2, border: 3 };

function oklch(hex: string) {
  const c = toOklch(hex);
  if (!c) throw new Error(`bad colour ${hex}`);
  return { l: c.l ?? 0, c: c.c ?? 0, h: c.h ?? 0 };
}
const hex = (l: number, c: number, h: number) => formatHex({ mode: "oklch", l: Math.min(1, Math.max(0, l)), c: Math.max(0, c), h }) ?? "#000000";

export type Palette = Record<TokenRole, string>;

export function darkPalette(light: Palette, r: ThemeRecipe): { dark: Palette; report: { pair: string; ratio: number; ok: boolean }[] } {
  const dark = {} as Palette;
  const shift = (h: number) => (h + r.hueShift + 360) % 360;
  for (const role of Object.keys(light) as TokenRole[]) {
    const { c, h } = oklch(light[role]);
    const step = BG_STEP[role];
    if (step !== undefined) dark[role] = hex(r.baseL + step * r.surfaceStepL, c * r.chromaScale * 0.35, shift(h));
    else if (role === "text" || role === "bubbleInText") dark[role] = hex(r.textL, Math.min(c, 0.02), shift(h));
    else if (role === "textMuted") dark[role] = hex(r.mutedL, Math.min(c, 0.03), shift(h));
    else if (role === "accent" || role === "bubbleOut") dark[role] = hex(r.accentL, r.accentChroma ?? c * r.chromaScale, r.accentHue ?? h);
    else if (role === "danger" || role === "success") dark[role] = hex(0.72, c * 0.9, h);
    else dark[role] = light[role]; // accentText / bubbleOutText: decided by the contrast fix below
  }
  // On-accent text: pick the darker or lighter option with the better contrast, then fix.
  for (const [fg, bg] of [["accentText", "accent"], ["bubbleOutText", "bubbleOut"]] as const) {
    const onDark = hex(0.18, 0.02, oklch(dark[bg]).h), onLight = hex(0.98, 0.01, oklch(dark[bg]).h);
    dark[fg] = wcagContrast(onDark, dark[bg]) >= wcagContrast(onLight, dark[bg]) ? onDark : onLight;
  }
  const target = r.contrastTarget === "AAA" ? 7 : 4.5;
  const report: { pair: string; ratio: number; ok: boolean }[] = [];
  for (const [fg, bg] of CONTRAST_PAIRS) {
    if (!dark[fg] || !dark[bg]) continue;
    let ratio = wcagContrast(dark[fg], dark[bg]);
    const f = oklch(dark[fg]);
    const bgL = oklch(dark[bg]).l;
    const dir = f.l >= bgL ? 0.01 : -0.01; // push the foreground away from the background
    for (let i = 0; i < 60 && ratio < target; i++) {
      f.l = Math.min(1, Math.max(0, f.l + dir));
      dark[fg] = hex(f.l, f.c, f.h);
      ratio = wcagContrast(dark[fg], dark[bg]);
    }
    report.push({ pair: `${fg}/${bg}`, ratio: Math.round(ratio * 100) / 100, ok: ratio >= target });
  }
  return { dark, report };
}

/** Role → CSS variable name used by MOD hosts (styles.css). */
export const ROLE_VARS: Record<TokenRole, string> = {
  bg: "--mod-bg", surface: "--mod-surface", surface2: "--mod-surface2", text: "--mod-text", textMuted: "--mod-text-muted",
  accent: "--mod-accent", accentText: "--mod-accent-text", border: "--mod-border", bubbleOut: "--mod-bubble-out",
  bubbleOutText: "--mod-bubble-out-text", bubbleIn: "--mod-bubble-in", bubbleInText: "--mod-bubble-in-text",
  danger: "--mod-danger", success: "--mod-success",
};

/** Any hex colour → the OKLCH hue/chroma the theme engine uses (so every named colour maps exactly, no tables). */
export function accentFromHex(hexColour: string): { hue: number; chroma: number } {
  const c = toOklch(hexColour);
  return { hue: Math.round(c?.h ?? 0), chroma: Math.min(0.26, Math.max(0.03, c?.c ?? 0.15)) };
}

/** Accent tokens for LIGHT mode in any hue (accent + on-accent text with AA contrast), so accents work in both modes. */
export function lightAccent(hue: number, chroma: number): { accent: string; accentText: string; bubbleOut: string; bubbleOutText: string } {
  let l = 0.6;
  let accent = hex(l, chroma, hue);
  while (wcagContrast("#ffffff", accent) < 4.5 && l > 0.3) { l -= 0.02; accent = hex(l, chroma, hue); }
  return { accent, accentText: "#ffffff", bubbleOut: accent, bubbleOutText: "#ffffff" };
}
