"use client";

import { useEffect, useRef, useState } from "react";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [renaming, setRenaming] = useState<RenameTarget | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [dockHeight, setDockHeight] = useState(0);

  const dockRef = useRef<HTMLDivElement>(null);
  const hasMessages = messages.length > 0;
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const deleteTarget = deleteTargetId
    ? (chats.find((chat) => chat.id === deleteTargetId) ?? null)
    : null;
  const modelName = getModel(modelId).name;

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

  const startNewChat = () => {
    resetChat();
    setInput("");
    setRenaming(null);
  };

  const selectChat = (chatId: string) => {
    if (chatId === activeChatId) return;
    setInput("");
    setRenaming(null);
    openChat(chatId);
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
    <div className="flex h-dvh w-full overflow-hidden bg-bg text-text">
      <Sidebar
        collapsed={sidebarCollapsed}
        chats={chats}
        activeChatId={activeChatId}
        generatingChatIds={generatingChatIds}
        renamingChatId={
          renaming?.source === "sidebar" ? renaming.chatId : null
        }
        account={ACCOUNT}
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        onSearchOpenChange={setSearchOpen}
        onSearchQueryChange={setSearchQuery}
        onToggleSidebar={toggleSidebar}
        onNewChat={startNewChat}
        onOpenChat={selectChat}
        onRenameStart={(chatId) =>
          setRenaming({ chatId, source: "sidebar" })
        }
        onRenameCommit={commitRename}
        onRenameCancel={() => setRenaming(null)}
        onTogglePin={togglePin}
        onArchive={(chatId) => {
          archiveChat(chatId);
          setRenaming(null);
        }}
        onDelete={setDeleteTargetId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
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
                onDelete={() => setDeleteTargetId(activeChat.id)}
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
                <div className="pointer-events-auto bg-bg pb-4">
                  <div className="mx-auto w-full max-w-[var(--thread-max)] px-4">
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
