/** Visual skins — independent from light/dark color mode. */
export const SKINS = [
  {
    id: "paper",
    label: "Paper",
    description: "Classic AstroPaper look",
  },
  {
    id: "liquid-glass",
    label: "Liquid Glass",
    description: "Frosted glass with refraction-inspired surfaces",
  },
] as const;

export type SkinId = (typeof SKINS)[number]["id"];

export const COLOR_MODES = ["light", "dark"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const THEME_STORAGE = {
  color: "theme",
  skin: "skin",
} as const;

export function isSkinId(value: string | null | undefined): value is SkinId {
  return SKINS.some(skin => skin.id === value);
}

export function nextSkin(current: SkinId): SkinId {
  const index = SKINS.findIndex(skin => skin.id === current);
  return SKINS[(index + 1) % SKINS.length]!.id;
}
