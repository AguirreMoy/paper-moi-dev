/**
 * Soft-nav helpers for Liquid Glass.
 *
 * Do NOT force full document reloads — that kills swell/bounce mid-press and
 * re-fetches fonts on every click. Prefer Astro client navigations; scrub any
 * orphan canvases left after a swap so the WebGL kit can remount cleanly.
 *
 * Header is intentionally NOT transition:persist — persisted React islands keep
 * dead WebGL views after context loss / swaps, which shows as flat pink pills.
 */
function isLiquidGlass(): boolean {
  return document.documentElement.getAttribute("data-skin") === "liquid-glass";
}

function scrubOrphanGlassCanvases(): void {
  document.querySelectorAll("canvas[aria-hidden='true']").forEach(canvas => {
    if (!canvas.closest("[data-glass-host]")) canvas.remove();
  });
}

/** Hidden paper chrome still carries view-transition-names and aborts soft nav. */
function neutralizePaperViewTransitions(): void {
  if (!isLiquidGlass()) return;
  document.querySelectorAll(".skin-paper-only").forEach(root => {
    (root as HTMLElement).style.viewTransitionName = "none";
    root.querySelectorAll("*").forEach(el => {
      (el as HTMLElement).style.viewTransitionName = "none";
    });
  });
}

function pokeGlassHosts(): void {
  document.querySelectorAll("[data-glass-host]").forEach(host => {
    host.dispatchEvent(new Event("glass-measure"));
  });
}

function scrub(): void {
  if (!isLiquidGlass()) return;
  scrubOrphanGlassCanvases();
  neutralizePaperViewTransitions();
  requestAnimationFrame(() => {
    pokeGlassHosts();
    setTimeout(pokeGlassHosts, 100);
    setTimeout(pokeGlassHosts, 300);
  });
}

function installGlassRouting(): void {
  document.addEventListener("astro:page-load", scrub);
  document.addEventListener("astro:after-swap", scrub);
  if (document.readyState !== "loading") scrub();
  else document.addEventListener("DOMContentLoaded", scrub, { once: true });
}

installGlassRouting();
