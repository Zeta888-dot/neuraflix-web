"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  fetchChatTitle,
  streamChat,
  type ChatApiMessage,
} from "@/lib/chatApi";
import { cleanTitle } from "@/lib/cleanTitle";
import { CHATS, type ChatSummary } from "@/lib/mock-data";

export type MessageStatus = "streaming" | "done" | "error" | "stopped";
export type MessageFeedback = "up" | "down" | null;

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: MessageStatus;
  feedback: MessageFeedback;
  createdAt: number;
};

type ChatContextValue = {
  chats: ChatSummary[];
  activeChatId: string | null;
  messages: ChatMessage[];
  isGenerating: boolean;
  sendMessage: (text: string) => boolean;
  stopGenerating: () => void;
  retryMessage: (messageId: string) => void;
  editMessage: (messageId: string, newText: string) => void;
  retryFromUserMessage: (messageId: string) => void;
  startNewChat: () => void;
  renameChat: (chatId: string, title: string) => void;
  togglePin: (chatId: string) => void;
  archiveChat: (chatId: string) => void;
  deleteChat: (chatId: string) => void;
  setFeedback: (messageId: string, feedback: MessageFeedback) => void;
};

type RunOptions = {
  chatId: string;
  assistantId: string;
  upstream: ChatApiMessage[];
  userText: string;
};

