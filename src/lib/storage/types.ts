/**
 * Persistence contracts. UI and ChatProvider import these types plus the
 * `createChatStore` factory; only the IndexedDB implementation imports `idb`,
 * so a remote store can replace it later without touching the app.
 */

export type MessageStatus = "streaming" | "done" | "error" | "stopped";
export type MessageFeedback = "up" | "down" | null;
export type ChatRole = "user" | "assistant";

export type ChatSummary = {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  status: MessageStatus;
  feedback: MessageFeedback;
  createdAt: number;
};

/** Stored messages add the owning chat id (the IndexedDB `chatId` index). */
export type StoredMessage = ChatMessage & {
  chatId: string;
};

export interface ChatStore {
  listChats(): Promise<ChatSummary[]>;
  getChat(id: string): Promise<ChatSummary | null>;
  getMessages(chatId: string): Promise<ChatMessage[]>;
  putChat(chat: ChatSummary): Promise<void>;
  putMessage(chatId: string, message: ChatMessage): Promise<void>;
  /** Replaces the whole message list for a chat (send / edit / retry). */
  replaceMessages(chatId: string, messages: ChatMessage[]): Promise<void>;
  /** Deletes the chat record and every message that belongs to it. */
  deleteChat(id: string): Promise<void>;
}
