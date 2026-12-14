import { describe, expect, it } from "vitest";
import {
  COLOR_MODES,
  SKINS,
  isSkinId,
  nextSkin,
  type SkinId,
} from "./registry";

describe("theme registry", () => {
  it("registers unique skin ids", () => {
    const ids = SKINS.map(skin => skin.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(2);
  });

  it("includes paper and liquid-glass skins", () => {
    expect(isSkinId("paper")).toBe(true);
    expect(isSkinId("liquid-glass")).toBe(true);
    expect(isSkinId("neon-disco")).toBe(false);
  });

  it("cycles skins with nextSkin", () => {
    const first = SKINS[0]!.id;
    let current: SkinId = first;
    const seen = new Set<SkinId>();

    for (let i = 0; i < SKINS.length; i++) {
      seen.add(current);
      current = nextSkin(current);
    }

    expect(seen.size).toBe(SKINS.length);
    expect(current).toBe(first);
  });

  it("keeps light and dark color modes", () => {
    expect(COLOR_MODES).toEqual(["light", "dark"]);
  });
});
