/**
 * Development-only fallback used by /api/chat when LLM_API_KEY is missing.
 * Streams plain text chunks, like the real upstream, so the UI behaves normally.
 */
const DEMO_REPLY = [
  "This is a demo response because no LLM_API_KEY is configured in development.",
  "",
  "Streaming, Stop, retries and chat titles are wired exactly as they are for the real model.",
  "Add LLM_BASE_URL, LLM_API_KEY and LLM_MODEL to .env.local and restart the dev server to talk to your router.",
].join("\n");

export type MockStreamOptions = {
  signal?: AbortSignal;
};

export async function* mockStream(
  options: MockStreamOptions = {},
): AsyncGenerator<string> {
  const chunks = DEMO_REPLY.match(/\S+\s*/g) ?? [DEMO_REPLY];

  for (const chunk of chunks) {
    if (options.signal?.aborted) return;
    await new Promise((resolve) => setTimeout(resolve, 18));
    yield chunk;
  }
}
