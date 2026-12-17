import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  ChatMessage,
  ChatStore,
  ChatSummary,
  StoredMessage,
} from "./types";

const DB_NAME = "neuraflix-chat";
/** Bump together with the upgrade migration below. */
const DB_VERSION = 1;

interface NeuraflixDB extends DBSchema {
  chats: {
    key: string;
    value: ChatSummary;
  };
  messages: {
    key: string;
    value: StoredMessage;
    indexes: {
      chatId: string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<NeuraflixDB>> | null = null;

function getDb(): Promise<IDBPDatabase<NeuraflixDB>> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is unavailable"));
  }

  if (!dbPromise) {
    dbPromise = openDB<NeuraflixDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("chats")) {
          db.createObjectStore("chats", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("messages")) {
          const messages = db.createObjectStore("messages", { keyPath: "id" });
          messages.createIndex("chatId", "chatId");
        }
      },
    });
  }

  return dbPromise;
}

function toChatMessage(row: StoredMessage): ChatMessage {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    status: row.status,
    feedback: row.feedback,
    createdAt: row.createdAt,
  };
}

function byCreatedAt(a: ChatMessage, b: ChatMessage): number {
  if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
  // Older rows may share a timestamp; keep the user turn before its reply.
  if (a.role === b.role) return 0;
  return a.role === "user" ? -1 : 1;
}

class IndexedDbChatStore implements ChatStore {
  async listChats(): Promise<ChatSummary[]> {
    const db = await getDb();
    return db.getAll("chats");
  }

  async getChat(id: string): Promise<ChatSummary | null> {
    const db = await getDb();
    const chat = await db.get("chats", id);
    return chat ?? null;
  }

  async getMessages(chatId: string): Promise<ChatMessage[]> {
    const db = await getDb();
    const rows = await db.getAllFromIndex("messages", "chatId", chatId);
    return rows.map(toChatMessage).sort(byCreatedAt);
  }

  async putChat(chat: ChatSummary): Promise<void> {
    const db = await getDb();
    await db.put("chats", chat);
  }

  async putMessage(chatId: string, message: ChatMessage): Promise<void> {
    const db = await getDb();
    await db.put("messages", { ...message, chatId });
  }

  async replaceMessages(
    chatId: string,
    messages: ChatMessage[],
  ): Promise<void> {
    const db = await getDb();
    const tx = db.transaction("messages", "readwrite");
    const store = tx.objectStore("messages");
    const keys = await store.index("chatId").getAllKeys(chatId);

    await Promise.all(keys.map((key) => store.delete(key)));
    await Promise.all(
      messages.map((message) => store.put({ ...message, chatId })),
    );
    await tx.done;
  }

  async deleteChat(id: string): Promise<void> {
    const db = await getDb();
    const tx = db.transaction(["chats", "messages"], "readwrite");
    const chats = tx.objectStore("chats");
    const messages = tx.objectStore("messages");

    await chats.delete(id);
    const keys = await messages.index("chatId").getAllKeys(id);
    await Promise.all(keys.map((key) => messages.delete(key)));
    await tx.done;
  }
}

export function createIndexedDbChatStore(): ChatStore {
  return new IndexedDbChatStore();
}
