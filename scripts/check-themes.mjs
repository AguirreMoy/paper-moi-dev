#!/usr/bin/env node
/**
 * Theme contract checks — keep skins fully swappable.
 *
 * Fails CI when:
 * - A registered skin has no CSS file / data-skin selectors
 * - Required CSS tokens are missing for a skin × color-mode pair
 * - Built HTML lacks FOUC wiring for data-theme + data-skin
 * - Skin-gated chrome hooks (skin-paper-only / skin-liquid-only) disappear
 * - Liquid Glass kit or React islands go missing
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const errors = [];

function fail(message) {
  errors.push(message);
}

function read(path) {
  return readFileSync(path, "utf8");
}

function walk(dir, predicate, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, predicate, out);
    else if (predicate(full)) out.push(full);
  }
  return out;
}

// --- Registry contract (parsed lightly from TS source) ---
const registryPath = join(root, "src/themes/registry.ts");
const registrySrc = read(registryPath);
const skinIds = [...registrySrc.matchAll(/id:\s*"([^"]+)"/g)].map(m => m[1]);
if (skinIds.length < 2) {
  fail("Expected at least two skins in src/themes/registry.ts");
}
if (!skinIds.includes("paper") || !skinIds.includes("liquid-glass")) {
  fail('Registry must include "paper" and "liquid-glass" skins');
}

const unique = new Set(skinIds);
if (unique.size !== skinIds.length) {
  fail("Duplicate skin ids in registry");
}

// --- CSS coverage ---
const stylesDir = join(root, "src/styles");
const cssFiles = walk(stylesDir, p => p.endsWith(".css"));
const cssBlob = cssFiles.map(read).join("\n");

const requiredTokens = [
  "--background",
  "--foreground",
  "--accent",
  "--muted",
  "--border",
];

for (const skin of skinIds) {
  if (skin === "paper") {
    // Paper lives in global.css via data-theme (+ optional data-skin="paper")
    if (
      !cssBlob.includes('[data-skin="paper"]') &&
      !cssBlob.includes("data-theme")
    ) {
      fail(`Paper skin is missing theme CSS hooks`);
    }
  } else {
    const themeFile = join(stylesDir, "themes", `${skin}.css`);
    if (!existsSync(themeFile)) {
      fail(
        `Missing theme stylesheet for skin "${skin}": ${relative(root, themeFile)}`
      );
      continue;
    }
    const themeCss = read(themeFile);
    if (!themeCss.includes(`[data-skin="${skin}"]`)) {
      fail(
        `${relative(root, themeFile)} must scope styles under [data-skin="${skin}"]`
      );
    }
    for (const mode of ["light", "dark"]) {
      const combo = new RegExp(
        `\\[data-skin=["']${skin}["']\\][^\\{]*\\[data-theme=["']${mode}["']\\]|` +
          `\\[data-theme=["']${mode}["']\\][^\\{]*\\[data-skin=["']${skin}["']\\]`
      );
      // Allow tokens defined under html[data-skin=...][data-theme=...]
      const blockHasMode =
        themeCss.includes(`[data-skin="${skin}"][data-theme="${mode}"]`) ||
        themeCss.includes(`[data-theme="${mode}"][data-skin="${skin}"]`);
      if (!blockHasMode) {
        fail(
          `Skin "${skin}" must define tokens for data-theme="${mode}" (got no combined selector)`
        );
      }
      void combo;
    }
    for (const token of requiredTokens) {
      if (!themeCss.includes(token)) {
        fail(`Skin "${skin}" CSS is missing token ${token}`);
      }
    }
  }
}

if (
  !cssBlob.includes(".skin-paper-only") ||
  !cssBlob.includes(".skin-liquid-only")
) {
  fail(
    "Missing skin-gated chrome helpers (.skin-paper-only / .skin-liquid-only) in global CSS"
  );
}

const globalCss = read(join(stylesDir, "global.css"));
if (
  !globalCss.includes("./themes/liquid-glass.css") &&
  !globalCss.includes("./themes/liquid-glass.css")
) {
  // imported path may vary
  if (!cssFiles.some(f => f.endsWith("liquid-glass.css"))) {
    fail("liquid-glass theme CSS is not part of the stylesheet graph");
  }
}
if (!globalCss.includes("liquid-glass.css")) {
  fail("src/styles/global.css must @import the liquid-glass theme stylesheet");
}

// --- Built HTML FOUC + hooks (requires prior build) ---
const distIndex = join(root, "dist/index.html");
if (!existsSync(distIndex)) {
  fail("dist/index.html missing — run build before check:themes");
} else {
  const html = read(distIndex);
  for (const needle of [
    'localStorage.getItem("theme")',
    'localStorage.getItem("skin")',
    'setAttribute("data-theme"',
    'setAttribute("data-skin"',
    "skin-paper-only",
    "skin-liquid-only",
  ]) {
    if (!html.includes(needle)) {
      fail(`Built index.html is missing theme FOUC/chrome hook: ${needle}`);
    }
  }

  // Ensure both skins are referenced for A/B / switcher
  if (!html.includes("liquid-glass") || !html.includes('"paper"')) {
    fail("Built index.html should mention both paper and liquid-glass skins");
  }
}

// --- Liquid Glass kit + React islands ---
const kitIndex = join(root, "src/components/liquid-glass/index.ts");
if (!existsSync(kitIndex)) {
  fail("Liquid Glass kit missing at src/components/liquid-glass/");
} else {
  const kit = read(kitIndex);
  for (const symbol of [
    "GlassButton",
    "GlassTabs",
    "GlassCard",
    "GlassActionButton",
    "GlassBadge",
    "GlassButtonGroup",
  ]) {
    if (!kit.includes(symbol)) {
      fail(`Liquid Glass kit index is missing export ${symbol}`);
    }
  }
}

const islandDir = join(root, "src/components/glass");
const requiredIslands = [
  "liquidGlass.tsx",
  "GlassHeaderLive.tsx",
  "GlassHeroActions.tsx",
  "GlassPostListLive.tsx",
];
const deferredShells = [
  "GlassHeaderChrome.tsx",
  "GlassHeroShell.tsx",
  "GlassPostList.tsx",
];
for (const file of deferredShells) {
  const src = read(join(islandDir, file));
  if (!src.includes("useDeferredComponent")) {
    fail(`${file} must defer the WebGL glass engine with useDeferredComponent`);
  }
}
for (const file of requiredIslands) {
  const full = join(islandDir, file);
  if (!existsSync(full)) {
    fail(`Missing Liquid Glass React island: src/components/glass/${file}`);
    continue;
  }
  const src = read(full);
  if (
    !src.includes("@/components/liquid-glass") &&
    !src.includes("@/components/glass/liquidGlass")
  ) {
    fail(
      `${file} must import Liquid Glass via liquidGlass facade or @/components/liquid-glass`
    );
  }
}

// Config still exposes A/B + switcher knobs; Liquid Glass is the site default
const configSrc = read(join(root, "src/config.ts"));
for (const key of ["defaultSkin", "showSkinSwitcher", "abTest"]) {
  if (!configSrc.includes(key)) {
    fail(`SITE.themes in config.ts must expose ${key}`);
  }
}
if (!/defaultSkin:\s*"liquid-glass"/.test(configSrc)) {
  fail('SITE.themes.defaultSkin must be "liquid-glass"');
}

const headerSrc = read(join(root, "src/components/Header.astro"));
if (!headerSrc.includes("GlassHeaderChrome")) {
  fail("Header.astro must mount GlassHeaderChrome under liquid-glass");
}
const chromeSrc = read(join(islandDir, "GlassHeaderLive.tsx"));
if (
  !chromeSrc.includes("GlassButtonGroup") ||
  !chromeSrc.includes("GlassMenu")
) {
  fail("GlassHeaderLive must use GlassButtonGroup + GlassMenu for site chrome");
}

// Soft-nav glass cleanup (full reloads kill bounce and re-fetch fonts)
const glassRouting = join(root, "src/scripts/glassRouting.ts");
if (!existsSync(glassRouting)) {
  fail("Missing src/scripts/glassRouting.ts");
} else {
  const routing = read(glassRouting);
  if (routing.includes("window.location.href = href")) {
    fail("glassRouting.ts must not force full page reloads under liquid-glass");
  }
  if (!routing.includes("astro:page-load")) {
    fail("glassRouting.ts must scrub orphan glass canvases on astro:page-load");
  }
}
const layoutSrc = read(join(root, "src/layouts/Layout.astro"));
if (!layoutSrc.includes("glassRouting")) {
  fail("Layout.astro must load glassRouting.ts");
}
if (
  read(join(root, "src/components/Header.astro")).includes("transition:persist")
) {
  fail(
    "Header must not transition:persist (breaks WebGL glass into flat pills)"
  );
}
if (
  !read(join(root, "src/components/glass/GlassHeroActions.tsx")).includes(
    "softSwapInsideSweep"
  )
) {
  fail(
    "GlassHeroActions must soft-swap inside the sweep (no nested startViewTransition)"
  );
}
if (
  !read(join(root, "src/scripts/glassRouting.ts")).includes(
    "installSweepPersist"
  )
) {
  fail("glassRouting.ts must persist Sweep overlays across Astro body swaps");
}
if (
  !read(join(root, "src/styles/themes/liquid-glass.css")).includes(
    "[data-glass-host][data-glass-ready]"
  )
) {
  fail(
    "liquid-glass.css must keep data-glass-ready host rules (survive soft-nav head swaps)"
  );
}
const layoutFonts = read(join(root, "src/layouts/Layout.astro"));
if (!layoutFonts.includes("preload={[") || layoutFonts.includes("weight:")) {
  fail("Layout Font must preload latin faces without per-weight filters");
}
if (read(join(root, "astro.config.ts")).includes('display: "block"')) {
  fail(
    'astro.config fonts must use display: "swap" so text stays visible while faces load'
  );
}

if (errors.length) {
  console.error("Theme contract check failed:\n");
  for (const err of errors) console.error(`  • ${err}`);
  process.exit(1);
}

console.log(
  `Theme contract OK — ${skinIds.length} skins (${skinIds.join(", ")}), tokens, FOUC, kit, islands.`
);
