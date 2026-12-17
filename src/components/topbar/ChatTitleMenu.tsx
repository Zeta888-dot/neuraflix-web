"use client";

import { useRef, useState } from "react";
import { CaretDown } from "@/components/icons";
import { ChatActionsMenu } from "@/components/chat/ChatActionsMenu";
import { RenameInput } from "@/components/ui/RenameInput";
import type { ChatSummary } from "@/lib/storage";

type ChatTitleMenuProps = {
  chat: ChatSummary;
  modelName: string;
  renaming: boolean;
  onRenameStart: () => void;
  onRenameCommit: (title: string) => void;
  onRenameCancel: () => void;
  onTogglePin: () => void;
  onArchive: () => void;
  onDelete: () => void;
};

/**
 * Active-chat topbar slot (design/screens/01-chat-shell.md §6/§7): title button
 * opens the chat menu, model name sits beside it, rename swaps in an inline
 * input.
 */
export function ChatTitleMenu({
  chat,
  modelName,
  renaming,
  onRenameStart,
  onRenameCommit,
  onRenameCancel,
  onTogglePin,
  onArchive,
  onDelete,
}: ChatTitleMenuProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (renaming) {
    return (
      <div className="flex min-w-0 items-center">
        <RenameInput
          initialValue={chat.title}
          onCommit={onRenameCommit}
          onCancel={onRenameCancel}
          ariaLabel="Chat title"
          className="h-9 w-[280px] max-w-[45vw] text-[15px] max-md:max-w-[calc(100vw-100px)]"
        />
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="relative min-w-0">
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="flex min-w-0 max-w-[50vw] items-center gap-1.5 rounded-[10px] px-2.5 py-2 text-[18px] leading-6 font-semibold transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
        >
          <span dir="auto" className="truncate">
            {chat.title}
          </span>
          <CaretDown size={16} className="shrink-0 text-muted" />
        </button>
        <ChatActionsMenu
          open={open}
          onClose={() => setOpen(false)}
          anchorRef={buttonRef}
          chat={chat}
          onRename={onRenameStart}
          onTogglePin={onTogglePin}
          onArchive={onArchive}
          onDelete={onDelete}
          fixed
          animate
        />
      </div>
      <span className="block min-w-0 max-w-[160px] truncate text-[13px] leading-4 text-muted/70 max-md:hidden">
        {modelName}
      </span>
    </div>
  );
}
