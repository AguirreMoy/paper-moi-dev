import { useEffect, useRef } from "react";
import { navigate } from "astro:transitions/client";
import { GlassActionButton, GlassButton } from "@/components/glass/liquidGlass";
import { warmSweep } from "@/components/liquid-glass/glass-sweep";

type Props = {
  resumeHref?: string;
  workHref?: string;
};

const warmedRoutes = new Map<string, Promise<void>>();

function ensureRouteWarm(href: string): Promise<void> {
  const existing = warmedRoutes.get(href);
  if (existing) return existing;
  const task = fetch(href, { credentials: "same-origin" })
    .then(res => res.text())
    .then(() => undefined)
    .catch(() => {
      warmedRoutes.delete(href);
    });
  warmedRoutes.set(href, task);
  return task;
}

/**
 * Run Astro's soft swap *inside* an already-open View Transition (the kit's
 * sweep). Astro's navigate() always calls document.startViewTransition; nesting
 * that aborts the zoom/ring. Temporarily stub it so updateDOM still runs.
 * Sweep canvases are persisted across the swap in glassRouting.ts.
 */
async function softSwapInsideSweep(href: string): Promise<void> {
  const doc = document as Document & {
    startViewTransition: typeof document.startViewTransition;
  };
  const real = doc.startViewTransition.bind(document);
  document.documentElement.setAttribute("data-sweep-turning", "");
  doc.startViewTransition = ((update: () => void | Promise<void>) => {
    const done = Promise.resolve().then(() => update());
    return {
      updateCallbackDone: done,
      ready: done,
      finished: done,
      skipTransition: () => undefined,
      types: new Set<string>(),
    } as ViewTransition;
  }) as typeof document.startViewTransition;
  try {
    await navigate(href);
  } finally {
    doc.startViewTransition = real;
    document.documentElement.removeAttribute("data-sweep-turning");
  }
}

/** Accent wave — deep → pale, as Sweep docs describe. */
const RESUME_SWEEP = ["#ff2d55", "#ff6b8a", "#ff9aa2", "#ffc4ce"] as const;

/**
 * Hero CTAs — Resume keeps the kit Action Button + Sweep so soft-nav glass
 * stays intact; a real <a> sits underneath for middle-click / no-JS / crawlers.
 * Work / Email stay plain glass links.
 */
export default function GlassHeroActions({
  resumeHref = "/resume/",
  workHref = "/work/",
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = wrap.current?.querySelector<HTMLButtonElement>(
      "[data-resume-action]"
    );
    if (!host) return;
    host.dataset.resumeHydrated = "true";
    host.setAttribute("aria-label", "Resume");
    void ensureRouteWarm(resumeHref);
    void ensureRouteWarm(workHref);
    const stopWarm = warmSweep(host, "top");

    let raf = 0;
    if (host.dataset.resumePendingClick === "true") {
      delete host.dataset.resumePendingClick;
      raf = requestAnimationFrame(() => {
        host.click();
      });
    }

    return () => {
      stopWarm();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [resumeHref, workHref]);

  return (
    <div
      ref={wrap}
      className="glass-hero-actions mt-5 flex flex-wrap items-center gap-3"
    >
      {/* Narrow screens: a single Resume pill. The sweep droplet is an unlabeled
          arrow that wraps onto its own row. */}
      <a
        href={resumeHref}
        className="glass-resume-mobile focus-outline inline-flex h-10 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background no-underline sm:hidden"
      >
        Resume
      </a>
      <div className="glass-resume-wrap relative hidden sm:inline-flex">
        {/* Real link for progressive enhancement / middle-click / crawlers */}
        <a
          href={resumeHref}
          className="glass-resume-link focus-outline absolute inset-0 z-[1] rounded-full"
          aria-label="Resume"
          data-resume-link=""
          onClick={event => {
            const host = wrap.current?.querySelector<HTMLButtonElement>(
              "[data-resume-action]"
            );
            // Modified clicks / no-JS path: let the browser navigate.
            if (
              !host ||
              host.dataset.resumeHydrated !== "true" ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            ) {
              return;
            }
            event.preventDefault();
            host.click();
          }}
        />
        <GlassActionButton
          data-resume-action=""
          size="md"
          material="tinted"
          className="glass-resume-action bg-accent text-background"
          pendingLabel="Opening"
          successLabel="Resume"
          tabIndex={-1}
          aria-hidden="true"
          onAction={() => ensureRouteWarm(resumeHref)}
          sweep={{
            from: "top",
            colors: RESUME_SWEEP,
            change: () => softSwapInsideSweep(resumeHref),
          }}
        >
          Resume
        </GlassActionButton>
      </div>
      <GlassButton
        material="clear"
        size="md"
        asChild
        className="glass-hero-link focus-outline"
      >
        <a href={workHref}>Work</a>
      </GlassButton>
    </div>
  );
}
