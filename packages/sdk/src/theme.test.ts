import { describe, expect, it } from "vitest";
import { DEFAULT_RECIPE, darkPalette, type Palette } from "./theme.ts";

const purrLight: Palette = {
  bg: "#f7f7fb", surface: "#ffffff", surface2: "#f0f1f6", text: "#14161f", textMuted: "#5d6475",
  accent: "#4f46e5", accentText: "#ffffff", border: "#e3e5ee", bubbleOut: "#4f46e5", bubbleOutText: "#ffffff",
  bubbleIn: "#ececf3", bubbleInText: "#14161f", danger: "#d92d42", success: "#12925a",
};
const palabraLight: Palette = { ...purrLight, accent: "#e0563b", bubbleOut: "#e0563b" };

describe("theme engine (§4)", () => {
  for (const [name, light] of [["Purr", purrLight], ["Palabra", palabraLight]] as const) {
    it(`${name}: every contrast pair passes AA and no pure black`, () => {
      const { dark, report } = darkPalette(light, DEFAULT_RECIPE);
      expect(report.length).toBeGreaterThan(5);
      for (const r of report) expect(r.ok, `${r.pair} = ${r.ratio}`).toBe(true);
      expect(Object.values(dark)).not.toContain("#000000");
    });
  }
  it("is deterministic (same input → same output)", () => {
    expect(darkPalette(purrLight, DEFAULT_RECIPE)).toEqual(darkPalette(purrLight, DEFAULT_RECIPE));
  });
});
