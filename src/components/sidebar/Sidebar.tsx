"use client";

import { useRef } from "react";
import { NeuraFlixLogo } from "@/components/brand/NeuraFlixLogo";
import { MagnifyingGlass, NotePencil, SidebarSimple, X } from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import type { Account } from "@/lib/mock-data";
import type { ChatSummary } from "@/lib/storage";
import { AccountRow } from "./AccountRow";
import { ChatListItem } from "./ChatListItem";
import { SidebarRail } from "./SidebarRail";

type SidebarProps = {
  collapsed: boolean;
  chats: ChatSummary[];
  activeChatId: string | null;
  generatingChatIds: string[];
  renamingChatId: string | null;
  account: Account;
  searchOpen: boolean;
  searchQuery: string;
  onSearchOpenChange: (open: boolean) => void;
  onSearchQueryChange: (query: string) => void;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  onOpenChat: (chatId: string) => void;
  onRenameStart: (chatId: string) => void;
  onRenameCommit: (chatId: string, title: string) => void;
  onRenameCancel: () => void;
  onTogglePin: (chatId: string) => void;
  onArchive: (chatId: string) => void;
  onDelete: (chatId: string) => void;
};

export function Sidebar({
  collapsed,
  chats,
  activeChatId,
  generatingChatIds,
  renamingChatId,
  account,
  searchOpen,
  searchQuery,
  onSearchOpenChange,
  onSearchQueryChange,
  onToggleSidebar,
  onNewChat,
  onOpenChat,
  onRenameStart,
  onRenameCommit,
  onRenameCancel,
  onTogglePin,
  onArchive,
  onDelete,
}: SidebarProps) {
  const query = searchQuery.trim().toLowerCase();
  const visibleChats = chats
    .filter((chat) => !chat.archived)
    .filter((chat) => !query || chat.title.toLowerCase().includes(query))
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt,
    );

  const openSearch = () => {
    onSearchOpenChange(true);
  };

  const searchButtonRef = useRef<HTMLButtonElement>(null);

  const closeSearch = () => {
    onSearchQueryChange("");
    onSearchOpenChange(false);
    searchButtonRef.current?.focus();
  };

  return (
    <aside
      className={cn(
        "relative z-30 flex h-full shrink-0 flex-col overflow-hidden border-r border-border bg-bg transition-[width] duration-200 ease-out",
        collapsed ? "w-[var(--rail-w)]" : "w-[var(--sidebar-w)]",
      )}
    >
      {collapsed ? (
        <SidebarRail
          account={account}
          onNewChat={onNewChat}
          onOpenSearch={openSearch}
          onOpenChats={onToggleSidebar}
        />
      ) : (
        <>
          {/* Header — 56px */}
          <div className="flex h-14 shrink-0 items-center justify-between pr-2 pl-3">
            <NeuraFlixLogo />
            <div className="flex items-center gap-1">
              <Tooltip label="Search chats" side="bottom">
                <button
                  ref={searchButtonRef}
                  type="button"
                  aria-label="Search chats"
                  aria-expanded={searchOpen}
                  onClick={() => (searchOpen ? closeSearch() : openSearch())}
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10",
                    searchOpen && "bg-white/10",
                  )}
                >
                  <MagnifyingGlass size={20} />
                </button>
              </Tooltip>
              <Tooltip label="Toggle sidebar" kbd="Ctrl+Shift+S" side="bottom">
                <button
                  type="button"
                  aria-label="Toggle sidebar"
                  onClick={onToggleSidebar}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
                >
                  <SidebarSimple size={20} />
                </button>
              </Tooltip>
            </div>
          </div>

          {searchOpen ? (
            <SearchField
              value={searchQuery}
              onChange={onSearchQueryChange}
              onClose={closeSearch}
            />
          ) : null}

          {/* New chat + divider */}
          <div className="px-2">
            <button
              type="button"
              onClick={onNewChat}
              className="flex h-10 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[15px] leading-5 font-medium transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
            >
              <NotePencil size={20} />
              <span>New chat</span>
            </button>
            <div className="my-2 border-t border-border" />
          </div>

          {/* Chat list — 24px bottom fade + 8px padding so the last row is not
              cut hard above the account footer. */}
          <div className="relative min-h-0 flex-1">
            <nav
              aria-label="Chat history"
              className="scroll-thin h-full overflow-y-auto px-2 pb-2"
            >
              <div className="flex flex-col gap-0.5">
                {visibleChats.map((chat) => (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    active={chat.id === activeChatId}
                    generating={generatingChatIds.includes(chat.id)}
                    renaming={chat.id === renamingChatId}
                    onOpen={onOpenChat}
                    onRenameStart={onRenameStart}
                    onRenameCommit={onRenameCommit}
                    onRenameCancel={onRenameCancel}
                    onTogglePin={onTogglePin}
                    onArchive={onArchive}
                    onDelete={onDelete}
                  />
                ))}
              </div>
              {visibleChats.length === 0 ? (
                <p className="px-2.5 py-2 text-[13px] leading-4 text-muted">
                  No chats found
                </p>
              ) : null}
            </nav>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-bg to-transparent"
            />
          </div>

          {/* Footer */}
          <div className="shrink-0 p-2">
            <AccountRow account={account} />
          </div>
        </>
      )}
    </aside>
  );
}

function SearchField({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="px-2 pb-2">
      <div className="flex h-9 items-center gap-2 rounded-[10px] border border-border bg-surface px-2.5 focus-within:border-border-strong">
        <MagnifyingGlass size={18} className="shrink-0 text-muted" />
        <input
          autoFocus
          dir="auto"
          type="text"
          value={value}
          placeholder="Search chats"
          aria-label="Search chats"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-[15px] leading-5 text-text outline-none placeholder:text-muted/70 focus-visible:outline-none"
        />
        <button
          type="button"
          aria-label="Close search"
          onClick={onClose}
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] text-muted transition-colors duration-100 hover:bg-white/10 hover:text-text"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
