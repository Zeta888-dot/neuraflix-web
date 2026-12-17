"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useIsTouchDevice } from "@/lib/useIsTouchDevice";

type UserMessageEditorProps = {
  initialValue: string;
  onCancel: () => void;
  onSend: (text: string) => void;
};

const MAX_EDITOR_HEIGHT = 200;

/** Runs before paint on the client so the editor never flashes at one line. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Inline editor replacing a user bubble. Enter sends (Shift+Enter adds a
 * newline), Escape cancels. On touch devices Enter inserts a newline and the
 * Send button submits. Cancel is a ghost pill; Send is the only accent.
 */
export function UserMessageEditor({
  initialValue,
  onCancel,
  onSend,
}: UserMessageEditorProps) {
  const [draft, setDraft] = useState(initialValue);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isTouch = useIsTouchDevice();

  const trimmed = draft.trim();
  const canSend = trimmed.length > 0 && trimmed !== initialValue.trim();

  // Autofocus with the caret at the end of the existing text.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.focus();
    const end = textarea.value.length;
    textarea.setSelectionRange(end, end);
  }, []);

  // Auto-grow with a sane cap; the textarea scrolls after that.
  useIsomorphicLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      MAX_EDITOR_HEIGHT,
    )}px`;
  }, [draft]);

  const submit = () => {
    if (!canSend) return;
    onSend(draft);
  };

  return (
    <div className="w-full max-w-full rounded-[22px] border border-border bg-surface-2 px-4 pt-3 pb-2.5 focus-within:border-border-strong">
      <textarea
        ref={textareaRef}
        dir="auto"
        rows={1}
        value={draft}
        aria-label="Edit message"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onCancel();
            return;
          }
          if (
            !isTouch &&
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            submit();
          }
        }}
        className="scroll-thin block max-h-[200px] w-full resize-none overflow-y-auto bg-transparent text-[16px] leading-6 text-text outline-none"
      />

      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-8 items-center justify-center rounded-full px-3 text-[13px] leading-4 font-medium text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!canSend}
          onClick={submit}
          className={cn(
            "inline-flex h-8 items-center justify-center rounded-full px-3 text-[13px] leading-4 font-medium transition-colors duration-100",
            canSend
              ? "bg-accent text-accent-fg hover:bg-accent-hover"
              : "cursor-not-allowed bg-white/10 text-muted/60",
          )}
        >
          Send
        </button>
      </div>
    </div>
  );
}
