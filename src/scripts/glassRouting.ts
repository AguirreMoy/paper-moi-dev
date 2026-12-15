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

/** Keep kit Sweep WebGL layers alive across Astro ClientRouter body swaps. */
function installSweepPersist(): void {
  document.addEventListener("astro:before-swap", event => {
    if (!document.documentElement.hasAttribute("data-sweep")) return;
    const next = (event as Event & { newDocument: Document }).newDocument;

    // Incoming document becomes the live one — stamp sweep state onto it.
    next.documentElement.setAttribute("data-sweep", "");

    // Sweep CSS must stay in head for VT layering rules.
    document
      .querySelectorAll("style[data-sweep-css], style[data-sweep-cut]")
      .forEach(style => {
        next.head.appendChild(style);
      });

    // Move live canvases into the incoming body (same node → same WebGL context).
    // Do not detach-then-reattach: vt.ready can fire in the gap and kill the wave.
    document
      .querySelectorAll("[data-sweep-band], [data-glass-gather]")
      .forEach(el => {
        next.body.appendChild(el);
      });
  });
}

function installGlassRouting(): void {
  installSweepPersist();
  document.addEventListener("astro:page-load", scrub);
  document.addEventListener("astro:after-swap", scrub);
  if (document.readyState !== "loading") scrub();
  else document.addEventListener("DOMContentLoaded", scrub, { once: true });
}

installGlassRouting();
