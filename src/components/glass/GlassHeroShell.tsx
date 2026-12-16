import { DeferredGlass } from "@/components/glass/deferGlass";

type Props = {
  resumeHref?: string;
  workHref?: string;
};

function HeroFallback({ resumeHref = "/resume/", workHref = "/work/" }: Props) {
  return (
    <div className="glass-hero-actions mt-5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
      <a
        href={resumeHref}
        className="focus-outline inline-flex h-10 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background no-underline"
      >
        Resume
      </a>
      <a
        href={workHref}
        className="focus-outline inline-flex h-10 items-center justify-center rounded-full border border-border px-5 text-sm font-semibold no-underline"
      >
        Work
      </a>
    </div>
  );
}

export default function GlassHeroShell(props: Props) {
  return (
    <DeferredGlass
      when="settled"
      load={() => import("@/components/glass/GlassHeroActions")}
      props={props}
      fallback={<HeroFallback {...props} />}
    />
  );
}
