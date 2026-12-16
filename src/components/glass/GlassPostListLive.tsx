import { GlassCard } from "@/components/glass/liquidGlass";

export type GlassPostItem = {
  href: string;
  title: string;
  description: string;
  dateLabel: string;
};

type Props = {
  posts: GlassPostItem[];
};

/**
 * Post listings as kit GlassCards — frosted clear glass, rim bend, soft shadow.
 * Matches https://liquidglass.onemorethink.dev/docs/card layout (title + meta).
 */
export default function GlassPostListLive({ posts }: Props) {
  return (
    <ul className="mt-4 flex list-none flex-col gap-5 p-0">
      {posts.map(post => (
        <li key={post.href} className="list-none">
          <a
            href={post.href}
            className="group block rounded-[28px] no-underline outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-dashed"
          >
            <GlassCard className="rounded-[28px] p-5 sm:p-6">
              <p className="m-0 text-lg font-semibold text-foreground transition-colors group-hover:text-accent sm:text-xl">
                {post.title}
              </p>
              <p className="glass-meta m-0 mt-1.5 text-sm">{post.dateLabel}</p>
              <p className="glass-excerpt mt-3 mb-0 text-sm leading-relaxed">
                {post.description}
              </p>
            </GlassCard>
          </a>
        </li>
      ))}
    </ul>
  );
}
