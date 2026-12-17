"use client";

import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowDown } from "@/components/icons";
import { cn } from "@/lib/cn";
import { Markdown } from "./Markdown";
import { MessageActions } from "./MessageActions";
import { UserMessageActions } from "./UserMessageActions";
import { UserMessageEditor } from "./UserMessageEditor";
import type {
  ChatMessage,
  MessageFeedback,
} from "./ChatProvider";

type ThreadProps = {
  messages: ChatMessage[];
  /** Measured height of the docked disclaimer + composer block. */
  bottomInset: number;
  isGenerating: boolean;
  onRetry: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: MessageFeedback) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onRetryFromUser: (messageId: string) => void;
};

type MessageRowProps = {
  message: ChatMessage;
  isGenerating: boolean;
  onRetry: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: MessageFeedback) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onRetryFromUser: (messageId: string) => void;
};

/**
 * One message. Memoised so streaming updates only re-render the live row; the
 * message object for finished rows stays referentially stable.
 */
const MessageRow = memo(function MessageRow({
  message,
  isGenerating,
  onRetry,
  onFeedback,
  onEditMessage,
  onRetryFromUser,
}: MessageRowProps) {
  const [editing, setEditing] = useState(false);

  if (message.role === "user") {
    return (
      <div className="message-in group/message flex w-full flex-col items-end">
        {editing ? (
          <UserMessageEditor
            initialValue={message.content}
            onCancel={() => setEditing(false)}
            onSend={(text) => {
              setEditing(false);
              onEditMessage(message.id, text);
            }}
          />
        ) : (
          <>
            <div
              dir="auto"
              className="max-w-[70%] rounded-[22px] bg-surface-2 px-5 py-3 text-[16px] leading-6 break-words whitespace-pre-wrap text-text [overflow-wrap:anywhere] max-md:max-w-[85%]"
            >
              {message.content}
            </div>

            {!isGenerating ? (
              <div className="touch-reveal mt-1 flex w-full justify-end opacity-0 transition-opacity duration-100 group-hover/message:opacity-100 group-focus-within/message:opacity-100">
                <UserMessageActions
                  message={message}
                  onEdit={() => setEditing(true)}
                  onRetry={onRetryFromUser}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    );
  }

  const showDot = message.status === "streaming" && !message.content;
  const showError = message.status === "error";
  const showActions =
    message.status === "done" || message.status === "stopped";

  return (
    <div className="message-in flex w-full flex-col items-start">
      {message.content ? (
        <Markdown
          content={message.content}
          streaming={message.status === "streaming"}
        />
      ) : showDot ? (
        <span
          aria-label="NeuraFlix is responding"
          className="streaming-dot mt-2 h-3 w-3 rounded-full bg-text"
        />
      ) : message.status === "stopped" ? (
        <span className="text-[16px] leading-6 text-muted">Stopped</span>
      ) : null}

      {showError ? (
        <p className="mt-2 flex items-center gap-1.5 text-[13px] leading-5 text-muted">
          <span>Something went wrong.</span>
          <button
            type="button"
            onClick={() => onRetry(message.id)}
            className="rounded-[4px] underline decoration-border-strong underline-offset-2 hover:decoration-muted"
          >
            Retry
          </button>
        </p>
      ) : null}

      {showActions ? (
        <MessageActions
          message={message}
          onRetry={onRetry}
          onFeedback={onFeedback}
        />
      ) : null}
    </div>
  );
});

/**
 * Scrolling thread (design/screens/01-chat-shell.md §9.5): auto-scroll only
 * within 100px of the bottom, FAB after 200px, thin scrollbar that appears on
 * hover or while scrolling. The scroll area runs to the window edge under the
 * docked composer.
 */
export function Thread({
  messages,
  bottomInset,
  isGenerating,
  onRetry,
  onFeedback,
  onEditMessage,
  onRetryFromUser,
}: ThreadProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const scrollTimerRef = useRef<number | null>(null);
  const [showFab, setShowFab] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !pinnedRef.current) return;
    container.scrollTop = container.scrollHeight;
    setShowFab(false);
  }, [messages, bottomInset]);

  useEffect(
    () => () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    },
    [],
  );

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;

    const distance =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    pinnedRef.current = distance < 100;
    setShowFab(distance > 200);

    setScrolling(true);
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      scrollTimerRef.current = null;
      setScrolling(false);
    }, 700);
  };

  const scrollToBottom = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
    pinnedRef.current = true;
    setShowFab(false);
  }, []);

  const rows: ReactNode = messages.map((message) => (
    <MessageRow
      key={message.id}
      message={message}
      isGenerating={isGenerating}
      onRetry={onRetry}
      onFeedback={onFeedback}
      onEditMessage={onEditMessage}
      onRetryFromUser={onRetryFromUser}
    />
  ));

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        data-scrolling={scrolling ? "true" : undefined}
        className="scroll-thin absolute inset-0 overflow-x-hidden overflow-y-auto"
      >
        <div
          className="mx-auto flex w-full max-w-[var(--thread-max)] flex-col gap-6 px-4 pt-6"
          style={{
            paddingBottom: bottomInset + 24,
            paddingLeft: "max(1rem, env(safe-area-inset-left, 0px))",
            paddingRight: "max(1rem, env(safe-area-inset-right, 0px))",
          }}
        >
          {rows}
        </div>
      </div>

      {showFab ? (
        <div
          className="pointer-events-none absolute inset-x-0 z-10 mx-auto flex w-full max-w-[var(--thread-max)] justify-center px-4"
          style={{ bottom: bottomInset + 16 }}
        >
          <button
            type="button"
            aria-label="Scroll to bottom"
            onClick={scrollToBottom}
            className={cn(
              "fab-in pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-text shadow-lg hover:bg-white/5 active:bg-white/10",
            )}
          >
            <ArrowDown size={18} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
