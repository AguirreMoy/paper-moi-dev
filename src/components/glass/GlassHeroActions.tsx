import { GlassActionButton, GlassButton } from "@/components/glass/liquidGlass";

type Props = {
  resumeHref?: string;
  postsHref?: string;
};

/**
 * Hero CTAs with Liquid Glass WebGL controls.
 *
 * All Posts uses the action-button melt (droplet merge) then a full navigation.
 * The kit's page-sweep needs an in-document View Transition update; Astro soft
 * swaps fight the glass engine, so we intentionally skip sweep and navigate
 * after the melt has time to finish.
 */
export default function GlassHeroActions({
  resumeHref = "/resume/",
  postsHref = "/posts/",
}: Props) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <GlassButton
        material="tinted"
        size="md"
        className="bg-accent text-background"
        asChild
      >
        <a href={resumeHref} data-astro-reload>
          Resume
        </a>
      </GlassButton>
      <GlassActionButton
        size="md"
        material="clear"
        pendingLabel="Opening"
        successLabel="Posts"
        onAction={async () => {
          // Let the droplet melt + pending state play out before unloading.
          await new Promise(resolve => setTimeout(resolve, 850));
          window.location.assign(postsHref);
          // Stay pending until unload so we don't flash a half-success state.
          await new Promise(() => {
            /* page unloads */
          });
        }}
      >
        All Posts
      </GlassActionButton>
    </div>
  );
}
