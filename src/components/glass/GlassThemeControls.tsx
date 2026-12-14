import { useEffect, useState } from "react";
import { GlassButton, GlassTabs } from "@/components/glass/liquidGlass";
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

/**
 * Liquid Glass interactive chrome: skin tabs (travelling lens) + tinted mode button.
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

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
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
        className="bg-accent text-background"
        aria-label={`Switch to ${color === "light" ? "dark" : "light"} mode`}
        onClick={toggleColor}
      >
        {color === "light" ? "Dark" : "Light"}
      </GlassButton>
    </div>
  );
}
