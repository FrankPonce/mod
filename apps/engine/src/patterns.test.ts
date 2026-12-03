import { describe, expect, it } from "vitest";
import type { IntentDecision } from "@mod/contract";
import { applyPattern, matchPattern } from "./patterns.ts";

const decision = (over: Partial<IntentDecision>): IntentDecision => ({
  decision: "build", capabilityKey: "x", kind: "section", summary: "", audience: { type: "self", members: [] }, knowns: [], questions: [],
  assumptions: [], predictedContributions: [{ slot: "nav.tab", label: "Stickers", icon: "cat", heightHint: 48 }], researchNeeds: [],
  scope: { generatedUI: true, hostData: false, research: false, assets: false, capabilities: [], seats: 1 },
  registryHint: null, adaptFrom: null, unsupportedReason: null, ...over,
});

describe("UI patterns", () => {
  it.each(["add a background menu", "let me choose wallpapers from a menu", "background picker for dark mode"])("keeps interactive background controls for %s", (request) => {
    const p = matchPattern(request)!;
    expect(p.id).toBe("appearance-controls");
    const d = applyPattern(decision({ kind: "theme", capabilityKey: "theme.dark", scope: { generatedUI: false, hostData: false, research: false, assets: false, capabilities: [], seats: 1 } }), p, ["header.actions", "screen", "theme.tokens"]);
    expect(d.kind).toBe("feature");
    expect(d.capabilityKey).not.toBe("theme.dark");
    expect(d.scope.generatedUI).toBe(true);
    expect(d.predictedContributions[0]?.slot).toBe("header.actions");
  });

  it("does not turn a fixed wallpaper request into a chooser", () => {
    expect(matchPattern("dark mode with a flower background")?.id).toBe("quick-toggle");
    expect(matchPattern("set my background to flowers")).toBeNull();
  });
  it("matches common requests to conventions", () => {
    expect(matchPattern("add cat stickers so I can send them to Mia")?.id).toBe("media-picker");
    expect(matchPattern("add a speaking practice section")?.id).toBe("practice-session");
    expect(matchPattern("dark mode please")?.id).toBe("quick-toggle");
    expect(matchPattern("show the next tram departures")?.id).toBe("live-info");
    expect(matchPattern("make it purple and bouncy")).toBeNull();
  });

  it("a sticker picker never becomes a tab, even if the model says so", () => {
    const d = applyPattern(decision({}), matchPattern("stickers")!, ["header.actions", "composer.actions", "composer.tray", "nav.tab"]);
    expect(d.predictedContributions[0]!.slot).toBe("composer.tray");
    expect(d.predictedContributions.map((c) => c.slot)).not.toContain("nav.tab");
    expect(d.kind).toBe("feature");
  });

  it("only uses slots the app offers", () => {
    const d = applyPattern(decision({ predictedContributions: [] }), matchPattern("speaking practice")!, ["header.actions", "screen"]);
    expect(d.predictedContributions.map((c) => c.slot)).toEqual(["screen"]);
  });

  it("leaves the decision alone when the app offers none of the pattern's slots", () => {
    const d0 = decision({});
    expect(applyPattern(d0, matchPattern("stickers")!, ["settings.section"])).toBe(d0);
  });
});
