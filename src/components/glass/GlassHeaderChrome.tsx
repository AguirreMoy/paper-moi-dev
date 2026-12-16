import { DeferredGlass } from "@/components/glass/deferGlass";

type NavItem = {
  href: string;
  label: string;
};

type Props = {
  items: NavItem[];
  moreItems?: NavItem[];
  searchHref?: string;
  archivesHref?: string | null;
};

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
      <path d="M21 21l-6 -6" />
    </svg>
  );
}

/** Usable header before the WebGL chrome loads. Links work immediately. */
function GlassHeaderFallback({
  items,
  moreItems = [],
  searchHref = "/search",
  archivesHref = "/archives",
}: Props) {
  return (
    <div className="glass-header-chrome flex items-center gap-2 sm:gap-3">
      <nav
        aria-label="Primary"
        className="glass-primary-nav flex items-center gap-1 sm:gap-2"
      >
        {items.map(item => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-full px-2.5 py-1.5 text-sm font-medium opacity-80 sm:px-3"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="glass-header-controls flex shrink-0 items-center gap-1">
        <a
          href={searchHref}
          aria-label="Search"
          title="Search"
          className="glass-toolbar-focus inline-flex size-8 items-center justify-center rounded-full border border-border"
        >
          <SearchIcon />
        </a>
        <button
          type="button"
          aria-label="Toggle color mode"
          className="glass-toolbar-focus inline-flex size-8 items-center justify-center rounded-full border border-border"
          onClick={() => {
            const next =
              document.documentElement.dataset.theme === "dark"
                ? "light"
                : "dark";
            window.theme?.setTheme(next);
            window.theme?.setPreference();
          }}
        >
          <span aria-hidden="true">☾</span>
        </button>
        <details className="relative" data-glass-defer-keep="">
          <summary
            aria-label="More"
            className="glass-toolbar-focus flex size-8 cursor-pointer list-none items-center justify-center rounded-full border border-border text-lg leading-none"
          >
            <span aria-hidden="true">…</span>
          </summary>
          <div className="absolute end-0 z-[80] mt-2 min-w-44 rounded-2xl border border-border bg-background p-2 shadow-lg">
            {moreItems.map(item => (
              <a
                key={item.href}
                href={item.href}
                className="block rounded-lg px-3 py-2 text-sm no-underline hover:text-accent"
              >
                {item.label}
              </a>
            ))}
            {archivesHref ? (
              <a
                href={archivesHref}
                className="block rounded-lg px-3 py-2 text-sm no-underline hover:text-accent"
              >
                Archives
              </a>
            ) : null}
          </div>
        </details>
      </div>
    </div>
  );
}

export default function GlassHeaderChrome(props: Props) {
  return (
    <DeferredGlass
      when="settled"
      load={() => import("@/components/glass/GlassHeaderLive")}
      props={props}
      fallback={<GlassHeaderFallback {...props} />}
    />
  );
}
