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

type FixedPosition = {
  top: number;
  left: number;
  width?: number;
  maxHeight?: number;
};

type MenuProps = {
  open: boolean;
  onClose: () => void;
  /** Element the popover is anchored to. Clicks inside it do not count as "outside". */
  anchorRef: React.RefObject<HTMLElement | null>;
  /** Fixed-position anchor when it differs from the outside-click anchor (composer menu). */
  positionRef?: React.RefObject<HTMLElement | null>;
  /** Fixed-position width should match the position anchor (attach menu). */
  matchWidth?: boolean;
  /** Accessible name for the popover. */
  label?: string;
  placement?: "below" | "above";
  align?: "left" | "right";
  /**
   * Position against the viewport instead of the nearest positioned ancestor.
   * Used by menus inside scroll containers (sidebar chat list), the topbar and
   * the composer so they are never clipped and stay inside the viewport.
   */
  fixed?: boolean;
  /** Entrance animation; defaults to on for positioned (non-fixed) menus. */
  animate?: boolean;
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
  positionRef,
  matchWidth = false,
  label,
  placement = "below",
  align = "left",
  fixed = false,
  animate,
  className,
  children,
}: MenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const skipRestoreRef = useRef(false);
  const [fixedPosition, setFixedPosition] = useState<FixedPosition | null>(
    null,
  );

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
    const anchor = (positionRef ?? anchorRef).current;
    if (!menu || !anchor) return;

    const place = () => {
      const vv = window.visualViewport;
      const viewLeft = vv?.offsetLeft ?? 0;
      const viewTop = vv?.offsetTop ?? 0;
      const viewWidth = vv?.width ?? window.innerWidth;
      const viewHeight = vv?.height ?? window.innerHeight;
      const anchorRect = anchor.getBoundingClientRect();
      const gap = 4;
      const margin = 8;

      // Apply candidate width / clear any previous max-height before measuring.
      // offsetWidth/offsetHeight ignore the entrance transform so clamping uses
      // the final box size instead of the scaled animation frame.
      menu.style.maxHeight = "";
      const matchedWidth = matchWidth
        ? Math.min(anchorRect.width, viewWidth - margin * 2)
        : undefined;
      menu.style.width =
        matchedWidth !== undefined ? `${matchedWidth}px` : "";

      const menuWidth = matchedWidth ?? menu.offsetWidth;
      let menuHeight = menu.offsetHeight;
      const availableHeight = Math.max(0, viewHeight - margin * 2);
      let maxHeight: number | undefined;
      if (menuHeight > availableHeight) {
        menu.style.maxHeight = `${availableHeight}px`;
        menuHeight = Math.min(menu.offsetHeight, availableHeight);
        maxHeight = availableHeight;
      }

      const below = anchorRect.bottom + gap;
      const above = anchorRect.top - menuHeight - gap;
      let top = placement === "below" ? below : above;

      if (placement === "below") {
        if (
          top + menuHeight > viewTop + viewHeight - margin &&
          above >= viewTop + margin
        ) {
          top = above;
        }
      } else if (
        top < viewTop + margin &&
        below + menuHeight <= viewTop + viewHeight - margin
      ) {
        top = below;
      }

      top = Math.max(
        viewTop + margin,
        Math.min(top, viewTop + viewHeight - menuHeight - margin),
      );

      let left =
        align === "right" ? anchorRect.right - menuWidth : anchorRect.left;
      left = Math.max(
        viewLeft + margin,
        Math.min(left, viewLeft + viewWidth - menuWidth - margin),
      );

      setFixedPosition({ top, left, width: matchedWidth, maxHeight });
    };

    place();
    window.addEventListener("resize", place);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(place);
      observer.observe(anchor);
    }

    return () => {
      window.removeEventListener("resize", place);
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
      observer?.disconnect();
    };
  }, [open, fixed, placement, align, anchorRef, positionRef, matchWidth]);

  const positioned = fixedPosition !== null;

  useEffect(() => {
    if (!open) return;
    // Fixed menus are visibility:hidden until measured; wait one commit so
    // focus() lands on a visible menu item.
    if (fixed && !positioned) return;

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
  }, [open, anchorRef, fixed, positioned]);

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
        width:
          fixedPosition?.width !== undefined
            ? `${fixedPosition.width}px`
            : undefined,
        maxHeight:
          fixedPosition?.maxHeight !== undefined
            ? `${fixedPosition.maxHeight}px`
            : undefined,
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
        fixed ? "fixed overflow-y-auto" : "absolute",
        !fixed &&
          (placement === "below" ? "top-full mt-1" : "bottom-full mb-1"),
        !fixed && (align === "left" ? "left-0" : "right-0"),
        (animate ?? !fixed) &&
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
