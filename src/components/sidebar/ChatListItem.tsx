"use client";

import { useRef, useState } from "react";
import { DotsThree } from "@/components/icons";
import { ChatActionsMenu } from "@/components/chat/ChatActionsMenu";
import { RenameInput } from "@/components/ui/RenameInput";
import { cn } from "@/lib/cn";
import type { ChatSummary } from "@/lib/storage";

type ChatListItemProps = {
  chat: ChatSummary;
  active?: boolean;
  /** Active chat is currently streaming an answer. */
  generating?: boolean;
  renaming?: boolean;
  onOpen: (chatId: string) => void;
  onRenameStart: (chatId: string) => void;
  onRenameCommit: (chatId: string, title: string) => void;
  onRenameCancel: () => void;
  onTogglePin: (chatId: string) => void;
  onArchive: (chatId: string) => void;
  onDelete: (chatId: string) => void;
};

/**
 * Sidebar chat row. The title uses the full row width; on hover / active the
 * tail fades under the More button — see `.chat-item` / `.chat-title` in
 * globals.css. The actions menu is viewport-fixed so it is not clipped by the
 * scrolling list, and it duplicates the topbar chat menu.
 */
export function ChatListItem({
  chat,
  active = false,
  generating = false,
  renaming = false,
  onOpen,
  onRenameStart,
  onRenameCommit,
  onRenameCancel,
  onTogglePin,
  onArchive,
  onDelete,
}: ChatListItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="chat-item group relative"
      data-active={active ? "true" : undefined}
      data-generating={generating ? "true" : undefined}
    >
      {renaming ? (
        <RenameInput
          initialValue={chat.title}
          onCommit={(title) => onRenameCommit(chat.id, title)}
          onCancel={onRenameCancel}
          ariaLabel="Chat title"
          className="relative z-10 h-9"
        />
      ) : (
        <>
          <button
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onOpen(chat.id)}
            className={cn(
              "flex h-9 w-full items-center rounded-[10px] px-2.5 text-left transition-colors duration-100",
              active ? "bg-white/10" : "hover:bg-white/5 active:bg-white/10",
            )}
          >
            <span
              dir="auto"
              className="chat-title block w-full truncate text-[15px] leading-5"
            >
              {chat.title}
            </span>
          </button>

          {generating ? (
            <span
              aria-label="Generating response"
              className="absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-border-strong border-t-text"
            />
          ) : (
            <>
              <button
                ref={moreRef}
                type="button"
                aria-label="Chat options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((current) => !current)}
                className={cn(
                  "touch-reveal absolute top-1/2 right-1 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[8px] text-muted opacity-0 transition-opacity duration-100 hover:bg-white/10 hover:text-text focus-visible:opacity-100 group-hover:opacity-100",
                  menuOpen && "bg-white/10 text-text opacity-100",
                )}
              >
                <DotsThree size={18} weight="bold" />
              </button>

              <ChatActionsMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                anchorRef={moreRef}
                chat={chat}
                onRename={() => onRenameStart(chat.id)}
                onTogglePin={() => onTogglePin(chat.id)}
                onArchive={() => onArchive(chat.id)}
                onDelete={() => onDelete(chat.id)}
                fixed
                align="right"
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
