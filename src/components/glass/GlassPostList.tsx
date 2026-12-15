import { GlassCard } from "@/components/glass/liquidGlass";
import { useGlassNavRemount } from "@/components/glass/useGlassNavRemount";

export type GlassPostItem = {
  href: string;
  title: string;
  description: string;
  dateLabel: string;
};

type Props = {
  posts: GlassPostItem[];
};

/** Post listings as Liquid Glass cards (WebGL rim bend). Soft Astro nav. */
export default function GlassPostList({ posts }: Props) {
  const remount = useGlassNavRemount();
  return (
    <ul key={remount} className="mt-4 flex list-none flex-col gap-4 p-0">
      {posts.map(post => (
        <li key={post.href} className="list-none">
          <GlassCard className="rounded-[28px] p-5">
            <a
              href={post.href}
              className="block text-lg font-medium text-accent decoration-dashed underline-offset-4 hover:underline"
            >
              {post.title}
            </a>
            <p className="m-0 mt-1 text-sm opacity-70">{post.dateLabel}</p>
            <p className="mt-2 mb-0 text-sm leading-relaxed">
              {post.description}
            </p>
          </GlassCard>
        </li>
      ))}
    </ul>
  );
}
