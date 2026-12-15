/**
 * Soft-nav glass heal used to remount islands on a timer, which flashed every
 * button a few hundred ms after load. Static `[data-glass-host]` rules in
 * liquid-glass.css already keep canvases positioned across Astro swaps, so a
 * remount key is no longer needed.
 *
 * Kept as a no-op hook so call sites stay stable if we need a gentler poke later.
 */
export function useGlassNavRemount(): number {
  return 0;
}
