"use client";

import { Check, Globe, Lightbulb, Paperclip } from "@/components/icons";
import { Menu } from "@/components/ui/Menu";
import { MenuItem } from "@/components/ui/MenuItem";

type AttachMenuProps = {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  /** Composer form used to align the menu's width and height above it. */
  positionRef: React.RefObject<HTMLElement | null>;
  thinking: boolean;
  onThinkingChange: (thinking: boolean) => void;
};

/**
 * Plus popover above the composer (design/screens/01-chat-shell.md §11.1).
 * Connector rows are removed per 00-overrides.md §1.
 */
export function AttachMenu({
  open,
  onClose,
  anchorRef,
  positionRef,
  thinking,
  onThinkingChange,
}: AttachMenuProps) {
  // Tool rows are stubs until the corresponding features land.
  const select = (action?: () => void) => () => {
    action?.();
    onClose();
  };

  return (
    <Menu
      open={open}
      onClose={onClose}
      anchorRef={anchorRef}
      positionRef={positionRef}
      matchWidth
      fixed
      animate
      label="Add content"
      placement="above"
      className="scroll-thin max-h-[400px] overflow-y-auto rounded-[20px] p-2"
    >
      <MenuItem className="h-10 gap-3 px-3" onSelect={select()}>
        <Paperclip size={20} className="shrink-0" />
        <span className="shrink-0 text-[15px] leading-5 font-semibold whitespace-nowrap">
          Add photos &amp; files
        </span>
        <span className="min-w-0 truncate text-[15px] leading-5 text-muted">
          Upload from computer
        </span>
        <kbd className="ml-auto shrink-0 rounded-[6px] bg-white/10 px-1.5 py-0.5 text-[12px] leading-4 text-muted">
          Ctrl+U
        </kbd>
      </MenuItem>

      <MenuItem className="h-10 gap-3 px-3" onSelect={select()}>
        <Globe size={20} className="shrink-0" />
        <span className="shrink-0 text-[15px] leading-5 font-semibold whitespace-nowrap">
          Web search
        </span>
        <span className="min-w-0 truncate text-[15px] leading-5 text-muted">
          Find real-time news and info
        </span>
      </MenuItem>

      <MenuItem
        className="h-10 gap-3 px-3"
        onSelect={select(() => onThinkingChange(!thinking))}
      >
        <Lightbulb size={20} className="shrink-0" />
        <span className="shrink-0 text-[15px] leading-5 font-semibold whitespace-nowrap">
          Thinking
        </span>
        <span className="min-w-0 truncate text-[15px] leading-5 text-muted">
          For detailed answers
        </span>
        {thinking ? (
          <Check size={18} className="ml-auto shrink-0 text-text" />
        ) : null}
      </MenuItem>
    </Menu>
  );
}
