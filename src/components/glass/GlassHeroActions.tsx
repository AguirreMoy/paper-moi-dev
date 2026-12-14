import { GlassActionButton, GlassButton } from "@/components/glass/liquidGlass";

type Props = {
  resumeHref?: string;
  postsHref?: string;
};

/** Hero CTAs rendered with Liquid Glass WebGL controls. */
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
        <a href={resumeHref}>Resume</a>
      </GlassButton>
      <GlassActionButton
        size="md"
        material="clear"
        pendingLabel="Opening"
        successLabel="Posts"
        onAction={() => undefined}
        sweep={{
          change: () => {
            window.location.assign(postsHref);
          },
        }}
      >
        All Posts
      </GlassActionButton>
    </div>
  );
}
