import { mockStream } from "@/lib/mockStream";
import { SYSTEM_PROMPT } from "@/lib/server/systemPrompt";

const MAX_MESSAGES = 20;
const MAX_TOTAL_CHARS = 30_000;
const UPSTREAM_ERROR = "The model is unavailable right now.";

const TEXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
} as const;

type ChatRole = "user" | "assistant";

type ChatInputMessage = {
  role: ChatRole;
  content: string;
};

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

/**
 * Validates the request body. Returns null when anything is malformed, so the
 * caller can answer with a generic 400 and never echo request data.
 */
function parseMessages(body: unknown): ChatInputMessage[] | null {
  if (typeof body !== "object" || body === null) return null;

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) return null;

  const messages: ChatInputMessage[] = [];

  for (const entry of rawMessages) {
    if (typeof entry !== "object" || entry === null) return null;

    const role = (entry as { role?: unknown }).role;
    const content = (entry as { content?: unknown }).content;

    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;
    if (content.trim().length === 0) continue;

    messages.push({ role, content });
  }

  return messages.length > 0 ? messages : null;
}

/** Keeps the last 20 messages and trims the oldest until the char cap fits. */
function capHistory(messages: ChatInputMessage[]): ChatInputMessage[] {
  const recent = messages.slice(-MAX_MESSAGES);
  let total = recent.reduce((sum, message) => sum + message.content.length, 0);
  let start = 0;

  while (start < recent.length - 1 && total > MAX_TOTAL_CHARS) {
    total -= recent[start].content.length;
    start += 1;
  }

  const capped = recent.slice(start);
  if (capped.length === 1 && capped[0].content.length > MAX_TOTAL_CHARS) {
    return [
      {
        ...capped[0],
        content: capped[0].content.slice(-MAX_TOTAL_CHARS),
      },
    ];
  }

  return capped;
}

/**
 * Extracts only visible delta text from one SSE data payload. Reasoning deltas
 * are deliberately ignored; malformed payloads are skipped.
 */
function extractContent(payload: string): string | null {
  try {
    const event = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: unknown } }>;
    };
    const content = event.choices?.[0]?.delta?.content;
    return typeof content === "string" && content.length > 0 ? content : null;
  } catch {
    return null;
  }
}

/** Rewrites the upstream SSE stream as plain text. */
function createForwardStream(
  source: ReadableStream<Uint8Array>,
): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let finished = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        while (!finished) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let lineEnd = buffer.indexOf("\n");
          while (lineEnd !== -1) {
            const rawLine = buffer.slice(0, lineEnd);
            buffer = buffer.slice(lineEnd + 1);
            const line = rawLine.endsWith("\r")
              ? rawLine.slice(0, -1)
              : rawLine;

            if (line.startsWith("data:")) {
              const payload = line.slice(5).trim();
              if (payload === "[DONE]") {
                finished = true;
                break;
              }
              if (payload) {
                const content = extractContent(payload);
                if (content) controller.enqueue(encoder.encode(content));
              }
            }

            lineEnd = buffer.indexOf("\n");
          }
        }

        // A final event may arrive without a trailing newline.
        const tail = buffer.trim();
        if (!finished && tail.startsWith("data:")) {
          const payload = tail.slice(5).trim();
          if (payload && payload !== "[DONE]") {
            const content = extractContent(payload);
            if (content) controller.enqueue(encoder.encode(content));
          }
        }

        controller.close();
      } catch {
        // Client disconnected (Stop) or the upstream stream broke.
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // Reader already released.
        }
      }
    },
    cancel() {
      void reader.cancel().catch(() => {});
    },
  });
}

function createMockResponse(): Response {
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of mockStream()) {
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();
      } catch {
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      }
    },
  });

  return new Response(stream, { headers: TEXT_HEADERS });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "Invalid request");
  }

  const parsed = parseMessages(body);
  if (!parsed) return jsonError(400, "Invalid request");

  const history = capHistory(parsed);
  const baseUrl = process.env.LLM_BASE_URL?.trim();
  const apiKey = process.env.LLM_API_KEY?.trim();
  const model =
    process.env.LLM_MODEL?.trim() || process.env.LLM_MODEL_CHAT?.trim();

  if (!baseUrl || !model) {
    return jsonError(500, "Server is not configured");
  }

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      return jsonError(500, "Server is not configured");
    }
    return createMockResponse();
  }

  let upstream: Response;
  try {
    upstream = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history,
          ],
          stream: true,
        }),
        signal: request.signal,
        cache: "no-store",
      },
    );
  } catch {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }
    return new Response(UPSTREAM_ERROR, {
      status: 502,
      headers: TEXT_HEADERS,
    });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(UPSTREAM_ERROR, {
      status: upstream.ok ? 502 : upstream.status,
      headers: TEXT_HEADERS,
    });
  }

  return new Response(createForwardStream(upstream.body), {
    headers: TEXT_HEADERS,
  });
}
