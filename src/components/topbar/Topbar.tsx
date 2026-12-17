"use client";

import { List } from "@/components/icons";

type TopbarProps = {
  /** Left slot: model picker on empty state, chat title button in a thread. */
  left?: React.ReactNode;
  /** Right slot: context actions (share, etc.). */
  right?: React.ReactNode;
  /** Mobile only: opens the sidebar overlay drawer. */
  onOpenNav?: () => void;
  navOpen?: boolean;
  menuButtonRef?: React.RefObject<HTMLButtonElement | null>;
};

/** Transparent topbar, content scrolls beneath it (design/screens/01-chat-shell.md §6). */
export function Topbar({
  left,
  right,
  onOpenNav,
  navOpen = false,
  menuButtonRef,
}: TopbarProps) {
  return (
    <header
      className="relative z-20 flex h-[var(--topbar-h)] shrink-0 items-center justify-between gap-4 px-4 max-md:gap-1"
      style={{
        height: "calc(var(--topbar-h) + env(safe-area-inset-top, 0px))",
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "max(1rem, env(safe-area-inset-left, 0px))",
        paddingRight: "max(1rem, env(safe-area-inset-right, 0px))",
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1">
        {onOpenNav ? (
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Open sidebar"
            aria-controls="mobile-sidebar"
            aria-expanded={navOpen}
            onClick={onOpenNav}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10 md:hidden"
          >
            <List size={22} />
          </button>
        ) : null}
        <div className="flex min-w-0 flex-1 items-center">{left}</div>
      </div>
      {right ? (
        <div className="flex shrink-0 items-center gap-2">{right}</div>
      ) : null}
    </header>
  );
}
