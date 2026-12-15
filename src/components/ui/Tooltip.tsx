"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";

type TooltipProps = {
  label: string;
  /** Optional keyboard shortcut chip, e.g. "Ctrl+Shift+S". */
  kbd?: string;
  side?: "top" | "bottom" | "right";
  children: React.ReactNode;
};

/**
 * Tooltip chip from design/screens/01-chat-shell.md §5:
 * 300ms open delay, no arrow, never on touch (pointer-down hides instantly).
 */
export function Tooltip({ label, kbd, side = "top", children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const show = () => {
    clearTimer();
    timer.current = window.setTimeout(() => setVisible(true), 300);
  };

  const hide = () => {
    clearTimer();
    setVisible(false);
  };

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
      onPointerDown={hide}
    >
      {children}
      {visible ? (
        <span
          role="tooltip"
          className={cn(
            "tooltip-in pointer-events-none absolute z-50 flex w-max items-center rounded-[8px] border border-border bg-surface-2 px-2.5 py-1.5 text-[13px] leading-4 font-medium whitespace-nowrap text-text shadow-lg",
            side === "right"
              ? "top-1/2 left-full ml-2 -translate-y-1/2"
              : side === "bottom"
                ? "top-full left-1/2 mt-2 -translate-x-1/2"
                : "bottom-full left-1/2 mb-2 -translate-x-1/2",
          )}
        >
          {label}
          {kbd ? (
            <kbd className="ml-2 rounded-[6px] bg-white/10 px-1.5 py-0.5 text-[12px] leading-4 font-normal text-muted">
              {kbd}
            </kbd>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
