import { GlassButton } from "@/components/glass/liquidGlass";
import { useGlassNavRemount } from "@/components/glass/useGlassNavRemount";

type NavItem = {
  href: string;
  label: string;
};

type Props = {
  items: NavItem[];
  searchHref?: string;
  archivesHref?: string | null;
};

function ArchiveIcon() {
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
      <path d="M3 4m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" />
      <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10" />
      <path d="M10 12l4 0" />
    </svg>
  );
}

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

/** Separate glass buttons; Archives/Search icon-only like Paper. Soft Astro nav. */
export default function GlassNavMenu({
  items,
  searchHref = "/search",
  archivesHref = "/archives",
}: Props) {
  const remount = useGlassNavRemount();
  return (
    <div
      key={remount}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      {items.map(item => (
        <GlassButton key={item.href} material="clear" size="sm" asChild>
          <a href={item.href}>{item.label}</a>
        </GlassButton>
      ))}
      {archivesHref && (
        <GlassButton
          material="clear"
          size="sm"
          className="px-3"
          icon={<ArchiveIcon />}
          asChild
        >
          <a href={archivesHref} aria-label="Archives" title="Archives">
            <span className="sr-only">Archives</span>
          </a>
        </GlassButton>
      )}
      <GlassButton
        material="clear"
        size="sm"
        className="px-3"
        icon={<SearchIcon />}
        asChild
      >
        <a href={searchHref} aria-label="Search" title="Search">
          <span className="sr-only">Search</span>
        </a>
      </GlassButton>
    </div>
  );
}
