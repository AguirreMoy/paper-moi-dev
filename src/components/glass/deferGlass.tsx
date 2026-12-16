import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from "react";

type When = "settled" | "visible";

/**
 * First-screen glass waits until the page has loaded and the user is not
 * mid-scroll. Everything else waits until that moment and until it is near
 * the viewport. The WebGL engine stays off the first paint either way.
 */
let pageSettled = false;
let settleArmed = false;
const settledListeners = new Set<() => void>();

function notifySettled() {
  pageSettled = true;
  for (const listener of settledListeners) listener();
  settledListeners.clear();
}

function whenPageSettled(listener: () => void) {
  if (pageSettled) listener();
  else settledListeners.add(listener);
}

function armSettle() {
  if (pageSettled || settleArmed) return;
  if (document.documentElement.dataset.skin !== "liquid-glass") return;
  settleArmed = true;

  let scrolling = false;
  let scrollTimer = 0;
  const onScroll = () => {
    scrolling = true;
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      scrolling = false;
    }, 220);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const kick = () => {
    if (pageSettled) return;
    if (document.documentElement.dataset.skin !== "liquid-glass") {
      settleArmed = false;
      return;
    }
    if (scrolling) {
      window.setTimeout(kick, 240);
      return;
    }
    window.removeEventListener("scroll", onScroll);
    notifySettled();
  };

  const afterLoad = () => {
    // Long enough that the first-load trace can go quiet before the engine
    // starts. A shorter wait still lands inside that window and blocks input.
    window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(kick, { timeout: 1500 });
      } else {
        kick();
      }
    }, 4500);
  };

  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
}

function useDeferredComponent<P>(
  load: () => Promise<{ default: ComponentType<P> }>,
  when: When
): { Comp: ComponentType<P> | null; ref: RefObject<HTMLDivElement | null> } {
  const [Comp, setComp] = useState<ComponentType<P> | null>(null);
  const loadRef = useRef(load);
  loadRef.current = load;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancel = false;
    let started = false;
    let observer: IntersectionObserver | undefined;

    const begin = () => {
      if (started || cancel) return;
      if (document.documentElement.dataset.skin !== "liquid-glass") return;
      started = true;
      observer?.disconnect();
      void loadRef.current().then(mod => {
        if (!cancel) setComp(() => mod.default);
      });
    };

    const watchVisible = () => {
      const el = ref.current;
      if (!el || typeof IntersectionObserver === "undefined") {
        begin();
        return;
      }
      observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) begin();
        },
        { rootMargin: "280px 0px" }
      );
      observer.observe(el);
    };

    let armed = false;
    const arm = () => {
      if (armed) return;
      if (document.documentElement.dataset.skin !== "liquid-glass") return;
      armed = true;
      armSettle();
      if (when === "settled") whenPageSettled(begin);
      else whenPageSettled(watchVisible);
    };

    const skinObserver = new MutationObserver(arm);
    skinObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-skin"],
    });
    arm();

    return () => {
      cancel = true;
      settledListeners.delete(begin);
      settledListeners.delete(watchVisible);
      observer?.disconnect();
      skinObserver.disconnect();
    };
  }, [when]);

  return { Comp, ref };
}

export function DeferredGlass<P extends object>({
  load,
  when,
  props,
  fallback,
}: {
  load: () => Promise<{ default: ComponentType<P> }>;
  when: When;
  props: P;
  fallback: ReactNode;
}) {
  const { Comp, ref } = useDeferredComponent(load, when);
  const [hideFallback, setHideFallback] = useState(false);

  useEffect(() => {
    if (!Comp) return;
    const timer = window.setTimeout(() => setHideFallback(true), 460);
    return () => window.clearTimeout(timer);
  }, [Comp]);

  const Live = Comp;

  return (
    <div ref={ref} className="glass-stage">
      {!hideFallback ? (
        <div className={Live ? "glass-leave" : undefined}>{fallback}</div>
      ) : null}
      {Live ? (
        <div className="glass-arrive">
          <Live {...props} />
        </div>
      ) : null}
    </div>
  );
}
