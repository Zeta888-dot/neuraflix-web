"use client";

import { useEffect } from "react";
import {
  ArchiveBox,
  PencilSimple,
  PushPin,
  Trash,
} from "@/components/icons";
import { Menu } from "@/components/ui/Menu";
import { MenuItem } from "@/components/ui/MenuItem";
import type { ChatSummary } from "@/lib/storage";

type ChatActionsMenuProps = {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  chat: ChatSummary;
  onRename: () => void;
  onTogglePin: () => void;
  onArchive: () => void;
  onDelete: () => void;
  fixed?: boolean;
  align?: "left" | "right";
  animate?: boolean;
};

/**
 * Chat actions (design/screens/01-chat-shell.md §7), shared by the topbar title
 * button and every sidebar item. Lock / Share / Move to project are out of
 * scope. Single-letter shortcuts work while the menu is open.
 */
export function ChatActionsMenu({
  open,
  onClose,
  anchorRef,
  chat,
  onRename,
  onTogglePin,
  onArchive,
  onDelete,
  fixed = false,
  align = "left",
  animate,
}: ChatActionsMenuProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "r") {
        event.preventDefault();
        onClose();
        onRename();
      } else if (key === "p") {
        event.preventDefault();
        onClose();
        onTogglePin();
      } else if (key === "a") {
        event.preventDefault();
        onClose();
        onArchive();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, onRename, onTogglePin, onArchive]);

  const run = (action: () => void) => () => {
    onClose();
    action();
  };

  const rowClass =
    "h-10 gap-3 px-2.5 text-[15px] leading-5 [&>svg]:shrink-0";
  const shortcutClass = "text-[13px] leading-4 text-muted/70";

  return (
    <Menu
      open={open}
      onClose={onClose}
      anchorRef={anchorRef}
      label="Chat actions"
      align={align}
      fixed={fixed}
      animate={animate}
      className="w-[240px] rounded-[16px] p-1.5"
    >
      <MenuItem
        autoFocusItem
        onSelect={run(onRename)}
        className={rowClass}
      >
        <PencilSimple size={20} />
        <span className="flex-1 text-start">Rename</span>
        <span className={shortcutClass}>R</span>
      </MenuItem>

      <MenuItem onSelect={run(onTogglePin)} className={rowClass}>
        <PushPin size={20} />
        <span className="flex-1 text-start">{chat.pinned ? "Unpin" : "Pin"}</span>
        <span className={shortcutClass}>P</span>
      </MenuItem>

      <MenuItem onSelect={run(onArchive)} className={rowClass}>
        <ArchiveBox size={20} />
        <span className="flex-1 text-start">Archive</span>
        <span className={shortcutClass}>A</span>
      </MenuItem>

      <div className="my-1.5 border-t border-border" />

      <MenuItem
        onSelect={run(onDelete)}
        className="h-10 gap-3 px-2.5 text-[15px] leading-5 text-danger [&>svg]:shrink-0"
      >
        <Trash size={20} />
        <span className="flex-1 text-start">Delete</span>
      </MenuItem>
    </Menu>
  );
}
