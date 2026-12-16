import { useEffect, useRef, useState, type ComponentType } from "react";

/**
 * Load a Liquid Glass island after the first interaction or scroll.
 * The WebGL engine is several seconds of main-thread work under a
 * throttled CPU, so it must not run during first paint. CSS already
 * draws the fallback. Paper never loads the engine.
 */
export function useDeferredComponent<P>(
  load: () => Promise<{ default: ComponentType<P> }>
): ComponentType<P> | null {
  const [Comp, setComp] = useState<ComponentType<P> | null>(null);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    let cancel = false;
    let started = false;

    const start = (event?: Event) => {
      if (started) return;
      if (document.documentElement.dataset.skin !== "liquid-glass") return;
      const target = event?.target;
      // Let the static More menu open. Replacing it on that same click
      // swallows the disclosure.
      if (
        target instanceof Element &&
        target.closest("[data-glass-defer-keep]")
      ) {
        return;
      }
      started = true;
      stop();
      void loadRef.current().then(mod => {
        if (!cancel) setComp(() => mod.default);
      });
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    for (const type of events) {
      window.addEventListener(type, start, {
        once: true,
        passive: true,
        capture: true,
      });
    }

    const observer = new MutationObserver(() => start());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-skin"],
    });

    function stop() {
      for (const type of events) window.removeEventListener(type, start, true);
      observer.disconnect();
    }

    return () => {
      cancel = true;
      stop();
    };
  }, []);

  return Comp;
}
