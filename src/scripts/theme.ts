import { SITE } from "@/config";
import {
  SKINS,
  THEME_STORAGE,
  isSkinId,
  nextSkin,
  type ColorMode,
  type SkinId,
} from "@/themes/registry";

const LIGHT: ColorMode = "light";
const DARK: ColorMode = "dark";

/** Site default color scheme: "light", "dark", or null for system preference */
const initialColorScheme: ColorMode | null = null;

function getPreferTheme(): ColorMode {
  const currentTheme = localStorage.getItem(THEME_STORAGE.color);
  if (currentTheme === LIGHT || currentTheme === DARK) return currentTheme;

  if (initialColorScheme) return initialColorScheme;

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK
    : LIGHT;
}

function pickAbTestSkin(): SkinId {
  const index = Math.floor(Math.random() * SKINS.length);
  return SKINS[index]!.id;
}

function getPreferSkin(): SkinId {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("skin");
  if (isSkinId(fromQuery)) {
    localStorage.setItem(THEME_STORAGE.skin, fromQuery);
    return fromQuery;
  }

  const stored = localStorage.getItem(THEME_STORAGE.skin);
  if (isSkinId(stored)) return stored;

  if (SITE.themes.abTest) {
    const assigned = pickAbTestSkin();
    localStorage.setItem(THEME_STORAGE.skin, assigned);
    return assigned;
  }

  return SITE.themes.defaultSkin;
}

let themeValue: ColorMode =
  (window.theme?.themeValue as ColorMode) ?? getPreferTheme();
let skinValue: SkinId = (window.theme?.skinValue as SkinId) ?? getPreferSkin();

function setPreference(): void {
  localStorage.setItem(THEME_STORAGE.color, themeValue);
  reflectPreference();
}

function setSkinPreference(): void {
  localStorage.setItem(THEME_STORAGE.skin, skinValue);
  reflectPreference();
}

function reflectPreference(): void {
  const root = document.firstElementChild;
  root?.setAttribute("data-theme", themeValue);
  root?.setAttribute("data-skin", skinValue);

  document.querySelector("#theme-btn")?.setAttribute("aria-label", themeValue);

  const skinMeta = SKINS.find(skin => skin.id === skinValue);
  const skinBtn = document.querySelector("#skin-btn");
  if (skinBtn && skinMeta) {
    skinBtn.setAttribute("aria-label", `Theme skin: ${skinMeta.label}`);
    skinBtn.setAttribute("title", `Skin: ${skinMeta.label} — click to switch`);
    const label = skinBtn.querySelector("[data-skin-label]");
    if (label) label.textContent = skinMeta.label;
  }

  const body = document.body;
  if (body) {
    const bgColor = window.getComputedStyle(body).backgroundColor;
    document
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
}

function trackPointerForGlass(): void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  let ticking = false;
  const onMove = (event: PointerEvent) => {
    if (skinValue !== "liquid-glass") return;
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const x = (event.clientX / window.innerWidth) * 100;
      const y = (event.clientY / window.innerHeight) * 100;
      document.body.style.setProperty("--pointer-x", `${x}%`);
      document.body.style.setProperty("--pointer-y", `${y}%`);
      ticking = false;
    });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
}

if (window.theme) {
  window.theme.setPreference = setPreference;
  window.theme.reflectPreference = reflectPreference;
  window.theme.setSkinPreference = setSkinPreference;
  window.theme.getSkin = () => skinValue;
  window.theme.setSkin = (val: string) => {
    if (isSkinId(val)) skinValue = val;
  };
  window.theme.skinValue = skinValue;
} else {
  window.theme = {
    themeValue,
    skinValue,
    setPreference,
    setSkinPreference,
    reflectPreference,
    getTheme: () => themeValue,
    setTheme: (val: string) => {
      if (val === LIGHT || val === DARK) themeValue = val;
    },
    getSkin: () => skinValue,
    setSkin: (val: string) => {
      if (isSkinId(val)) skinValue = val;
    },
  };
}

reflectPreference();

function setThemeFeature(): void {
  reflectPreference();

  document.querySelector("#theme-btn")?.addEventListener("click", () => {
    themeValue = themeValue === LIGHT ? DARK : LIGHT;
    window.theme?.setTheme(themeValue);
    setPreference();
  });

  document.querySelector("#skin-btn")?.addEventListener("click", () => {
    skinValue = nextSkin(skinValue);
    window.theme?.setSkin(skinValue);
    setSkinPreference();
  });
}

setThemeFeature();
trackPointerForGlass();

document.addEventListener("astro:after-swap", setThemeFeature);

document.addEventListener("astro:before-swap", event => {
  const astroEvent = event as Event & {
    newDocument: Document;
  };
  const bgColor = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");

  if (bgColor) {
    astroEvent.newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }

  astroEvent.newDocument.documentElement.setAttribute("data-theme", themeValue);
  astroEvent.newDocument.documentElement.setAttribute("data-skin", skinValue);
});

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", ({ matches: isDark }) => {
    // Only follow system when user has not pinned a color mode
    if (localStorage.getItem(THEME_STORAGE.color)) return;
    themeValue = isDark ? DARK : LIGHT;
    window.theme?.setTheme(themeValue);
    setPreference();
  });
