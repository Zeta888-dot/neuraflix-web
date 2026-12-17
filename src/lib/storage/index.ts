import { createIndexedDbChatStore } from "./indexedDbStore";
import type { ChatStore } from "./types";

export type {
  ChatMessage,
  ChatRole,
  ChatStore,
  ChatSummary,
  MessageFeedback,
  MessageStatus,
  StoredMessage,
} from "./types";

/**
 * Storage entry point. Swap this factory for a remote-backed store later;
 * nothing outside `src/lib/storage/` imports IndexedDB or `idb`.
 */
export function createChatStore(): ChatStore {
  return createIndexedDbChatStore();
}
