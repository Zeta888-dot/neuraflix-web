"use client";

import type { Account } from "@/lib/mock-data";

type AccountRowProps = {
  account: Account;
  onOpenAccountMenu?: () => void;
};

export function AccountRow({ account, onOpenAccountMenu }: AccountRowProps) {
  return (
    <button
      type="button"
      onClick={onOpenAccountMenu}
      aria-label={`${account.name}, ${account.plan} plan`}
      className="flex w-full items-center gap-[10px] rounded-[10px] p-[10px] text-left transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11px] leading-none font-semibold text-text">
        {account.initials}
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <span
          dir="auto"
          className="block max-w-full truncate text-[15px] leading-5 font-semibold"
        >
          {account.name}
        </span>
        <span className="block max-w-full truncate text-[13px] leading-4 text-muted">
          {account.plan}
        </span>
      </span>
    </button>
  );
}
