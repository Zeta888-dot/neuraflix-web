"use client";

import { useRef, useState } from "react";
import {
  ArrowsClockwise,
  Check,
  Copy,
  DotsThree,
  ThumbsDown,
  ThumbsUp,
} from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import { useCopy } from "@/lib/useCopy";
import type { ChatMessage, MessageFeedback } from "./ChatProvider";
import { MessageMenu } from "./MessageMenu";

type MessageActionsProps = {
  message: ChatMessage;
  onRetry: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: MessageFeedback) => void;
};

type ActionButtonProps = {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

const buttonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-text transition-colors duration-100";

function ActionButton({ label, pressed, onClick, children }: ActionButtonProps) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          buttonClass,
          "hover:bg-white/5 active:bg-white/10",
          pressed && "bg-white/10",
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}

/**
 * Action row under a completed assistant message (design/screens/01-chat-shell.md
 * §9.3): Copy, thumbs up/down (mutually exclusive), Retry, More. Read aloud and
 * Share are intentionally skipped.
 */
export function MessageActions({
  message,
  onRetry,
  onFeedback,
}: MessageActionsProps) {
  const { copied, copy } = useCopy();
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  const up = message.feedback === "up";
  const down = message.feedback === "down";

  return (
    <div className="mt-2 flex items-center gap-0.5">
      <Tooltip label={copied ? "Copied" : "Copy"}>
        <button
          type="button"
          aria-label="Copy message"
          onClick={() => void copy(message.content)}
          className={cn(buttonClass, "hover:bg-white/5 active:bg-white/10")}
        >
          {copied ? <Check size={20} /> : <Copy size={20} />}
        </button>
      </Tooltip>

      <ActionButton
        label="Good response"
        pressed={up}
        onClick={() => onFeedback(message.id, up ? null : "up")}
      >
        <ThumbsUp size={20} weight={up ? "fill" : "regular"} />
      </ActionButton>

      <ActionButton
        label="Bad response"
        pressed={down}
        onClick={() => onFeedback(message.id, down ? null : "down")}
      >
        <ThumbsDown size={20} weight={down ? "fill" : "regular"} />
      </ActionButton>

      <ActionButton label="Retry" onClick={() => onRetry(message.id)}>
        <ArrowsClockwise size={20} />
      </ActionButton>

      <div className="relative">
        <Tooltip label="More">
          <button
            ref={moreRef}
            type="button"
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((current) => !current)}
            className={cn(
              buttonClass,
              "hover:bg-white/5 active:bg-white/10",
              menuOpen && "bg-white/10",
            )}
          >
            <DotsThree size={20} weight="bold" />
          </button>
        </Tooltip>
        <MessageMenu
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          anchorRef={moreRef}
          message={message}
          onRetry={onRetry}
        />
      </div>
    </div>
  );
}
