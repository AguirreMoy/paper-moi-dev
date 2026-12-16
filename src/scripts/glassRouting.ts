/**
 * Soft-nav helpers for Liquid Glass.
 *
 * Do NOT force full document reloads — that kills swell/bounce mid-press and
 * re-fetches fonts on every click. Prefer Astro client navigations; scrub any
 * orphan canvases left after a swap so the WebGL kit can remount cleanly.
 *
 * Header is intentionally NOT transition:persist — persisted React islands keep
 * dead WebGL views after context loss / swaps, which shows as flat pink pills.
 *
 * Sweep overlays (`[data-sweep-band]`, gather canvases) live on `document.body`.
 * Astro's swap would throw them away mid-wave, and our orphan scrub used to
 * delete them too — hold them across the swap so Resume's page-wave can play.
 */
function isLiquidGlass(): boolean {
  return document.documentElement.getAttribute("data-skin") === "liquid-glass";
}

function isSweepOverlay(el: Element): boolean {
  return (
    el.hasAttribute("data-sweep-band") ||
    el.hasAttribute("data-glass-gather") ||
    el.closest("[data-sweep-band], [data-glass-gather]") !== null
  );
}

function scrubOrphanGlassCanvases(): void {
  document.querySelectorAll("canvas[aria-hidden='true']").forEach(canvas => {
    if (isSweepOverlay(canvas)) return;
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
  // Never scrub while a sweep wave is on screen.
  if (document.documentElement.hasAttribute("data-sweep")) return;
  scrubOrphanGlassCanvases();
  neutralizePaperViewTransitions();
  requestAnimationFrame(() => {
    pokeGlassHosts();
    setTimeout(pokeGlassHosts, 100);
    setTimeout(pokeGlassHosts, 300);
  });
}

/** Keep kit Sweep WebGL layers and live CSSOM style tags alive across Astro ClientRouter swaps. */
function installSweepPersist(): void {
  document.addEventListener("astro:before-swap", event => {
    const next = (event as Event & { newDocument: Document }).newDocument;

    // Persist sweep <style> tags in-place so Astro's swapHeadElements never
    // detaches them from document.head (detaching destroys CSSOM insertRule rules).
    const persistPairs: [string, string][] = [
      ["style[data-sweep-css]", "liquid-sweep-css"],
      ["style[data-sweep-cut]", "liquid-sweep-cut"],
    ];
    for (const [selector, persistId] of persistPairs) {
      const liveStyle = document.head.querySelector(selector);
      if (!liveStyle) continue;
      liveStyle.setAttribute("data-astro-transition-persist", persistId);
      const placeholder = next.createElement("style");
      placeholder.setAttribute("data-astro-transition-persist", persistId);
      next.head.appendChild(placeholder);
    }

    const activeSweep =
      document.documentElement.hasAttribute("data-sweep") ||
      document.documentElement.hasAttribute("data-sweep-turning");
    if (!activeSweep) return;

    // Incoming document becomes the live one — stamp sweep state onto it.
    if (document.documentElement.hasAttribute("data-sweep")) {
      next.documentElement.setAttribute("data-sweep", "");
    }
    if (document.documentElement.hasAttribute("data-sweep-turning")) {
      next.documentElement.setAttribute("data-sweep-turning", "");
    }

    // Move live canvases into the incoming body (same node → same WebGL context).
    // Do not detach-then-reattach: vt.ready can fire in the gap and kill the wave.
    document
      .querySelectorAll("[data-sweep-band], [data-glass-gather]")
      .forEach(el => {
        next.body.appendChild(el);
      });
  });
}

/**
 * If the user clicks the SSR Resume button before its React island finishes
 * hydrating (while the pill is still in its initial pre-droplet state), record
 * the intent so GlassHeroActions replays the click with the full sweep on mount.
 */
function installPreHydrationResumeClick(): void {
  document.addEventListener(
    "click",
    event => {
      if (!isLiquidGlass()) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const target = event.target as Element | null;
      const wrap = target?.closest?.(
        ".glass-resume-wrap"
      ) as HTMLElement | null;
      const btn = (wrap?.querySelector?.("[data-resume-action]") ??
        target?.closest?.("[data-resume-action]")) as HTMLButtonElement | null;
      if (!btn || btn.dataset.resumeHydrated === "true") return;

      event.preventDefault();
      btn.dataset.resumePendingClick = "true";
    },
    true
  );
}

function installGlassRouting(): void {
  installSweepPersist();
  installPreHydrationResumeClick();
  document.addEventListener("astro:page-load", scrub);
  document.addEventListener("astro:after-swap", scrub);
  if (document.readyState !== "loading") scrub();
  else document.addEventListener("DOMContentLoaded", scrub, { once: true });
}

installGlassRouting();
