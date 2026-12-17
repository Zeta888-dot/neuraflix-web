"use client";

import { useEffect, useRef } from "react";

type ConfirmDeleteDialogProps = {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Delete-chat confirmation (design/screens/01-chat-shell.md §7): scrim, 16px
 * panel, Esc closes, focus is trapped on Cancel / Delete.
 */
export function ConfirmDeleteDialog({
  title,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const buttons = [cancelRef.current, deleteRef.current].filter(
        (button): button is HTMLButtonElement => Boolean(button),
      );
      if (buttons.length === 0) return;

      event.preventDefault();
      const index = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      const nextIndex = event.shiftKey
        ? (index - 1 + buttons.length) % buttons.length
        : (index + 1) % buttons.length;
      buttons[nextIndex]?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previous?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-bg/80 p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-chat-title"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[380px] overflow-y-auto rounded-[16px] border border-border bg-surface-2 p-5 shadow-lg"
      >
        <h2
          id="delete-chat-title"
          className="text-[18px] leading-6 font-semibold"
        >
          Delete chat?
        </h2>
        <p dir="auto" className="mt-2 text-[14px] leading-5 text-muted">
          “{title}” will be permanently deleted.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="h-9 rounded-[10px] bg-white/10 px-3.5 text-[14px] leading-5 font-medium transition-colors duration-100 hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            ref={deleteRef}
            type="button"
            onClick={onConfirm}
            className="h-9 rounded-[10px] bg-danger px-3.5 text-[14px] leading-5 font-medium text-text transition-opacity duration-100 hover:opacity-90"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
