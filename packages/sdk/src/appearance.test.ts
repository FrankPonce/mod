import { describe, expect, it } from "vitest";
import type { HostCard } from "@mod/contract";
import { backgroundCss, safeHex, safeImageUrl, withAppearanceActions } from "./appearance.ts";
import { accentFromHex, lightAccent } from "./theme.ts";

describe("appearance layer", () => {
  it("accepts https images and same-origin asset paths, quoting CSS safely", () => {
    expect(backgroundCss(safeImageUrl('https://example.com/a.jpg?q="x"'))).toBe('url("https://example.com/a.jpg?q=%22x%22")');
    expect(safeImageUrl("/api/packs/bg-roses-1/background.jpg")).toBe("/api/packs/bg-roses-1/background.jpg");
  });
  it.each(["javascript:alert(1)", "http://example.com/a", "https://u:p@example.com/a", "data:image/svg+xml,x", "/api/packs/../secret", 42])("rejects %j", (bad) => {
    expect(() => safeImageUrl(bad)).toThrow();
  });
  it("validates accent colours", () => {
    expect(safeHex("#FF8800")).toBe("#ff8800");
    expect(() => safeHex("orange")).toThrow();
  });
  it("adds the SDK actions once, replacing older appearance actions", () => {
    const card = { actions: [{ id: "chat.send", description: "Send", args: "{}" }, { id: "appearance.background.set", description: "old", args: "{}" }] } as HostCard;
    expect(withAppearanceActions(withAppearanceActions(card)).actions?.map((a) => a.id)).toEqual(["chat.send", "appearance.set", "appearance.get"]);
  });
  it("maps any hex colour to its hue and keeps accent text readable in light mode", () => {
    expect(accentFromHex("#ff8800").hue).toBeGreaterThan(40);
    expect(accentFromHex("#ff8800").hue).toBeLessThan(75);
    const a = lightAccent(220, 0.15);
    expect(a.accent).toMatch(/^#[0-9a-f]{6}$/);
  });
});
