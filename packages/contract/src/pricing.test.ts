import { describe, expect, it } from "vitest";
import { inheritSplit, quoteFor } from "./index.ts";

const scope = (s: Partial<Parameters<typeof quoteFor>[1]>) => ({
  generatedUI: false, hostData: false, research: false, assets: false, capabilities: [] as string[], seats: 1, ...s,
});

describe("deterministic quotes match spec §19.3", () => {
  it("dark mode: 20 invent / 5 inherit", () => {
    const q = quoteFor("theme", scope({ research: true }));
    expect(q.inventCredits).toBe(20);
    expect(q.inheritCredits).toBe(5);
  });
  it("cat stickers for two: 100 invent / 25 inherit, 2 seats", () => {
    const q = quoteFor("feature", scope({ generatedUI: true, hostData: true, research: true, assets: true, seats: 2 }));
    expect(q.inventCredits).toBe(100);
    expect(q.inheritCredits).toBe(25);
    expect(q.includedSeats).toBe(2);
  });
  it("speaking practice: 110 invent / 30 inherit", () => {
    const q = quoteFor("section", scope({ generatedUI: true, hostData: true, research: true, capabilities: ["speech.recognize"] }));
    expect(q.inventCredits).toBe(110);
    expect(q.inheritCredits).toBe(30);
  });
});

describe("inherit split is integer and sums to the price", () => {
  it("30 credits → creator 6, host dev 3, house 21", () => {
    const s = inheritSplit(30, { rebateBps: 2000, hostDevBps: 1000, hasParent: false });
    expect(s).toEqual({ creator: 6, hostDev: 3, parent: 0, house: 21 });
    expect(s.creator + s.hostDev + s.parent + s.house).toBe(30);
  });
});
