import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "@/components/glass/liquidGlass";

type NavItem = {
  href: string;
  label: string;
};

type Props = {
  items: NavItem[];
  searchHref?: string;
  archivesHref?: string | null;
};

/** Compact glass button group for primary nav destinations. */
export default function GlassNavMenu({
  items,
  searchHref = "/search",
  archivesHref = "/archives",
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <GlassButtonGroup size="sm">
        {items.map(item => (
          <GlassButtonGroupItem key={item.href} asChild>
            <a href={item.href}>{item.label}</a>
          </GlassButtonGroupItem>
        ))}
      </GlassButtonGroup>
      {archivesHref && (
        <GlassButton material="clear" size="sm" asChild>
          <a href={archivesHref} aria-label="Archives">
            Archives
          </a>
        </GlassButton>
      )}
      <GlassButton material="clear" size="sm" asChild>
        <a href={searchHref} aria-label="Search">
          Search
        </a>
      </GlassButton>
    </div>
  );
}
