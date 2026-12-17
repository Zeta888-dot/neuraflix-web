"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type RenameInputProps = {
  initialValue: string;
  onCommit: (value: string) => void;
  onCancel: () => void;
  className?: string;
  ariaLabel?: string;
};

/**
 * Inline chat-title editor (design/screens/01-chat-shell.md §7). Enter saves,
 * Esc cancels, blur commits. The provider cleans the title via cleanTitle.
 */
export function RenameInput({
  initialValue,
  onCommit,
  onCancel,
  className,
  ariaLabel = "Chat title",
}: RenameInputProps) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    input.select();
  }, []);

  const commit = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    onCommit(value);
  };

  const cancel = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    onCancel();
  };

  return (
    <input
      ref={inputRef}
      dir="auto"
      type="text"
      value={value}
      aria-label={ariaLabel}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancel();
        }
      }}
      onBlur={commit}
      className={cn(
        "h-9 w-full min-w-0 rounded-[10px] border border-border-strong bg-surface px-2.5 text-[15px] leading-5 text-text max-md:h-11 max-md:text-[16px]",
        className,
      )}
    />
  );
}
