"use client";

import { useEffect } from "react";
import { useChat } from "./ChatProvider";

/**
 * Each route renders one of these. Reporting the id from the page (instead of
 * reading `usePathname()` in the shell) keeps ChatProvider and ChatShell out of
 * the route's Suspense boundary, so moving between `/` and `/c/[id]` never
 * remounts the provider or aborts a live stream.
 */
export function ChatRouteReporter({ chatId }: { chatId: string | null }) {
  const { setRouteChatId } = useChat();

  useEffect(() => {
    setRouteChatId(chatId);
  }, [chatId, setRouteChatId]);

  return null;
}
