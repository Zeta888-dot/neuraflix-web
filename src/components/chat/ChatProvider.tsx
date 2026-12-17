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
import { useRouter } from "next/navigation";
import { fetchChatTitle, streamChat, type ChatApiMessage } from "@/lib/chatApi";
import { cleanTitle } from "@/lib/cleanTitle";
import {
  createChatStore,
  type ChatMessage,
  type ChatStore,
  type ChatSummary,
  type MessageFeedback,
  type MessageStatus,
} from "@/lib/storage";

export type { ChatMessage, MessageFeedback, MessageStatus } from "@/lib/storage";

type ChatContextValue = {
  chats: ChatSummary[];
  activeChatId: string | null;
  messages: ChatMessage[];
  /** True only when the active chat is streaming. */
  isGenerating: boolean;
  generatingChatIds: string[];
  isLoading: boolean;
  storageNotice: boolean;
  /** Called by each route's reporter; keeps the shell out of route Suspense. */
  setRouteChatId: (chatId: string | null) => void;
  sendMessage: (text: string) => boolean;
  stopGenerating: () => void;
  retryMessage: (messageId: string) => void;
  editMessage: (messageId: string, newText: string) => void;
  retryFromUserMessage: (messageId: string) => void;
  startNewChat: () => void;
  openChat: (chatId: string) => void;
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

type ChatProviderProps = {
  children: React.ReactNode;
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
      (message) =>
        message.status !== "error" && message.content.trim().length > 0,
    )
    .map((message) => ({ role: message.role, content: message.content }));
}

/** Strictly increasing timestamp, so user + assistant rows keep their order. */
function nextTimestamp(previous?: number): number {
  return Math.max(Date.now(), (previous ?? 0) + 1);
}

