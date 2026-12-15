"use client";

import { ArrowsClockwise } from "@/components/icons";
import { Menu } from "@/components/ui/Menu";
import { MenuItem } from "@/components/ui/MenuItem";
import { formatMessageTime } from "@/lib/formatTime";
import type { ChatMessage } from "./ChatProvider";

type MessageMenuProps = {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  message: ChatMessage;
  onRetry: (messageId: string) => void;
};

/**
 * Assistant message overflow menu (design/screens/01-chat-shell.md §9.4):
 * non-interactive timestamp header + Retry row.
 */
export function MessageMenu({
  open,
  onClose,
  anchorRef,
  message,
  onRetry,
}: MessageMenuProps) {
  return (
    <Menu
      open={open}
      onClose={onClose}
      anchorRef={anchorRef}
      label="Message actions"
      fixed
      className="min-w-[200px] rounded-[14px] p-1.5"
    >
      <div className="px-3 py-2.5 text-[13px] leading-4 text-muted">
        {formatMessageTime(message.createdAt)}
      </div>
      <MenuItem
        autoFocusItem
        onSelect={() => {
          onClose();
          onRetry(message.id);
        }}
        className="h-[38px] gap-2.5 px-2.5 text-[15px] leading-5 [&>svg]:shrink-0"
      >
        <ArrowsClockwise size={18} />
        <span>Retry</span>
      </MenuItem>
    </Menu>
  );
}
