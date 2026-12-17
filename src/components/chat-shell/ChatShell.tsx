"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useChat } from "@/components/chat/ChatProvider";
import { ConfirmDeleteDialog } from "@/components/chat/ConfirmDeleteDialog";
import { Thread } from "@/components/chat/Thread";
import { Composer } from "@/components/composer/Composer";
import { EmptyState } from "@/components/empty-state/EmptyState";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { ChatTitleMenu } from "@/components/topbar/ChatTitleMenu";
import { ModelPicker } from "@/components/topbar/ModelPicker";
import { Topbar } from "@/components/topbar/Topbar";
import { ACCOUNT } from "@/lib/mock-data";
import { DEFAULT_MODEL_ID, MODELS, getModel } from "@/lib/models";

type RenameTarget = {
  chatId: string;
  source: "topbar" | "sidebar";
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * App shell: sidebar (expanded + rail), topbar, empty state, thread. Chat state
 * lives in ChatProvider, mounted once by the shared `(chat)` layout, so moving
 * between `/` and `/c/[id]` never remounts the tree or interrupts a stream.
 */
export function ChatShell() {
  return <ChatShellInner />;
}

function ChatShellInner() {
  const {
    chats,
    activeChatId,
    messages,
    isGenerating,
    generatingChatIds,
    isLoading,
    storageNotice,
    sendMessage,
    stopGenerating,
    retryMessage,
    editMessage,
    retryFromUserMessage,
    startNewChat: resetChat,
    openChat,
    renameChat,
    togglePin,
    archiveChat,
    deleteChat,
    setFeedback,
  } = useChat();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [renaming, setRenaming] = useState<RenameTarget | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [dockHeight, setDockHeight] = useState(0);

  const dockRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerHistoryPushedRef = useRef(false);
  const pendingDrawerActionRef = useRef<(() => void) | null>(null);

  const hasMessages = messages.length > 0;
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const deleteTarget = deleteTargetId
    ? (chats.find((chat) => chat.id === deleteTargetId) ?? null)
    : null;
  const modelName = getModel(modelId).name;

  const closeMobileNav = useCallback((afterClose?: () => void) => {
    setMobileNavOpen(false);
    if (drawerHistoryPushedRef.current) {
      drawerHistoryPushedRef.current = false;
      pendingDrawerActionRef.current = afterClose ?? null;
      window.history.back();
    } else {
      afterClose?.();
    }
  }, []);

  // The drawer pushes a same-URL history entry so a phone back gesture closes
  // the drawer first instead of leaving the chat. Actions selected from the
  // drawer run after that sentinel entry is popped.
  useEffect(() => {
    const handlePopState = () => {
      if (drawerHistoryPushedRef.current) {
        drawerHistoryPushedRef.current = false;
        setMobileNavOpen(false);
        return;
      }
      const action = pendingDrawerActionRef.current;
      if (action) {
        pendingDrawerActionRef.current = null;
        action();
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openMobileNav = () => {
    if (mobileNavOpen) return;
    try {
      window.history.pushState(
        { ...(window.history.state ?? {}), __nfMobileDrawer: true },
        "",
        window.location.href,
      );
      drawerHistoryPushedRef.current = true;
    } catch {
      drawerHistoryPushedRef.current = false;
    }
    setMobileNavOpen(true);
  };

  // Track the visual viewport on phones so the docked composer stays above the
  // on-screen keyboard (iOS Safari) and Android Chrome resizes via the viewport
  // meta tag. Desktop keeps the CSS 100dvh fallback.
  useEffect(() => {
    const vv = window.visualViewport;
    const media = window.matchMedia("(max-width: 767.98px)");
    const root = document.documentElement;

    const update = () => {
      if (!media.matches || !vv) {
        root.style.removeProperty("--nf-app-height");
        root.style.removeProperty("--nf-app-top");
        return;
      }
      root.style.setProperty("--nf-app-height", `${vv.height}px`);
      root.style.setProperty("--nf-app-top", `${vv.offsetTop}px`);
    };

    update();
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", update);
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      vv?.removeEventListener("resize", update);
      vv?.removeEventListener("scroll", update);
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      root.style.removeProperty("--nf-app-height");
      root.style.removeProperty("--nf-app-top");
    };
  }, []);

  // Leaving the phone breakpoint closes the drawer and removes its history entry.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) closeMobileNav();
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [closeMobileNav]);

  // Focus trap, Escape close and focus restoration while the drawer is open.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;

    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusables = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.getClientRects().length > 0);

    (focusables()[0] ?? drawer).focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileNav();
        return;
      }

      if (event.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) {
        event.preventDefault();
        drawer.focus({ preventScroll: true });
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      const index = active ? list.indexOf(active) : -1;

      if (event.shiftKey) {
        if (index <= 0) {
          event.preventDefault();
          list[list.length - 1]?.focus();
        }
      } else if (index === -1 || index === list.length - 1) {
        event.preventDefault();
        list[0]?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previous?.focus({ preventScroll: true });
    };
  }, [mobileNavOpen, closeMobileNav]);

  // Measure the docked disclaimer + composer so the thread can reserve exactly
  // that much space (plus clearance) below the last line of text.
  useEffect(() => {
    if (!hasMessages) return;
    const node = dockRef.current;
    if (!node) return;

    const update = () => setDockHeight(node.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMessages]);

  // Ctrl+Shift+S toggles the sidebar (design/screens/01-chat-shell.md §13).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        setSidebarCollapsed((current) => !current);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleSidebar = () => setSidebarCollapsed((current) => !current);

  const performStartNewChat = () => {
    resetChat();
    setInput("");
    setRenaming(null);
  };

  const startNewChat = () => {
    if (mobileNavOpen) {
      closeMobileNav(performStartNewChat);
    } else {
      performStartNewChat();
    }
  };

  const performSelectChat = (chatId: string) => {
    if (chatId === activeChatId) return;
    setInput("");
    setRenaming(null);
    openChat(chatId);
  };

  const selectChat = (chatId: string) => {
    if (mobileNavOpen) {
      closeMobileNav(() => performSelectChat(chatId));
    } else {
      performSelectChat(chatId);
    }
  };

  const requestDelete = (chatId: string) => {
    if (mobileNavOpen) closeMobileNav();
    setDeleteTargetId(chatId);
  };

  const submitMessage = () => {
    if (sendMessage(input)) setInput("");
  };

  const commitRename = (chatId: string, title: string) => {
    renameChat(chatId, title);
    setRenaming(null);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;
    deleteChat(deleteTargetId);
    setDeleteTargetId(null);
    setRenaming(null);
  };

  const sidebarProps = {
    chats,
    activeChatId,
    generatingChatIds,
    renamingChatId: renaming?.source === "sidebar" ? renaming.chatId : null,
    account: ACCOUNT,
    searchOpen,
    searchQuery,
    onSearchOpenChange: setSearchOpen,
    onSearchQueryChange: setSearchQuery,
    onNewChat: startNewChat,
    onOpenChat: selectChat,
    onRenameStart: (chatId: string) =>
      setRenaming({ chatId, source: "sidebar" as const }),
    onRenameCommit: commitRename,
    onRenameCancel: () => setRenaming(null),
    onTogglePin: togglePin,
    onArchive: (chatId: string) => {
      archiveChat(chatId);
      setRenaming(null);
    },
    onDelete: requestDelete,
  };

  const composer = (
    <Composer
      value={input}
      onChange={setInput}
      onSubmit={submitMessage}
      thinking={thinking}
      onThinkingChange={setThinking}
      isGenerating={isGenerating}
      onStop={stopGenerating}
    />
  );

  return (
    <div className="app-shell flex w-full overflow-hidden bg-bg text-text">
      <Sidebar
        variant="desktop"
        collapsed={sidebarCollapsed}
        {...sidebarProps}
        onToggleSidebar={toggleSidebar}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenNav={openMobileNav}
          navOpen={mobileNavOpen}
          menuButtonRef={menuButtonRef}
          left={
            activeChat && hasMessages ? (
              <ChatTitleMenu
                chat={activeChat}
                modelName={modelName}
                renaming={
                  renaming?.chatId === activeChat.id &&
                  renaming.source === "topbar"
                }
                onRenameStart={() =>
                  setRenaming({ chatId: activeChat.id, source: "topbar" })
                }
                onRenameCommit={(title) => commitRename(activeChat.id, title)}
                onRenameCancel={() => setRenaming(null)}
                onTogglePin={() => togglePin(activeChat.id)}
                onArchive={() => {
                  archiveChat(activeChat.id);
                  setRenaming(null);
                }}
                onDelete={() => requestDelete(activeChat.id)}
              />
            ) : (
              <ModelPicker
                models={MODELS}
                value={modelId}
                onChange={setModelId}
              />
            )
          }
        />

        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden outline-none">
          {storageNotice ? (
            <p
              role="status"
              className="shrink-0 px-4 py-1 text-center text-[12px] leading-4 text-muted"
            >
              Chats won&apos;t be saved on this device.
            </p>
          ) : null}

          {isLoading ? (
            <ChatLoading />
          ) : hasMessages ? (
            <>
              <Thread
                messages={messages}
                bottomInset={dockHeight}
                isGenerating={isGenerating}
                onRetry={retryMessage}
                onFeedback={setFeedback}
                onEditMessage={editMessage}
                onRetryFromUser={retryFromUserMessage}
              />

              <div
                ref={dockRef}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
              >
                <div
                  aria-hidden
                  className="h-6 bg-gradient-to-t from-bg to-transparent"
                />
                <div
                  className="pointer-events-auto bg-bg pb-4"
                  style={{
                    paddingBottom:
                      "calc(1rem + env(safe-area-inset-bottom, 0px))",
                  }}
                >
                  <div
                    className="mx-auto w-full max-w-[var(--thread-max)] px-4"
                    style={{
                      paddingLeft:
                        "max(1rem, env(safe-area-inset-left, 0px))",
                      paddingRight:
                        "max(1rem, env(safe-area-inset-right, 0px))",
                    }}
                  >
                    <p className="mb-2 text-center text-[12px] leading-4 text-muted">
                      NeuraFlix can make mistakes. Check important info.
                    </p>
                    {composer}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <EmptyState composer={composer} />
          )}
        </main>
      </div>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-bg/80"
            onClick={() => closeMobileNav()}
          />
          <div
            ref={drawerRef}
            id="mobile-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Chat sidebar"
            tabIndex={-1}
            className="absolute inset-y-0 left-0 flex outline-none"
          >
            <Sidebar
              variant="drawer"
              collapsed={false}
              {...sidebarProps}
              onToggleSidebar={() => closeMobileNav()}
            />
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <ConfirmDeleteDialog
          title={deleteTarget.title}
          onCancel={() => setDeleteTargetId(null)}
          onConfirm={confirmDelete}
        />
      ) : null}
    </div>
  );
}

function ChatLoading() {
  return (
    <div
      role="status"
      aria-label="Loading chat"
      className="flex min-h-0 flex-1 items-center justify-center"
    >
      <span className="streaming-dot h-3 w-3 rounded-full bg-text" />
    </div>
  );
}
