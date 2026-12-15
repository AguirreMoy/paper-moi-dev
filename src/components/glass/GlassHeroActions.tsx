import { navigate } from "astro:transitions/client";
import { GlassActionButton, GlassButton } from "@/components/glass/liquidGlass";
import { useGlassNavRemount } from "@/components/glass/useGlassNavRemount";

type Props = {
  resumeHref?: string;
  postsHref?: string;
};

/**
 * Run Astro's soft swap *inside* an already-open View Transition (the kit's
 * sweep). Astro's navigate() always calls document.startViewTransition; nesting
 * that aborts the zoom/ring. Temporarily stub it so updateDOM still runs.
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

/**
 * Hero CTAs with Liquid Glass WebGL controls.
 * All Posts: droplet melt + center ring page-sweep via Astro soft swap.
 */
export default function GlassHeroActions({
  resumeHref = "/resume/",
  postsHref = "/posts/",
}: Props) {
  const remount = useGlassNavRemount();
  return (
    <div key={remount} className="mt-6 flex flex-wrap items-center gap-3">
      <GlassButton
        material="tinted"
        size="md"
        className="bg-accent text-background"
        asChild
      >
        <a href={resumeHref}>Resume</a>
      </GlassButton>
      <GlassActionButton
        size="md"
        material="clear"
        pendingLabel="Opening"
        successLabel="Posts"
        onAction={() => undefined}
        sweep={{
          // Ring that opens from the button — the big “pop / zoom” page turn
          from: "center",
          change: () => softSwapInsideSweep(postsHref),
        }}
      >
        All Posts
      </GlassActionButton>
    </div>
  );
}