const ChatContext = createContext<ChatContextValue | null>(null);

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Error messages and empty content never go upstream. */
function toApiMessages(messages: ChatMessage[]): ChatApiMessage[] {
  return messages
    .filter(
      (message) => message.status !== "error" && message.content.trim().length > 0,
    )
    .map((message) => ({ role: message.role, content: message.content }));
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [chats, setChats] = useState<ChatSummary[]>(() =>
    CHATS.map((chat) => ({ ...chat, title: cleanTitle(chat.title) })),
  );
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const generatingRef = useRef(false);
  const titledChatsRef = useRef<Set<string>>(new Set());
  const messagesRef = useRef<ChatMessage[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const run = useCallback(
    async ({ chatId, assistantId, upstream, userText }: RunOptions) => {
      const controller = new AbortController();
      abortRef.current = controller;
      generatingRef.current = true;
      setIsGenerating(true);

      let fullText = "";
      let failed = false;
      let aborted = false;

      // Batch streamed chunks to one React update per animation frame so long
      // answers do not re-render markdown on every token.
      let pending = "";
      let frame: number | null = null;

      const flush = () => {
        frame = null;
        if (!pending) return;
        const text = pending;
        pending = "";
        fullText += text;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? { ...message, content: message.content + text }
              : message,
          ),
        );
      };

      const schedule = () => {
        if (
          typeof window === "undefined" ||
          typeof window.requestAnimationFrame !== "function"
        ) {
          flush();
          return;
        }
        if (frame === null) frame = window.requestAnimationFrame(flush);
      };

      try {
        for await (const chunk of streamChat(upstream, {
          signal: controller.signal,
        })) {
          pending += chunk;
          schedule();
        }
      } catch {
        if (controller.signal.aborted) {
          aborted = true;
        } else {
          failed = true;
        }
      } finally {
        if (frame !== null) {
          window.cancelAnimationFrame(frame);
          frame = null;
        }
        flush();

        if (abortRef.current === controller) {
          abortRef.current = null;
          generatingRef.current = false;
          setIsGenerating(false);
        }
      }

      // An empty completion (e.g. reasoning-only) should be retryable, not blank.
      if (!aborted && !failed && fullText.trim().length === 0) {
        failed = true;
      }

      const nextStatus: MessageStatus = aborted
        ? "stopped"
        : failed
          ? "error"
          : "done";

      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, status: nextStatus }
            : message,
        ),
      );

      if (
        !failed &&
        !aborted &&
        fullText.trim().length > 0 &&
        !titledChatsRef.current.has(chatId)
      ) {
        titledChatsRef.current.add(chatId);
        const generated = await fetchChatTitle(userText, fullText);
        const title = generated ? cleanTitle(generated) : "";
        const firstUser = messagesRef.current.find(
          (message) => message.role === "user",
        );

        // Do not let a slow title request overwrite a title after the first
        // user message has been edited.
        if (title && firstUser?.content.trim() === userText.trim()) {
          setChats((current) =>
            current.map((chat) =>
              chat.id === chatId ? { ...chat, title } : chat,
            ),
          );
        }
      }
    },
    [],
  );

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || generatingRef.current) return false;

      const isNewChat = activeChatId === null;
      const chatId = activeChatId ?? createId();
      const assistantId = createId();
      const now = Date.now();

      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: trimmed,
        status: "done",
        feedback: null,
        createdAt: now,
      };
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        feedback: null,
        createdAt: now,
      };
      const userApiMessage: ChatApiMessage = { role: "user", content: trimmed };

      const upstream = [...toApiMessages(messages), userApiMessage];

      if (isNewChat) {
        const fallbackTitle = cleanTitle(trimmed) || "New chat";
        setChats((current) => [
          {
            id: chatId,
            title: fallbackTitle,
            pinned: false,
            archived: false,
          },
          ...current,
        ]);
        setActiveChatId(chatId);
      }

      setMessages((current) => [...current, userMessage, assistantMessage]);

      void run({ chatId, assistantId, upstream, userText: trimmed });
      return true;
    },
    [activeChatId, messages, run],
  );

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const retryMessage = useCallback(
    (messageId: string) => {
      if (generatingRef.current) return;

      const current = messagesRef.current;
      const index = current.findIndex((message) => message.id === messageId);
      if (index < 0) return;

      const target = current[index];
      if (target.role !== "assistant" || target.status === "streaming") return;
      if (!activeChatId) return;

      let userIndex = index - 1;
      while (userIndex >= 0 && current[userIndex].role !== "user") {
        userIndex -= 1;
      }
      if (userIndex < 0) return;

      const upstream = toApiMessages(current.slice(0, userIndex + 1));
      const userText = current[userIndex].content;

      // Regenerate in place; later turns are invalidated by the new answer.
      setMessages([
        ...current.slice(0, index),
        {
          ...target,
          content: "",
          status: "streaming",
          feedback: null,
          createdAt: Date.now(),
        },
      ]);

      void run({ chatId: activeChatId, assistantId: messageId, upstream, userText });
    },
    [activeChatId, run],
  );

  const editMessage = useCallback(
    (messageId: string, rawText: string) => {
      // Editing always interrupts any live stream first.
      abortRef.current?.abort();
      if (generatingRef.current || !activeChatId) return;

      const trimmed = rawText.trim();
      if (!trimmed) return;

      const current = messagesRef.current;
      const index = current.findIndex((message) => message.id === messageId);
      if (index < 0) return;

      const target = current[index];
      if (target.role !== "user" || target.content === trimmed) return;

      const updated: ChatMessage = {
        ...target,
        content: trimmed,
        status: "done",
        feedback: null,
      };
      const prefix = current.slice(0, index);
      const next = [...prefix, updated];
      const upstream = toApiMessages(next);
      if (upstream.length === 0) return;

      const assistantId = createId();
      const assistant: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        feedback: null,
        createdAt: Date.now(),
      };

      // Replace the edited turn in place, drop every later turn, and answer
      // again from this point. The existing chat title is intentionally kept.
      setMessages([...next, assistant]);
      void run({
        chatId: activeChatId,
        assistantId,
        upstream,
        userText: trimmed,
      });
    },
    [activeChatId, run],
  );

  const retryFromUserMessage = useCallback(
    (messageId: string) => {
      // Retrying a user turn also interrupts any live stream first.
      abortRef.current?.abort();
      if (generatingRef.current || !activeChatId) return;

      const current = messagesRef.current;
      const index = current.findIndex((message) => message.id === messageId);
      if (index < 0) return;

      const target = current[index];
      if (target.role !== "user" || !target.content.trim()) return;

      const prefix = current.slice(0, index + 1);
      const upstream = toApiMessages(prefix);
      if (upstream.length === 0) return;

      const assistantId = createId();
      const assistant: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        feedback: null,
        createdAt: Date.now(),
      };

      // Drop every later turn and regenerate the reply for this user message.
      setMessages([...prefix, assistant]);
      void run({
        chatId: activeChatId,
        assistantId,
        upstream,
        userText: target.content,
      });
    },
    [activeChatId, run],
  );

  const startNewChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setActiveChatId(null);
  }, []);

  const renameChat = useCallback((chatId: string, rawTitle: string) => {
    const title = cleanTitle(rawTitle);
    if (!title) return;
    setChats((current) =>
      current.map((chat) => (chat.id === chatId ? { ...chat, title } : chat)),
    );
  }, []);

  const togglePin = useCallback((chatId: string) => {
    setChats((current) =>
      current.map((chat) =>
        chat.id === chatId ? { ...chat, pinned: !chat.pinned } : chat,
      ),
    );
  }, []);

  const archiveChat = useCallback(
    (chatId: string) => {
      setChats((current) =>
        current.map((chat) =>
          chat.id === chatId ? { ...chat, archived: true } : chat,
        ),
      );
      if (activeChatId === chatId) {
        abortRef.current?.abort();
        setMessages([]);
        setActiveChatId(null);
      }
    },
    [activeChatId],
  );

  const deleteChat = useCallback(
    (chatId: string) => {
      setChats((current) => current.filter((chat) => chat.id !== chatId));
      if (activeChatId === chatId) {
        abortRef.current?.abort();
        setMessages([]);
        setActiveChatId(null);
      }
    },
    [activeChatId],
  );

  const setFeedback = useCallback(
    (messageId: string, feedback: MessageFeedback) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? { ...message, feedback } : message,
        ),
      );
    },
    [],
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      chats,
      activeChatId,
      messages,
      isGenerating,
      sendMessage,
      stopGenerating,
      retryMessage,
      editMessage,
      retryFromUserMessage,
      startNewChat,
      renameChat,
      togglePin,
      archiveChat,
      deleteChat,
      setFeedback,
    }),
    [
      chats,
      activeChatId,
      messages,
      isGenerating,
      sendMessage,
      stopGenerating,
      retryMessage,
      editMessage,
      retryFromUserMessage,
      startNewChat,
      renameChat,
      togglePin,
      archiveChat,
      deleteChat,
      setFeedback,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used inside ChatProvider");
  }
  return context;
}
