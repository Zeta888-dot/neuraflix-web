import { cleanTitle } from "@/lib/cleanTitle";

const MAX_INPUT_CHARS = 2_000;
/**
 * The router may spend tokens on a hidden reasoning pass before the title, so
 * 20 tokens can end the completion with no content. The 3-6 word instruction
 * still keeps the answer short.
 */
const MAX_TITLE_TOKENS = 256;
const TITLE_PROMPT =
  "Write a 3 to 6 word title for this chat. No quotes, no trailing punctuation. Same language as the user.";

function noContent() {
  return new Response(null, { status: 204 });
}

export async function POST(request: Request) {
  const baseUrl = process.env.LLM_BASE_URL?.trim();
  const apiKey = process.env.LLM_API_KEY?.trim();
  const model =
    process.env.LLM_MODEL?.trim() || process.env.LLM_MODEL_CHAT?.trim();

  if (!baseUrl || !apiKey || !model) return noContent();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noContent();
  }

  if (typeof body !== "object" || body === null) return noContent();

  const rawUserText = (body as { userText?: unknown }).userText;
  const rawAssistantText = (body as { assistantText?: unknown }).assistantText;

  if (typeof rawUserText !== "string") return noContent();

  const userText = rawUserText.trim().slice(0, MAX_INPUT_CHARS);
  if (!userText) return noContent();

  const assistantText =
    typeof rawAssistantText === "string"
      ? rawAssistantText.trim().slice(0, MAX_INPUT_CHARS)
      : "";

  const prompt = [
    "User message:",
    userText,
    ...(assistantText ? ["", "Assistant reply:", assistantText] : []),
  ].join("\n");

  try {
    const upstream = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: TITLE_PROMPT },
            { role: "user", content: prompt },
          ],
          max_tokens: MAX_TITLE_TOKENS,
          stream: false,
        }),
        signal: request.signal,
        cache: "no-store",
      },
    );

    if (!upstream.ok) return noContent();

    const data = (await upstream.json().catch(() => null)) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    } | null;

    const rawTitle = data?.choices?.[0]?.message?.content;
    if (typeof rawTitle !== "string") return noContent();

    const title = cleanTitle(rawTitle);
    if (!title) return noContent();

    return Response.json({ title });
  } catch {
    return noContent();
  }
}
