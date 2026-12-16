"use client";

import {
  ArrowsClockwise,
  Check,
  Copy,
  PencilSimple,
} from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import { useCopy } from "@/lib/useCopy";
import type { ChatMessage } from "./ChatProvider";

type UserMessageActionsProps = {
  message: ChatMessage;
  onEdit: () => void;
  onRetry: (messageId: string) => void;
};

const buttonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10";

/**
 * Copy / Edit / Retry row under a user message. The parent owns visibility:
 * hidden until hover or focus-within, and not rendered while generating.
 */
export function UserMessageActions({
  message,
  onEdit,
  onRetry,
}: UserMessageActionsProps) {
  const { copied, copy } = useCopy();

  return (
    <div className="flex items-center gap-0.5">
      <Tooltip label={copied ? "Copied" : "Copy"}>
        <button
          type="button"
          aria-label="Copy message"
          onClick={() => void copy(message.content)}
          className={cn(buttonClass)}
        >
          {copied ? <Check size={20} /> : <Copy size={20} />}
        </button>
      </Tooltip>

      <Tooltip label="Edit message">
        <button
          type="button"
          aria-label="Edit message"
          onClick={onEdit}
          className={cn(buttonClass)}
        >
          <PencilSimple size={20} />
        </button>
      </Tooltip>

      <Tooltip label="Retry from here">
        <button
          type="button"
          aria-label="Retry from this message"
          onClick={() => onRetry(message.id)}
          className={cn(buttonClass)}
        >
          <ArrowsClockwise size={20} />
        </button>
      </Tooltip>
    </div>
  );
}
