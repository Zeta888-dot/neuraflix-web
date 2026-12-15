"use client";

import { cn } from "@/lib/cn";

type MenuItemProps = {
  children: React.ReactNode;
  onSelect?: () => void;
  /** Focus this row when the menu opens. */
  autoFocusItem?: boolean;
  className?: string;
};

/**
 * A row inside {@link Menu}. Tab order is managed by the menu (roving tabindex),
 * so rows are only reachable programmatically.
 */
export function MenuItem({
  children,
  onSelect,
  autoFocusItem,
  className,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      data-autofocus={autoFocusItem ? "true" : undefined}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center rounded-[10px] text-left text-text transition-colors duration-100 hover:bg-white/5 focus:bg-white/5",
        className,
      )}
    >
      {children}
    </button>
  );
}
