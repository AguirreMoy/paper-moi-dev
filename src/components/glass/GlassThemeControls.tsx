import { useEffect, useState, type ReactNode } from "react";
import { GlassButton, GlassTabs } from "@/components/glass/liquidGlass";
import { useGlassNavRemount } from "@/components/glass/useGlassNavRemount";
import {
  SKINS,
  type ColorMode,
  type SkinId,
  isSkinId,
} from "@/themes/registry";

function readSkin(): SkinId {
  const fromDom = document.documentElement.getAttribute("data-skin");
  if (isSkinId(fromDom)) return fromDom;
  return (window.theme?.getSkin?.() as SkinId | undefined) ?? "paper";
}

function readColor(): ColorMode {
  const fromDom = document.documentElement.getAttribute("data-theme");
  if (fromDom === "light" || fromDom === "dark") return fromDom;
  return (window.theme?.getTheme?.() as ColorMode | undefined) ?? "light";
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

/**
 * Liquid Glass interactive chrome: skin tabs (travelling lens) + icon mode toggle.
 * Only mounted under the liquid-glass skin.
 */
export default function GlassThemeControls() {
  const [skin, setSkin] = useState<SkinId>(() =>
    typeof document === "undefined" ? "liquid-glass" : readSkin()
  );
  const [color, setColor] = useState<ColorMode>(() =>
    typeof document === "undefined" ? "light" : readColor()
  );

  useEffect(() => {
    const sync = () => {
      setSkin(readSkin());
      setColor(readColor());
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-skin", "data-theme"],
    });
    return () => observer.disconnect();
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
  const remount = useGlassNavRemount();

  return (
    <div
      key={remount}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <GlassTabs
        aria-label="Theme skin"
        size="sm"
        value={skin}
        onValueChange={value => applySkin(value as SkinId)}
        options={SKINS.map(s => ({
          value: s.id,
          label: s.label,
        }))}
        highlightClassName="bg-white dark:bg-neutral-700"
      />
      <GlassButton
        material="tinted"
        size="sm"
        className="bg-accent px-3 text-background"
        aria-label={modeLabel}
        title={modeLabel}
        icon={modeIcon}
        onClick={toggleColor}
      />
    </div>
  );
}
