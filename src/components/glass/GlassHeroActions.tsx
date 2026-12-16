import { GlassButton } from "@/components/glass/liquidGlass";

type Props = {
  resumeHref?: string;
  postsHref?: string;
};

/**
 * Hero CTAs — solid primary Resume + clear All Posts.
 * Uses plain GlassButtons (no split arrow droplet) for clearer UX.
 */
export default function GlassHeroActions({
  resumeHref = "/resume/",
  postsHref = "/posts/",
}: Props) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <GlassButton
        material="tinted"
        size="md"
        className="bg-accent text-background"
        asChild
      >
        <a href={resumeHref}>Resume</a>
      </GlassButton>
      <GlassButton material="clear" size="md" asChild>
        <a href={postsHref}>All Posts</a>
      </GlassButton>
    </div>
  );
}
