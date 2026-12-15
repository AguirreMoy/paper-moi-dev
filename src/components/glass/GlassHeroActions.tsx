import { useEffect, useRef } from "react";
import { navigate } from "astro:transitions/client";
import { GlassActionButton, GlassButton } from "@/components/glass/liquidGlass";
import { warmSweep } from "@/components/liquid-glass/glass-sweep";

type Props = {
  resumeHref?: string;
  postsHref?: string;
};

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
  }
}

/** Accent wave — deep → pale, as Sweep docs describe. */
const RESUME_SWEEP = ["#ff2d55", "#ff6b8a", "#ff9aa2", "#ffc4ce"] as const;

/**
 * Hero CTAs — Resume is the kit Action Button with Sweep (page color wave).
 * All Posts stays a plain glass link (one gooey Action Button per screen).
 */
export default function GlassHeroActions({
  resumeHref = "/resume/",
  postsHref = "/posts/",
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);

  // Warm shaders while idle so the first Resume press doesn't drop the wave.
  useEffect(() => {
    const host = wrap.current?.querySelector("[data-glass-host]");
    if (!host) return;
    return warmSweep(host, "top");
  }, []);

  return (
    <div ref={wrap} className="mt-6 flex flex-wrap items-center gap-3">
      <GlassActionButton
        size="md"
        material="tinted"
        className="bg-accent text-background"
        pendingLabel="Opening"
        successLabel="Resume"
        onAction={() => undefined}
        sweep={{
          // Full-page color wave (Sweep docs): gathers at the top, then crosses.
          from: "top",
          colors: RESUME_SWEEP,
          change: () => softSwapInsideSweep(resumeHref),
        }}
      >
        Resume
      </GlassActionButton>
      <GlassButton material="clear" size="md" asChild>
        <a href={postsHref}>All Posts</a>
      </GlassButton>
    </div>
  );
}
