import { DeferredGlass } from "@/components/glass/deferGlass";

export type GlassPostItem = {
  href: string;
  title: string;
  description: string;
  dateLabel: string;
};

type Props = {
  posts: GlassPostItem[];
};

function PostListFallback({ posts }: Props) {
  return (
    <ul className="mt-4 flex list-none flex-col gap-5 p-0">
      {posts.map(post => (
        <li key={post.href} className="list-none">
          <a
            href={post.href}
            className="glass-panel glass-card group block rounded-[28px] p-5 no-underline sm:p-6"
          >
            <p className="m-0 text-lg font-semibold text-foreground group-hover:text-accent sm:text-xl">
              {post.title}
            </p>
            <p className="glass-meta m-0 mt-1.5 text-sm">{post.dateLabel}</p>
            <p className="glass-excerpt mt-3 mb-0 text-sm leading-relaxed">
              {post.description}
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function GlassPostList(props: Props) {
  return (
    <DeferredGlass
      when="visible"
      load={() => import("@/components/glass/GlassPostListLive")}
      props={props}
      fallback={<PostListFallback {...props} />}
    />
  );
}
