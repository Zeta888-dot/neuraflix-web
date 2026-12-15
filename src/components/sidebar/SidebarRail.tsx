"use client";

import { NeuraFlixMark } from "@/components/brand/NeuraFlixMark";
import { ChatCircle, MagnifyingGlass, NotePencil } from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import type { Account } from "@/lib/mock-data";

type SidebarRailProps = {
  account: Account;
  onNewChat: () => void;
  onOpenSearch: () => void;
  onOpenChats: () => void;
};

/** Collapsed sidebar: 52px icon rail (design/screens/01-chat-shell.md §4). */
export function SidebarRail({
  account,
  onNewChat,
  onOpenSearch,
  onOpenChats,
}: SidebarRailProps) {
  return (
    <div className="flex h-full w-full flex-col items-center">
      <div className="mt-4">
        <NeuraFlixMark size={28} />
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <Tooltip label="New chat" side="right">
          <RailButton label="New chat" onClick={onNewChat}>
            <NotePencil size={22} weight="regular" />
          </RailButton>
        </Tooltip>
        <Tooltip label="Search chats" side="right">
          <RailButton label="Search chats" onClick={onOpenSearch}>
            <MagnifyingGlass size={22} weight="regular" />
          </RailButton>
        </Tooltip>
        <Tooltip label="Chats" side="right">
          <RailButton label="Chats" onClick={onOpenChats}>
            <ChatCircle size={22} weight="regular" />
          </RailButton>
        </Tooltip>
      </div>

      <div className="mt-auto mb-4">
        <Tooltip label={`${account.name} · ${account.plan}`} side="right">
          <button
            type="button"
            aria-label={`${account.name}, ${account.plan} plan`}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-2 text-[11px] font-semibold text-text transition-transform duration-100 hover:scale-105"
          >
            {account.initials}
          </button>
        </Tooltip>
      </div>
    </div>
  );
}

function RailButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
    >
      {children}
    </button>
  );
}
