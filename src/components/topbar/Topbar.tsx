"use client";

type TopbarProps = {
  /** Left slot: model picker on empty state, chat title button in a thread. */
  left?: React.ReactNode;
  /** Right slot: context actions (share, etc.). */
  right?: React.ReactNode;
};

/** Transparent topbar, content scrolls beneath it (design/screens/01-chat-shell.md §6). */
export function Topbar({ left, right }: TopbarProps) {
  return (
    <header className="relative z-20 flex h-[var(--topbar-h)] shrink-0 items-center justify-between gap-4 px-4">
      <div className="flex min-w-0 items-center">{left}</div>
      {right ? (
        <div className="flex shrink-0 items-center gap-2">{right}</div>
      ) : null}
    </header>
  );
}
