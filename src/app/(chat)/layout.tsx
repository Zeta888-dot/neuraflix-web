import { ChatProvider } from "@/components/chat/ChatProvider";
import { ChatShell } from "@/components/chat-shell/ChatShell";
import type { ReactNode } from "react";

/**
 * Shared shell for `/` and `/c/[id]`. ChatProvider and ChatShell live in this
 * layout (not in the pages), so navigating between routes preserves open state,
 * the active thread, and any live stream. Pages only report their route id.
 */
export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <ChatProvider>
      <ChatShell />
      {children}
    </ChatProvider>
  );
}