export function ChatProvider({ children }: ChatProviderProps) {
  const router = useRouter();

  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messagesByChat, setMessagesByChat] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [generatingChatIds, setGeneratingChatIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [storageNotice, setStorageNotice] = useState(false);
  const [ready, setReady] = useState(false);
  /** undefined until the current route reports its id. */
  const [routeChatId, setRouteChatId] = useState<string | null | undefined>(
    undefined,
  );

  const storeRef = useRef<ChatStore | null>(null);
  const storeBrokenRef = useRef(false);
  const chatsRef = useRef<ChatSummary[]>([]);
  const activeChatIdRef = useRef<string | null>(null);
  const messagesRef = useRef<Record<string, ChatMessage[]>>({});
  const runsRef = useRef<Map<string, AbortController>>(new Map());
  const titleRequestedRef = useRef<Set<string>>(new Set());
  const routeSeqRef = useRef(0);

  const markStorageBroken = useCallback(() => {
    storeBrokenRef.current = true;
    setStorageNotice(true);
  }, []);

  const getStore = useCallback((): ChatStore | null => {
    if (storeBrokenRef.current) return null;
    if (!storeRef.current) {
      try {
        storeRef.current = createChatStore();
      } catch {
        markStorageBroken();
        return null;
      }
    }
    return storeRef.current;
  }, [markStorageBroken]);

  const persist = useCallback(
    async (operation: (store: ChatStore) => Promise<void>) => {
      const store = getStore();
      if (!store) return;
      try {
        await operation(store);
      } catch {
        markStorageBroken();
      }
    },
    [getStore, markStorageBroken],
  );

  const commitChats = useCallback(
    (updater: (current: ChatSummary[]) => ChatSummary[]) => {
      const next = updater(chatsRef.current);
      chatsRef.current = next;
      setChats(next);
    },
    [],
  );

  const commitActiveChat = useCallback((chatId: string | null) => {
    activeChatIdRef.current = chatId;
    setActiveChatId(chatId);
  }, []);

  const commitMessages = useCallback(
    (chatId: string, updater: (current: ChatMessage[]) => ChatMessage[]) => {
      const nextMessages = updater(messagesRef.current[chatId] ?? []);
      const next = { ...messagesRef.current, [chatId]: nextMessages };
      messagesRef.current = next;
      setMessagesByChat(next);
    },
    [],
  );

  const bumpChatUpdatedAt = useCallback(
    (chatId: string) => {
      const chat = chatsRef.current.find((item) => item.id === chatId);
      if (!chat) return;
      const updated = { ...chat, updatedAt: nextTimestamp(chat.updatedAt) };
      commitChats((current) =>
        current.map((item) => (item.id === chatId ? updated : item)),
      );
      void persist((store) => store.putChat(updated));
    },
    [commitChats, persist],
  );

  /**
   * Loads chats once, then mirrors the URL into the active chat. Navigating
   * between `/` and `/c/[id]` keeps this provider mounted, so a live stream is
   * never interrupted by a route change.
   */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const store = getStore();
      let loaded: ChatSummary[] = [];
      if (store) {
        try {
          loaded = await store.listChats();
        } catch {
          markStorageBroken();
        }
      }
      if (cancelled) return;
      chatsRef.current = loaded;
      setChats(loaded);
      setReady(true);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [getStore, markStorageBroken]);

  const syncRoute = useCallback(
    async (chatId: string | null) => {
      const seq = ++routeSeqRef.current;

      if (chatId !== null) {
        const known = chatsRef.current.some((chat) => chat.id === chatId);
        if (!known) {
          commitActiveChat(null);
          setRouteChatId(null);
          setIsLoading(true);
          router.replace("/");
          return;
        }
      }

      if (chatId === activeChatIdRef.current) {
        if (chatId === null || messagesRef.current[chatId]) {
          setIsLoading(false);
          return;
        }
      }

      if (chatId === null) {
        commitActiveChat(null);
        setIsLoading(false);
        return;
      }

      commitActiveChat(chatId);

      if (messagesRef.current[chatId]) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const store = getStore();
      let loaded: ChatMessage[] = [];

      if (store) {
        try {
          loaded = await store.getMessages(chatId);
          let changed = false;
          loaded = loaded.map((message) => {
            if (message.status !== "streaming") return message;
            changed = true;
            return { ...message, status: "stopped" as const };
          });
          if (changed) {
            void persist((s) => s.replaceMessages(chatId, loaded));
          }
        } catch {
          markStorageBroken();
        }
      }

      // A newer navigation won; discard this result.
      if (seq !== routeSeqRef.current) return;

      const next = { ...messagesRef.current, [chatId]: loaded };
      messagesRef.current = next;
      setMessagesByChat(next);
      setIsLoading(false);
    },
    [
      commitActiveChat,
      getStore,
      markStorageBroken,
      persist,
      router,
      setRouteChatId,
    ],
  );

  useEffect(() => {
    if (!ready || routeChatId === undefined) return;
    // Defer past the effect so state only updates from an async callback.
    const timer = window.setTimeout(() => {
      void syncRoute(routeChatId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ready, routeChatId, syncRoute]);

  const run = useCallback(
    async ({ chatId, assistantId, upstream, userText }: RunOptions) => {
      if (runsRef.current.has(chatId)) return;

      const controller = new AbortController();
      runsRef.current.set(chatId, controller);
      setGeneratingChatIds(Array.from(runsRef.current.keys()));

      const chatExists = () =>
        chatsRef.current.some((chat) => chat.id === chatId);
      const getAssistant = () =>
        (messagesRef.current[chatId] ?? []).find(
          (message) => message.id === assistantId,
        );

      let fullText = "";
      let failed = false;
      let aborted = false;
      let pending = "";
      let frame: number | null = null;
      let saveTimer: number | null = null;
      let lastSave = Date.now();

      const saveAssistant = () => {
        if (!chatExists()) return;
        const assistant = getAssistant();
        if (!assistant) return;
        void persist((store) => store.putMessage(chatId, assistant));
      };

      // Streaming writes are throttled to at most one per second; the final
      // status always gets its own save below.
      const scheduleSave = () => {
        const elapsed = Date.now() - lastSave;
        if (elapsed >= 1000) {
          lastSave = Date.now();
          saveAssistant();
          return;
        }
        if (saveTimer === null) {
          saveTimer = window.setTimeout(() => {
            saveTimer = null;
            lastSave = Date.now();
            saveAssistant();
          }, 1000 - elapsed);
        }
      };

      const flush = () => {
        frame = null;
        if (!pending) return;
        const text = pending;
        pending = "";
        fullText += text;
        if (!chatExists()) return;
        commitMessages(chatId, (messages) =>
          messages.map((message) =>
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
          scheduleSave();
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

        if (saveTimer !== null) {
          window.clearTimeout(saveTimer);
          saveTimer = null;
        }

        // Edit / retry / delete may have replaced this run already.
        if (runsRef.current.get(chatId) === controller) {
          runsRef.current.delete(chatId);
          setGeneratingChatIds(Array.from(runsRef.current.keys()));
        }
      }

      if (!chatExists()) return;

      // An empty completion (e.g. reasoning-only) should be retryable, not blank.
      if (!aborted && !failed && fullText.trim().length === 0) {
        failed = true;
      }

      const nextStatus: MessageStatus = aborted
        ? "stopped"
        : failed
          ? "error"
          : "done";

      commitMessages(chatId, (messages) =>
        messages.map((message) =>
          message.id === assistantId
            ? { ...message, status: nextStatus }
            : message,
        ),
      );

      const assistant = getAssistant();
      if (assistant) {
        void persist((store) => store.putMessage(chatId, assistant));
      }

      if (
        !failed &&
        !aborted &&
        fullText.trim().length > 0 &&
        !titleRequestedRef.current.has(chatId)
      ) {
        titleRequestedRef.current.add(chatId);
        const generated = await fetchChatTitle(userText, fullText);
        const title = generated ? cleanTitle(generated) : "";
        if (!title || !chatExists()) return;

        const firstUser = (messagesRef.current[chatId] ?? []).find(
          (message) => message.role === "user",
        );
        // Do not let a slow title request overwrite an edited first message.
        if (firstUser?.content.trim() !== userText.trim()) return;

        const chat = chatsRef.current.find((item) => item.id === chatId);
        if (!chat) return;
        const updated = { ...chat, title };
        commitChats((current) =>
          current.map((item) => (item.id === chatId ? updated : item)),
        );
        void persist((store) => store.putChat(updated));
      }
    },
    [commitChats, commitMessages, persist],
  );

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return false;

      const currentActiveId = activeChatIdRef.current;
      const isNewChat = currentActiveId === null;
      const chatId = currentActiveId ?? createId();

      if (runsRef.current.has(chatId)) return false;

      const existing = chatsRef.current.find((chat) => chat.id === chatId);
      if (!isNewChat && !existing) return false;

      const currentMessages = messagesRef.current[chatId] ?? [];
      const lastMessage = currentMessages[currentMessages.length - 1];
      const userCreatedAt = nextTimestamp(lastMessage?.createdAt);
      const assistantCreatedAt = userCreatedAt + 1;
      const assistantId = createId();
      const now = Date.now();

      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: trimmed,
        status: "done",
        feedback: null,
        createdAt: userCreatedAt,
      };
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        feedback: null,
        createdAt: assistantCreatedAt,
      };
      const upstream = [
        ...toApiMessages(currentMessages),
        { role: "user" as const, content: trimmed },
      ];

      if (isNewChat) {
        const fallbackTitle = cleanTitle(trimmed) || "New chat";
        const chat: ChatSummary = {
          id: chatId,
          title: fallbackTitle,
          pinned: false,
          archived: false,
          createdAt: now,
          updatedAt: now,
        };
        commitChats((current) => [chat, ...current]);
        void persist((store) => store.putChat(chat));
        commitActiveChat(chatId);
        setRouteChatId(chatId);
        if (routeChatId !== chatId) router.replace(`/c/${chatId}`);
      } else if (existing) {
        const updated = { ...existing, updatedAt: nextTimestamp(existing.updatedAt) };
        commitChats((current) =>
          current.map((chat) => (chat.id === chatId ? updated : chat)),
        );
        void persist((store) => store.putChat(updated));
      }

      const nextMessages = [...currentMessages, userMessage, assistantMessage];
      commitMessages(chatId, () => nextMessages);
      void persist((store) => store.replaceMessages(chatId, nextMessages));

      void run({ chatId, assistantId, upstream, userText: trimmed });
      return true;
    },
    [
      commitActiveChat,
      commitChats,
      commitMessages,
      persist,
      routeChatId,
      router,
      run,
      setRouteChatId,
    ],
  );

  const stopGenerating = useCallback(() => {
    const chatId = activeChatIdRef.current;
    if (chatId) runsRef.current.get(chatId)?.abort();
  }, []);

  const retryMessage = useCallback(
    (messageId: string) => {
      const chatId = activeChatIdRef.current;
      if (!chatId || runsRef.current.has(chatId)) return;

      const current = messagesRef.current[chatId] ?? [];
      const index = current.findIndex((message) => message.id === messageId);
      if (index < 0) return;

      const target = current[index];
      if (target.role !== "assistant" || target.status === "streaming") return;

      let userIndex = index - 1;
      while (userIndex >= 0 && current[userIndex].role !== "user") {
        userIndex -= 1;
      }
      if (userIndex < 0) return;

      const upstream = toApiMessages(current.slice(0, userIndex + 1));
      const userText = current[userIndex].content;
      const createdAt = nextTimestamp(current[index - 1]?.createdAt);

      // Regenerate in place; later turns are invalidated by the new answer.
      const nextMessages = [
        ...current.slice(0, index),
        {
          ...target,
          content: "",
          status: "streaming" as const,
          feedback: null,
          createdAt,
        },
      ];

      commitMessages(chatId, () => nextMessages);
      bumpChatUpdatedAt(chatId);
      void persist((store) => store.replaceMessages(chatId, nextMessages));
      void run({ chatId, assistantId: messageId, upstream, userText });
    },
    [bumpChatUpdatedAt, commitMessages, persist, run],
  );

  const editMessage = useCallback(
    (messageId: string, rawText: string) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      // Editing always interrupts the stream for this chat, then regenerates.
      const controller = runsRef.current.get(chatId);
      if (controller) {
        controller.abort();
        runsRef.current.delete(chatId);
        setGeneratingChatIds(Array.from(runsRef.current.keys()));
      }

      const trimmed = rawText.trim();
      if (!trimmed) return;

      const current = messagesRef.current[chatId] ?? [];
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
      const prefix = [...current.slice(0, index), updated];
      const upstream = toApiMessages(prefix);
      if (upstream.length === 0) return;

      const assistantId = createId();
      const assistant: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        feedback: null,
        createdAt: nextTimestamp(updated.createdAt),
      };
      const nextMessages = [...prefix, assistant];

      commitMessages(chatId, () => nextMessages);
      bumpChatUpdatedAt(chatId);
      void persist((store) => store.replaceMessages(chatId, nextMessages));
      void run({ chatId, assistantId, upstream, userText: trimmed });
    },
    [bumpChatUpdatedAt, commitMessages, persist, run],
  );

  const retryFromUserMessage = useCallback(
    (messageId: string) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      const controller = runsRef.current.get(chatId);
      if (controller) {
        controller.abort();
        runsRef.current.delete(chatId);
        setGeneratingChatIds(Array.from(runsRef.current.keys()));
      }

      const current = messagesRef.current[chatId] ?? [];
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
        createdAt: nextTimestamp(target.createdAt),
      };
      const nextMessages = [...prefix, assistant];

      commitMessages(chatId, () => nextMessages);
      bumpChatUpdatedAt(chatId);
      void persist((store) => store.replaceMessages(chatId, nextMessages));
      void run({
        chatId,
        assistantId,
        upstream,
        userText: target.content,
      });
    },
    [bumpChatUpdatedAt, commitMessages, persist, run],
  );

  const startNewChat = useCallback(() => {
    commitActiveChat(null);
    setRouteChatId(null);
    setIsLoading(false);
    if (routeChatId !== null) router.push("/");
  }, [commitActiveChat, routeChatId, router, setRouteChatId]);

  const openChat = useCallback(
    (chatId: string) => {
      if (chatId === activeChatIdRef.current && routeChatId === chatId) return;

      if (routeChatId === chatId) {
        void syncRoute(chatId);
        return;
      }

      commitActiveChat(chatId);
      setRouteChatId(chatId);
      if (!messagesRef.current[chatId]) setIsLoading(true);
      router.push(`/c/${chatId}`);
    },
    [commitActiveChat, routeChatId, router, setRouteChatId, syncRoute],
  );

  const renameChat = useCallback(
    (chatId: string, rawTitle: string) => {
      const title = cleanTitle(rawTitle);
      if (!title) return;

      const chat = chatsRef.current.find((item) => item.id === chatId);
      if (!chat || chat.title === title) return;

      const updated = { ...chat, title };
      commitChats((current) =>
        current.map((item) => (item.id === chatId ? updated : item)),
      );
      void persist((store) => store.putChat(updated));
    },
    [commitChats, persist],
  );

  const togglePin = useCallback(
    (chatId: string) => {
      const chat = chatsRef.current.find((item) => item.id === chatId);
      if (!chat) return;

      const updated = { ...chat, pinned: !chat.pinned };
      commitChats((current) =>
        current.map((item) => (item.id === chatId ? updated : item)),
      );
      void persist((store) => store.putChat(updated));
    },
    [commitChats, persist],
  );

  const archiveChat = useCallback(
    (chatId: string) => {
      const chat = chatsRef.current.find((item) => item.id === chatId);
      if (!chat) return;

      const updated = { ...chat, archived: true };
      commitChats((current) =>
        current.map((item) => (item.id === chatId ? updated : item)),
      );
      void persist((store) => store.putChat(updated));

      // Archiving keeps the record and any live stream; only deletion aborts.
      if (activeChatIdRef.current === chatId) {
        commitActiveChat(null);
        setRouteChatId(null);
        setIsLoading(false);
        router.replace("/");
      }
    },
    [commitActiveChat, commitChats, persist, router, setRouteChatId],
  );

  const deleteChat = useCallback(
    (chatId: string) => {
      const exists = chatsRef.current.some((chat) => chat.id === chatId);
      if (!exists) return;

      // Remove from memory first so the aborted run cannot write it back.
      commitChats((current) => current.filter((chat) => chat.id !== chatId));

      const controller = runsRef.current.get(chatId);
      if (controller) {
        controller.abort();
        runsRef.current.delete(chatId);
        setGeneratingChatIds(Array.from(runsRef.current.keys()));
      }

      const nextMessages = { ...messagesRef.current };
      delete nextMessages[chatId];
      messagesRef.current = nextMessages;
      setMessagesByChat(nextMessages);

      void persist((store) => store.deleteChat(chatId));

      if (activeChatIdRef.current === chatId) {
        commitActiveChat(null);
        setRouteChatId(null);
        setIsLoading(false);
        router.replace("/");
      }
    },
    [commitActiveChat, commitChats, persist, router, setRouteChatId],
  );

  const setFeedback = useCallback(
    (messageId: string, feedback: MessageFeedback) => {
      const chatId = activeChatIdRef.current;
      if (!chatId) return;

      const current = messagesRef.current[chatId] ?? [];
      const target = current.find((message) => message.id === messageId);
      if (!target) return;

      const updated: ChatMessage = { ...target, feedback };
      commitMessages(chatId, (messages) =>
        messages.map((message) =>
          message.id === messageId ? updated : message,
        ),
      );
      void persist((store) => store.putMessage(chatId, updated));
    },
    [commitMessages, persist],
  );

  const sortedChats = useMemo(
    () =>
      [...chats].sort(
        (a, b) =>
          Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt,
      ),
    [chats],
  );

  const messages = useMemo(
    () => (activeChatId ? (messagesByChat[activeChatId] ?? []) : []),
    [activeChatId, messagesByChat],
  );

  const isGenerating = activeChatId
    ? generatingChatIds.includes(activeChatId)
    : false;

  const value = useMemo<ChatContextValue>(
    () => ({
      chats: sortedChats,
      activeChatId,
      messages,
      isGenerating,
      generatingChatIds,
      isLoading,
      storageNotice,
      setRouteChatId,
      sendMessage,
      stopGenerating,
      retryMessage,
      editMessage,
      retryFromUserMessage,
      startNewChat,
      openChat,
      renameChat,
      togglePin,
      archiveChat,
      deleteChat,
      setFeedback,
    }),
    [
      sortedChats,
      activeChatId,
      messages,
      isGenerating,
      generatingChatIds,
      isLoading,
      storageNotice,
      setRouteChatId,
      sendMessage,
      stopGenerating,
      retryMessage,
      editMessage,
      retryFromUserMessage,
      startNewChat,
      openChat,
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
