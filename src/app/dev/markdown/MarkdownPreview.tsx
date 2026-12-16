"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/chat/Markdown";
import { Play } from "@/components/icons";
import { MARKDOWN_FIXTURE } from "./fixture";

const MIN_CHUNK = 2;
const MAX_CHUNK = 14;

export function MarkdownPreview() {
  const [content, setContent] = useState(MARKDOWN_FIXTURE);
  const [isStreaming, setIsStreaming] = useState(false);
  const indexRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const showFullFixture = () => {
    clearTimer();
    indexRef.current = MARKDOWN_FIXTURE.length;
    setIsStreaming(false);
    setContent(MARKDOWN_FIXTURE);
  };

  const startStreaming = () => {
    clearTimer();
    indexRef.current = 0;
    setContent("");
    setIsStreaming(true);

    const tick = () => {
      const remaining = MARKDOWN_FIXTURE.length - indexRef.current;
      if (remaining <= 0) {
        setIsStreaming(false);
        timerRef.current = null;
        return;
      }

      const size =
        MIN_CHUNK + Math.floor(Math.random() * (MAX_CHUNK - MIN_CHUNK + 1));
      indexRef.current = Math.min(MARKDOWN_FIXTURE.length, indexRef.current + size);
      setContent(MARKDOWN_FIXTURE.slice(0, indexRef.current));

      timerRef.current = window.setTimeout(tick, 16 + Math.random() * 48);
    };

    tick();
  };

  return (
    <div className="scroll-thin h-dvh overflow-y-auto bg-bg text-text">
      <header className="sticky top-0 z-10 border-b border-border bg-bg">
        <div className="mx-auto flex w-full max-w-[var(--thread-max)] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="text-[18px] leading-6 font-semibold">
              Markdown fixture
            </h1>
            <p className="text-[13px] leading-5 text-muted">
              Dev-only rendering harness. Not available in production.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              className="text-[13px] leading-5 text-muted"
            >
              {isStreaming ? "Streaming…" : "Complete"}
            </span>
            <button
              type="button"
              onClick={showFullFixture}
              className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-surface-2 px-3 text-[13px] leading-4 font-medium text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10"
            >
              Show full fixture
            </button>
            <button
              type="button"
              disabled={isStreaming}
              onClick={startStreaming}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 text-[13px] leading-4 font-medium text-text transition-colors duration-100 hover:bg-white/5 active:bg-white/10 disabled:cursor-not-allowed disabled:text-muted/60"
            >
              <Play size={16} weight="fill" />
              {isStreaming ? "Streaming…" : "Simulate streaming"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[var(--thread-max)] px-4 py-6">
        <Markdown content={content} streaming={isStreaming} />
      </main>
    </div>
  );
}
