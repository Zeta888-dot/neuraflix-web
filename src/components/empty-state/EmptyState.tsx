"use client";

type EmptyStateProps = {
  /** The docked/centered composer. */
  composer: React.ReactNode;
};

/** design/screens/01-chat-shell.md §8 */
export function EmptyState({ composer }: EmptyStateProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-24 outline-none">
      <h1 className="mb-8 max-w-[var(--thread-max)] text-center text-[28px] leading-9 font-semibold text-balance">
        What are you working on today?
      </h1>
      <div className="w-full max-w-[var(--thread-max)]">{composer}</div>
    </div>
  );
}
