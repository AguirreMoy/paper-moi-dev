import { useEffect, useState, type ReactNode } from "react";
import { navigate } from "astro:transitions/client";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import {
  SKINS,
  type ColorMode,
  type SkinId,
  isSkinId,
} from "@/themes/registry";

type NavItem = {
  href: string;
  label: string;
};

type Props = {
  /** Primary links shown inline (e.g. Posts, Resume). */
  items: NavItem[];
  /** Secondary links kept in the More menu (e.g. Tags). */
  moreItems?: NavItem[];
  searchHref?: string;
  archivesHref?: string | null;
};

function readSkin(): SkinId {
  const fromDom = document.documentElement.getAttribute("data-skin");
  if (isSkinId(fromDom)) return fromDom;
  return (window.theme?.getSkin?.() as SkinId | undefined) ?? "liquid-glass";
}

function readColor(): ColorMode {
  const fromDom = document.documentElement.getAttribute("data-theme");
  if (fromDom === "light" || fromDom === "dark") return fromDom;
  return (window.theme?.getTheme?.() as ColorMode | undefined) ?? "light";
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

function MoonIcon() {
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
      <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
    </svg>
  );
}

function SunIcon() {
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
      <path d="M14.828 14.828a4 4 0 1 0 -5.656 -5.656a4 4 0 0 0 5.656 5.656z" />
      <path d="M6.343 17.657l-1.414 1.414" />
      <path d="M6.343 6.343l-1.414 -1.414" />
      <path d="M17.657 6.343l1.414 -1.414" />
      <path d="M17.657 17.657l1.414 1.414" />
      <path d="M4 12h-2" />
      <path d="M12 4v-2" />
      <path d="M20 12h2" />
      <path d="M12 20v2" />
    </svg>
  );
}

function EllipsisIcon() {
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
      <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Liquid Glass header chrome: primary nav links + control group
 * (Search · mode · More). Tags / Archives / skin live in More.
 */
export default function GlassHeaderChrome({
  items,
  moreItems = [],
  searchHref = "/search",
  archivesHref = "/archives",
}: Props) {
  const [skin, setSkin] = useState<SkinId>(() =>
    typeof document === "undefined" ? "liquid-glass" : readSkin()
  );
  const [color, setColor] = useState<ColorMode>(() =>
    typeof document === "undefined" ? "light" : readColor()
  );
  const [path, setPath] = useState(() =>
    typeof window === "undefined" ? "/" : window.location.pathname
  );

  useEffect(() => {
    const sync = () => {
      setSkin(readSkin());
      setColor(readColor());
      setPath(window.location.pathname);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-skin", "data-theme"],
    });
    document.addEventListener("astro:page-load", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("astro:page-load", sync);
    };
  }, []);

  const applySkin = (next: SkinId) => {
    setSkin(next);
    window.theme?.setSkin(next);
    window.theme?.setSkinPreference?.();
  };

  const toggleColor = () => {
    const next: ColorMode = color === "light" ? "dark" : "light";
    setColor(next);
    window.theme?.setTheme(next);
    window.theme?.setPreference?.();
  };

  const modeIcon: ReactNode = color === "light" ? <MoonIcon /> : <SunIcon />;
  const modeLabel =
    color === "light" ? "Switch to dark mode" : "Switch to light mode";

  const go = (href: string) => {
    void navigate(href);
  };

  const isActive = (href: string) => {
    const normalized =
      path.endsWith("/") && path !== "/" ? path.slice(0, -1) : path;
    const target =
      href.endsWith("/") && href !== "/" ? href.slice(0, -1) : href;
    return normalized === target || normalized.startsWith(`${target}/`);
  };

  // Primary links stay in the header (including a compact second row on
  // narrow screens). More is only secondary destinations + theme.
  const menuNavItems = moreItems;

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
            className={
              isActive(item.href)
                ? "rounded-full px-2.5 py-1.5 text-sm font-semibold text-accent sm:px-3"
                : "rounded-full px-2.5 py-1.5 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 sm:px-3"
            }
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="glass-header-controls shrink-0">
        <GlassMenu>
          <GlassButtonGroup aria-label="Site" size="sm" material="clear">
            <GlassButtonGroupItem asChild className="px-0">
              <a href={searchHref} aria-label="Search" title="Search">
                <SearchIcon />
              </a>
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              className="glass-toolbar-focus px-0"
              aria-label={modeLabel}
              title={modeLabel}
              tabIndex={0}
              onClick={toggleColor}
            >
              {modeIcon}
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassMenuTrigger asChild>
              <GlassButtonGroupItem
                aria-label="More"
                className="glass-toolbar-focus px-0"
                tabIndex={0}
              >
                <EllipsisIcon />
              </GlassButtonGroupItem>
            </GlassMenuTrigger>
          </GlassButtonGroup>

          <GlassMenuContent
            align="end"
            side="bottom"
            sideOffset={14}
            collisionPadding={24}
            className="glass-more-menu z-[80] !p-2"
          >
            {menuNavItems.map(item => (
              <GlassMenuItem
                key={item.href}
                onSelect={() => {
                  go(item.href);
                }}
              >
                {item.label}
              </GlassMenuItem>
            ))}
            {archivesHref ? (
              <GlassMenuItem
                onSelect={() => {
                  go(archivesHref);
                }}
              >
                Archives
              </GlassMenuItem>
            ) : null}

            {(menuNavItems.length > 0 || archivesHref) && (
              <GlassMenuSeparator />
            )}

            <GlassMenuGroup>
              <GlassMenuLabel>Theme</GlassMenuLabel>
              <GlassMenuRadioGroup
                value={skin}
                onValueChange={value => {
                  if (isSkinId(value)) applySkin(value);
                }}
              >
                {SKINS.map(s => (
                  <GlassMenuRadioItem key={s.id} value={s.id}>
                    {s.label}
                  </GlassMenuRadioItem>
                ))}
              </GlassMenuRadioGroup>
            </GlassMenuGroup>
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </div>
  );
}
