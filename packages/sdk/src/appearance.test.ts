import { describe, expect, it } from "vitest";
import { BACKGROUNDS, backgroundCss, parseBackground, withAppearanceActions } from "./appearance.ts";
import type { HostCard } from "@mod/contract";

describe("host background actions", () => {
  it("supports every advertised preset and an explicit reset", () => {
    for (const preset of Object.keys(BACKGROUNDS)) {
      expect(backgroundCss(parseBackground({ preset }))).toBe(BACKGROUNDS[preset as keyof typeof BACKGROUNDS]);
    }
    expect(backgroundCss(parseBackground({ preset: "default" }))).toBe("none");
  });
  it("accepts HTTPS images, safely quoting CSS", () => {
    const choice = parseBackground({ imageUrl: 'https://example.com/image.jpg?q="hello"' });
    expect(backgroundCss(choice)).toBe('url("https://example.com/image.jpg?q=%22hello%22")');
  });
  it.each([{}, { preset: "__proto__" }, { preset: "invented" }, { imageUrl: "javascript:alert(1)" }, { imageUrl: "http://example.com/a" }, { imageUrl: "https://user:pass@example.com/a" }, { imageUrl: "data:image/svg+xml,test" }])("rejects unsupported inputs %j", (input) => {
    expect(() => parseBackground(input)).toThrow();
  });
  it("advertises actions without losing existing host actions or adding duplicates", () => {
    const card = { actions: [{ id: "chat.send", description: "Send", args: "{}" }] } as HostCard;
    const enriched = withAppearanceActions(withAppearanceActions(card));
    expect(enriched.actions?.map((a) => a.id)).toEqual(["chat.send", "appearance.background.get", "appearance.background.set"]);
    expect(card.actions).toHaveLength(1);
  });
});
