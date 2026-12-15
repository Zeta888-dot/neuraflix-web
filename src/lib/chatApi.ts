export type ChatRole = "user" | "assistant";

export type ChatApiMessage = {
  role: ChatRole;
  content: string;
};

export class ChatRequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Chat request failed");
    this.name = "ChatRequestError";
    this.status = status;
  }
}

/**
 * Streams the assistant reply from /api/chat as plain text chunks.
 * The server holds the API key; this module never sees it.
 */
export async function* streamChat(
  messages: ChatApiMessage[],
  options: { signal?: AbortSignal } = {},
): AsyncGenerator<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal: options.signal,
  });

  if (!response.ok || !response.body) {
    throw new ChatRequestError(response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      if (chunk) yield chunk;
    }

    const tail = decoder.decode();
    if (tail) yield tail;
  } finally {
    reader.releaseLock();
  }
}

/**
 * Requests a short title for a new chat. Returns null when the route fails
 * (204 / offline) so the caller keeps its fallback title.
 */
export async function fetchChatTitle(
  userText: string,
  assistantText: string,
): Promise<string | null> {
  try {
    const response = await fetch("/api/title", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userText, assistantText }),
    });

    if (response.status !== 200) return null;

    const data = (await response.json().catch(() => null)) as {
      title?: unknown;
    } | null;

    return typeof data?.title === "string" ? data.title : null;
  } catch {
    return null;
  }
}
