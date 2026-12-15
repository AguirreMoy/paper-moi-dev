/**
 * Typed facade over the verbatim Liquid Glass kit.
 * The kit is copied as-is (shader/spring constants) and excluded from
 * project typechecking; this file restores usable component types for islands.
 */
import type { ComponentType, ReactNode } from "react";
import {
  GlassActionButton as GlassActionButtonRaw,
  GlassBadge as GlassBadgeRaw,
  GlassButton as GlassButtonRaw,
  GlassButtonGroup as GlassButtonGroupRaw,
  GlassButtonGroupItem as GlassButtonGroupItemRaw,
  GlassButtonGroupSeparator as GlassButtonGroupSeparatorRaw,
  GlassCard as GlassCardRaw,
  GlassTabs as GlassTabsRaw,
} from "@/components/liquid-glass";

type AnyProps = Record<string, unknown> & {
  children?: ReactNode;
  className?: string;
  asChild?: boolean;
};

export const GlassButton = GlassButtonRaw as unknown as ComponentType<AnyProps>;
export const GlassActionButton =
  GlassActionButtonRaw as unknown as ComponentType<
    AnyProps & {
      onAction?: () => unknown;
      pendingLabel?: ReactNode;
      successLabel?: ReactNode;
      sweep?:
        | boolean
        | {
            change?: () => unknown;
            from?: "top" | "bottom" | "left" | "right" | "center";
            colors?: readonly string[] | null;
          };
    }
  >;
export const GlassTabs = GlassTabsRaw as unknown as ComponentType<
  AnyProps & {
    options: ReadonlyArray<{ value: string; label: ReactNode }>;
    value: string | null;
    onValueChange: (value: string) => void;
    "aria-label": string;
    size?: "sm" | "md" | "lg";
    highlightClassName?: string;
  }
>;
export const GlassBadge = GlassBadgeRaw as unknown as ComponentType<AnyProps>;
export const GlassCard = GlassCardRaw as unknown as ComponentType<AnyProps>;
export const GlassButtonGroup =
  GlassButtonGroupRaw as unknown as ComponentType<AnyProps>;
export const GlassButtonGroupItem =
  GlassButtonGroupItemRaw as unknown as ComponentType<AnyProps>;
export const GlassButtonGroupSeparator =
  GlassButtonGroupSeparatorRaw as unknown as ComponentType<AnyProps>;
