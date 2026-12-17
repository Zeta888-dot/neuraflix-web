"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Lightbulb,
  Microphone,
  Plus,
  Stop,
  Waveform,
} from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import { useIsTouchDevice } from "@/lib/useIsTouchDevice";
import { AttachMenu } from "./AttachMenu";

/** 200px composer cap minus the single-row chrome. */
const SINGLE_MAX_TEXTAREA_HEIGHT = 180;
/** 200px composer cap minus toolbar row, paddings, row gap and border. */
const MULTI_MAX_TEXTAREA_HEIGHT = 140;
/** Single-row horizontal chrome: 10px + 8px padding + two 4px column gaps. */
const SINGLE_ROW_CHROME = 26;

/** Runs before paint on the client so a pasted newline never flashes the pill. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

let measureContext: CanvasRenderingContext2D | null | undefined;

function measureTextWidth(text: string, font: string): number {
  if (!text) return 0;
  if (measureContext === undefined) {
    measureContext = document.createElement("canvas").getContext("2d");
  }
  if (!measureContext) return text.length * 8;
  measureContext.font = font;
  return measureContext.measureText(text).width;
}

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  thinking: boolean;
  onThinkingChange: (thinking: boolean) => void;
  isGenerating: boolean;
  onStop: () => void;
  /** Voice mode is not built yet; the waveform button is a stub. */
  onVoiceMode?: () => void;
};

/**
 * Composer from design/screens/01-chat-shell.md §11.
 * One line = inline pill (Plus | textarea | Think · mic · primary).
 * 2+ lines = two rows: textarea full width on top, toolbar underneath.
 * Grid areas (globals.css) guarantee text can never sit under a button.
 */
export function Composer({
  value,
  onChange,
  onSubmit,
  thinking,
  onThinkingChange,
  isGenerating,
  onStop,
  onVoiceMode,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [multiline, setMultiline] = useState(false);
  const isTouch = useIsTouchDevice();

  const canSend = value.trim().length > 0;
  const primaryMode: "stop" | "send" | "voice" = isGenerating
    ? "stop"
    : canSend
      ? "send"
      : "voice";

  // Autofocus on load (and later on chat switch).
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useIsomorphicLayoutEffect(() => {
    const textarea = textareaRef.current;
    const form = formRef.current;
    const plus = plusRef.current;
    const actions = actionsRef.current;
    if (!textarea || !form || !plus || !actions) return;

    // Decide the layout against the *single-row* text width. Measuring the
    // current width instead would flip-flop, because going multi-row widens
    // the textarea (the buttons move below it).
    const style = getComputedStyle(textarea);
    const singleRowTextWidth =
      form.clientWidth - SINGLE_ROW_CHROME - plus.offsetWidth - actions.offsetWidth;
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const wraps =
      value.includes("\n") ||
      measureTextWidth(value, font) > singleRowTextWidth;

    if (wraps !== multiline) setMultiline(wraps);

    textarea.style.height = "auto";
    const maxHeight = wraps
      ? MULTI_MAX_TEXTAREA_HEIGHT
      : SINGLE_MAX_TEXTAREA_HEIGHT;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
  }, [value, multiline]);

  const submit = () => {
    if (!canSend) return;
    onSubmit();
  };

  const handlePrimaryClick = () => {
    if (primaryMode === "stop") {
      onStop();
      return;
    }
    if (primaryMode === "voice") {
      // TODO: build voice mode. The waveform is a no-op stub for now.
      onVoiceMode?.();
    }
  };

  const primaryLabel =
    primaryMode === "stop"
      ? "Stop generating"
      : primaryMode === "send"
        ? "Send message"
        : "Voice mode";

  return (
    <div className="relative w-full">
      <AttachMenu
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        anchorRef={plusRef}
        positionRef={formRef}
        thinking={thinking}
        onThinkingChange={onThinkingChange}
      />

      <form
        ref={formRef}
        data-multiline={multiline}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn(
          "composer-grid w-full border border-border bg-surface-2 transition-[border-color,border-radius,box-shadow] duration-150 focus-within:border-border-strong focus-within:ring-1 focus-within:ring-border-strong/40",
          multiline ? "rounded-[24px]" : "rounded-[28px]",
        )}
      >
        <button
          ref={plusRef}
          type="button"
          aria-label="Add photos and files"
          aria-haspopup="menu"
          aria-expanded={attachOpen}
          onClick={() => setAttachOpen((current) => !current)}
          className="composer-plus mb-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text transition-colors duration-100 hover:bg-white/10 active:bg-white/15"
        >
          <Plus size={22} />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          dir="auto"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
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
          placeholder="Ask NeuraFlix"
          aria-label="Ask NeuraFlix"
          className="composer-input scroll-thin block w-full min-w-0 resize-none overflow-y-auto bg-transparent px-0 py-1.5 text-[16px] leading-6 text-text outline-none placeholder:text-muted/70 focus-visible:outline-none"
        />

        <div ref={actionsRef} className="composer-actions">
          <button
            type="button"
            aria-label="Thinking"
            aria-pressed={thinking}
            onClick={() => onThinkingChange(!thinking)}
            className={cn(
              "composer-think mb-0.5 inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[15px] leading-5 font-medium transition-colors duration-100",
              thinking
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-transparent text-text hover:bg-white/10",
            )}
          >
            <Lightbulb size={18} />
            <span>Think</span>
          </button>

          <button
            type="button"
            aria-label="Dictate"
            className="mb-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full text-text transition-colors duration-100 hover:bg-white/10 active:bg-white/15"
          >
            <Microphone size={20} />
          </button>

          <Tooltip label={primaryLabel}>
            <button
              type={primaryMode === "send" ? "submit" : "button"}
              aria-label={primaryLabel}
              onClick={primaryMode === "send" ? undefined : handlePrimaryClick}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-fg transition-colors duration-100 hover:bg-accent-hover"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity duration-100",
                  primaryMode === "voice" ? "opacity-100" : "opacity-0",
                )}
              >
                <Waveform size={20} />
              </span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity duration-100",
                  primaryMode === "send" ? "opacity-100" : "opacity-0",
                )}
              >
                <ArrowUp size={20} />
              </span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity duration-100",
                  primaryMode === "stop" ? "opacity-100" : "opacity-0",
                )}
              >
                <Stop size={14} weight="fill" />
              </span>
            </button>
          </Tooltip>
        </div>
      </form>
    </div>
  );
}
