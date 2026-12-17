"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

type TooltipProps = {
  label: string;
  /** Optional keyboard shortcut chip, e.g. "Ctrl+Shift+S". */
  kbd?: string;
  side?: "top" | "bottom" | "right";
  children: React.ReactNode;
};

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Tooltip chip from design/screens/01-chat-shell.md §5: 300ms open delay,
 * no arrow. Portaled + viewport-clamped so it is never clipped by a drawer or
 * pushed off screen. On touch, tapping the control briefly shows its label;
 * icon controls keep their aria-label for assistive tech.
 */
export function Tooltip({ label, kbd, side = "top", children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const timer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const clearHideTimer = () => {
    if (hideTimer.current !== null) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  };

  const show = () => {
    clearTimer();
    timer.current = window.setTimeout(() => setVisible(true), 300);
  };

  const hide = () => {
    clearTimer();
    clearHideTimer();
    setVisible(false);
  };

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    },
    [],
  );

  useIsomorphicLayoutEffect(() => {
    if (!visible) return;

    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const place = () => {
      const vv = window.visualViewport;
      const viewLeft = vv?.offsetLeft ?? 0;
      const viewTop = vv?.offsetTop ?? 0;
      const viewWidth = vv?.width ?? window.innerWidth;
      const viewHeight = vv?.height ?? window.innerHeight;
      const margin = 8;
      const rect = trigger.getBoundingClientRect();
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;

      let left: number;
      let top: number;

      if (side === "right") {
        left = rect.right + margin;
        top = rect.top + rect.height / 2 - height / 2;
      } else if (side === "bottom") {
        left = rect.left + rect.width / 2 - width / 2;
        top = rect.bottom + margin;
      } else {
        left = rect.left + rect.width / 2 - width / 2;
        top = rect.top - height - margin;
      }

      left = Math.max(
        viewLeft + margin,
        Math.min(left, viewLeft + viewWidth - width - margin),
      );
      top = Math.max(
        viewTop + margin,
        Math.min(top, viewTop + viewHeight - height - margin),
      );
      setPosition({ top, left });
    };

    place();
    window.addEventListener("resize", place);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);
    return () => {
      window.removeEventListener("resize", place);
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
    };
  }, [visible, side, label]);

  const style: CSSProperties | undefined = position
    ? { top: position.top, left: position.left }
    : { top: 0, left: 0, visibility: "hidden" };

  return (
    <span
      ref={triggerRef}
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={() => {
        // Keyboard focus opens after the delay; touch already opened on down.
        if (!visible) show();
      }}
      onBlurCapture={hide}
      onPointerDown={(event) => {
        if (event.pointerType === "touch" || event.pointerType === "pen") {
          clearTimer();
          clearHideTimer();
          setVisible(true);
          hideTimer.current = window.setTimeout(() => setVisible(false), 1800);
        } else {
          hide();
        }
      }}
    >
      {children}
      {visible && typeof document !== "undefined"
        ? createPortal(
            <span
              ref={tooltipRef}
              role="tooltip"
              style={style}
              className={cn(
                "tooltip-in pointer-events-none fixed z-50 flex w-max max-w-[calc(100vw-16px)] items-center rounded-[8px] border border-border bg-surface-2 px-2.5 py-1.5 text-[13px] leading-4 font-medium whitespace-nowrap text-text shadow-lg",
              )}
            >
              {label}
              {kbd ? (
                <kbd className="ml-2 rounded-[6px] bg-white/10 px-1.5 py-0.5 text-[12px] leading-4 font-normal text-muted">
                  {kbd}
                </kbd>
              ) : null}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
