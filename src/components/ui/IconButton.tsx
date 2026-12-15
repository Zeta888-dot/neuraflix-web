"use client";

import type { Icon } from "@/components/icons";
import { cn } from "@/lib/cn";

type IconButtonProps = {
  icon: Icon;
  /** Accessible name; also used by the surrounding tooltip. */
  label: string;
  size?: 32 | 36 | 40;
  active?: boolean;
  onClick?: () => void;
  className?: string;
};

const BOX: Record<32 | 36 | 40, string> = {
  32: "h-8 w-8",
  36: "h-9 w-9",
  40: "h-10 w-10",
};

const GLYPH: Record<32 | 36 | 40, number> = {
  32: 18,
  36: 20,
  40: 22,
};

const RADIUS: Record<32 | 36 | 40, string> = {
  32: "rounded-[8px]",
  36: "rounded-[8px]",
  40: "rounded-[10px]",
};

export function IconButton({
  icon: Glyph,
  label,
  size = 36,
  active = false,
  onClick,
  className,
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10",
        BOX[size],
        RADIUS[size],
        active && "bg-white/10",
        className,
      )}
    >
      <Glyph size={GLYPH[size]} weight="regular" />
    </button>
  );
}
