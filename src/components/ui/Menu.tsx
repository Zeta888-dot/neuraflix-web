"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/cn";

const ITEM_SELECTOR = '[role="menuitem"]';
const AUTOFOCUS_SELECTOR = '[role="menuitem"][data-autofocus="true"]';
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type MenuProps = {
  open: boolean;
  onClose: () => void;
  /** Element the popover is anchored to. Clicks inside it do not count as "outside". */
  anchorRef: React.RefObject<HTMLElement | null>;
  /** Accessible name for the popover. */
  label?: string;
  placement?: "below" | "above";
  align?: "left" | "right";
  /**
   * Position against the viewport instead of the nearest positioned ancestor.
   * Used by menus inside scroll containers (sidebar chat list) so they are not
   * clipped by the container's overflow.
   */
  fixed?: boolean;
  className?: string;
  children: React.ReactNode;
};

/**
 * Shared popover used by the model picker, chat actions menu and attach menu.
 * Mechanics (design/screens/01-chat-shell.md §7): Esc / outside-click closes,
 * arrow-key roving focus, focus trapped while open, focus restored on Esc.
 */
export function Menu({
  open,
  onClose,
  anchorRef,
  label,
  placement = "below",
  align = "left",
  fixed = false,
  className,
  children,
}: MenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const skipRestoreRef = useRef(false);
  const [fixedPosition, setFixedPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Fixed-strategy positioning, measured before paint to avoid a flash.
  useIsomorphicLayoutEffect(() => {
    if (!open || !fixed) {
      setFixedPosition(null);
      return;
    }

    const menu = menuRef.current;
    const anchor = anchorRef.current;
    if (!menu || !anchor) return;

    const place = () => {
      const anchorRect = anchor.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const gap = 4;
      const margin = 8;

      const below = anchorRect.bottom + gap;
      const above = anchorRect.top - menuRect.height - gap;
      let top = placement === "below" ? below : above;

      if (top + menuRect.height > window.innerHeight - margin && above >= margin) {
        top = above;
      }
      top = Math.max(
        margin,
        Math.min(top, window.innerHeight - menuRect.height - margin),
      );

      let left =
        align === "right" ? anchorRect.right - menuRect.width : anchorRect.left;
      left = Math.max(
        margin,
        Math.min(left, window.innerWidth - menuRect.width - margin),
      );

      setFixedPosition({ top, left });
    };

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, fixed, placement, align, anchorRef]);

  useEffect(() => {
    if (!open) return;

    const menu = menuRef.current;
    const anchor = anchorRef.current;

    const items = () =>
      Array.from(menu?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

    const initial =
      menu?.querySelector<HTMLElement>(AUTOFOCUS_SELECTOR) ?? items()[0];
    initial?.focus({ preventScroll: true });

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (menu?.contains(target)) return;
      if (anchor?.contains(target)) return;
      skipRestoreRef.current = true;
      onCloseRef.current();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);

      // Selecting a row unmounts it while it still has focus; hand focus back
      // to the trigger instead of dropping it on <body>.
      const active = document.activeElement;
      const focusWasInside =
        active === document.body || !!menu?.contains(active);
      if (!skipRestoreRef.current && focusWasInside) {
        anchor?.focus({ preventScroll: true });
      }
      skipRestoreRef.current = false;
    };
  }, [open, anchorRef]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [],
    );
    if (list.length === 0) return;

    const index = list.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        list[(index + 1) % list.length]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        list[(index - 1 + list.length) % list.length]?.focus();
        break;
      }
      case "Home": {
        event.preventDefault();
        list[0]?.focus();
        break;
      }
      case "End": {
        event.preventDefault();
        list[list.length - 1]?.focus();
        break;
      }
      case "Tab": {
        // Focus trap: cycle inside the menu instead of leaving it.
        event.preventDefault();
        const nextIndex = event.shiftKey
          ? (index - 1 + list.length) % list.length
          : (index + 1) % list.length;
        list[nextIndex]?.focus();
        break;
      }
      case "Escape": {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        anchorRef.current?.focus({ preventScroll: true });
        break;
      }
      default:
        break;
    }
  };

  if (!open) return null;

  const style: CSSProperties | undefined = fixed
    ? {
        top: fixedPosition?.top ?? 0,
        left: fixedPosition?.left ?? 0,
        visibility: fixedPosition ? "visible" : "hidden",
      }
    : undefined;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={label}
      onKeyDown={handleKeyDown}
      style={style}
      className={cn(
        "z-40 border border-border bg-surface-2 shadow-lg outline-none",
        fixed
          ? "fixed"
          : cn(
              "absolute",
              placement === "below" ? "top-full mt-1" : "bottom-full mb-1",
              align === "left" ? "left-0" : "right-0",
            ),
        !fixed &&
          (placement === "below"
            ? align === "left"
              ? "menu-in"
              : "menu-in-right"
            : "menu-rise"),
        className,
      )}
    >
      {children}
    </div>
  );
}
