/**
 * Liquid Glass's WebGL engine is a process-wide singleton. Astro view-transition
 * swaps leave orphaned canvases / flat fallback pills. While the liquid-glass
 * skin is active, force full document loads for same-origin navigations.
 */
function isLiquidGlass(): boolean {
  return document.documentElement.getAttribute("data-skin") === "liquid-glass";
}

function installGlassRouting(): void {
  document.addEventListener("astro:before-preparation", event => {
    if (!isLiquidGlass()) return;

    const prep = event as Event & {
      to?: URL;
      loader?: () => Promise<void>;
    };
    const href = prep.to?.href;
    if (!href) return;

    // Replace the soft loader with a hard navigation; never resolve so Astro
    // doesn't try to swap a document that is already unloading.
    prep.loader = async () => {
      window.location.href = href;
      await new Promise(() => {
        /* page unloads */
      });
    };
  });

  // Also catch in-page clicks that might not go through the router (e.g. some
  // asChild glass anchors) when the skin is liquid-glass.
  document.addEventListener(
    "click",
    event => {
      if (!isLiquidGlass()) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") === "_blank") return;

      const raw = anchor.getAttribute("href");
      if (
        !raw ||
        raw.startsWith("#") ||
        raw.startsWith("mailto:") ||
        raw.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(raw, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      // Let hash-only jumps alone.
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      window.location.assign(url.href);
    },
    true
  );
}

installGlassRouting();
