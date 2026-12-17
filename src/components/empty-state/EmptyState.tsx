"use client";

type EmptyStateProps = {
  /** The docked/centered composer. */
  composer: React.ReactNode;
};

/** design/screens/01-chat-shell.md §8; mobile keeps the composer docked low. */
export function EmptyState({ composer }: EmptyStateProps) {
  return (
    <div
      className="empty-state flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-24 outline-none"
      style={{
        paddingLeft: "max(1rem, env(safe-area-inset-left, 0px))",
        paddingRight: "max(1rem, env(safe-area-inset-right, 0px))",
      }}
    >
      <h1 className="empty-state-title mb-8 max-w-[var(--thread-max)] text-center text-[28px] leading-9 font-semibold text-balance">
        What are you working on today?
      </h1>
      <div className="w-full max-w-[var(--thread-max)]">{composer}</div>
    </div>
  );
}
