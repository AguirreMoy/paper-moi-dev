import { useEffect, useState } from "react";

/**
 * Soft Astro navigations can leave WebGL canvases at the wrong viewport spot
 * (tinted moon becomes a flat pink pill; its canvas sits as a stray blob near
 * the top-left). Remounting after the swap rebuilds hosts — same heal as
 * toggling light/dark, without flashing the theme.
 */

let softNavGeneration = 0;

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => {
    softNavGeneration += 1;
  });
}

export function useGlassNavRemount(): number {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // First hard load: generation is 0 — leave first paint alone.
    if (softNavGeneration === 0) return;

    const timers = [40, 220].map(ms =>
      window.setTimeout(() => setTick(n => n + 1), ms)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  return tick;
}
