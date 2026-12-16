# NeuraFlix — Changelog

## Project state

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 (tokens via `@theme` in `src/app/globals.css`). Dark-only UI with lime accent; Inter via `next/font`, Noto Nastaliq Urdu for RTL. No UI component library; Phosphor icons only, re-exported from `src/components/icons/index.ts`. No hardcoded hex outside `globals.css`.

**Routes:**
- `/` — chat app shell (sidebar, topbar, empty state, thread, docked composer).
- `/dev/markdown` — dev-only markdown fixture and streaming simulator (404 in production).
- `POST /api/chat` — OpenAI-compatible streaming proxy; validates history, keeps last 20 messages / ~30k chars, prepends `src/lib/server/systemPrompt.ts`, re-streams only `choices[0].delta.content`, forwards `request.signal`, dev-only mock fallback.
- `POST /api/title` — short non-streaming chat title (`{ title }` after `cleanTitle`); any failure returns 204.

**Main components:**
- `src/components/chat-shell/ChatShell.tsx` — layout and composer/dock wiring.
- `src/components/sidebar/*` — expanded sidebar, collapsed rail, chat list item, account row.
- `src/components/topbar/*` — topbar, model picker, chat title menu.
- `src/components/composer/*` — composer, attach menu.
- `src/components/chat/*` — `ChatProvider`, `Thread`, `Markdown`, `CodeBlock`, `MessageActions`, `MessageMenu`, `ChatActionsMenu`, `ConfirmDeleteDialog`, `UserMessageActions`, `UserMessageEditor`.
- `src/components/empty-state/EmptyState.tsx`.
- `src/components/ui/*` — `Menu`, `MenuItem`, `Tooltip`, `IconButton`, `RenameInput`.
- `src/components/brand/*` — `NeuraFlixMark`, `NeuraFlixLogo`.

**Env var names (values never recorded):** `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` (falls back to `LLM_MODEL_CHAT`). Server-only, never `NEXT_PUBLIC_`.

## 2026-12-15 — Phase: Shell

Built the app shell from `design/screens/00-overrides.md` and `01-chat-shell.md`: sidebar expanded + collapsed rail, topbar, empty state, composer (single-row pill and multiline two-row grid, auto-grow), attach menu, Think toggle, mic stub, send/stop button, tooltips, model picker, focus fixes, favicon. Tokens and layout dimensions live in `src/app/globals.css`; accent usage kept narrow.

## 2026-12-15 — Phase: Brand / logo

Added the NeuraFlix mark and lockup: `NeuraFlixMark` built from `design/brand/neuraflix-mark.svg` (arcs follow `currentColor`, dot uses `--accent`), `NeuraFlixLogo` (mark + "NeuraFlix" wordmark), `public/brand/` SVG assets, and `src/app/icon.svg` favicon. Branding/copy override rules applied (no ChatGPT/OpenAI naming).

## 2026-12-15 — Phase: Backend streaming

Real backend replacing mock responses: `POST /api/chat` (SSE upstream → plain-text stream), `POST /api/title` (title generation, 204 on failure), `src/lib/server/systemPrompt.ts`, `src/lib/mockStream.ts` dev fallback, `src/lib/chatApi.ts`, and `ChatProvider` streaming state. Stop aborts upstream and keeps partial text (`status: "stopped"`); errors show a muted Retry line; title fetched after the first reply via `cleanTitle`; error/empty messages excluded upstream. Missing key in dev falls back to mock; missing config returns 500 `{ error: "Server is not configured" }`. `export const runtime` omitted because Next 16 `cacheComponents` rejects it. Never log request bodies or forward upstream error bodies/headers. Live SSE verified; transient 502 showed Retry and retry succeeded; sidebar title updated via `/api/title`.

## 2026-12-16 — Phase: Thread polish

Full thread surface: assistant markdown with `remark-gfm` + `rehype-highlight`, custom `CodeBlock` (header with language label, word-wrap toggle, Copy, no Run button), action row (Copy, thumbs up/down, Retry, More), message overflow menu, chat actions dropdown (Rename, Pin, Archive, Delete), delete confirmation dialog, inline topbar/sidebar rename, thread auto-scroll with 200px scroll-to-bottom FAB, streaming pulse dot, sidebar active-chat spinner. Skipped per instructions: Lock, Share, Move to project, Read aloud, Branch in new chat, Run.

## 2026-12-16 — Phase: Markdown fixes

Tightened assistant markdown rendering: `Markdown.tsx` component overrides for headings, lists, task lists, tables, quotes, links, images, inline code; streaming guard that holds an unfinished trailing table/list as plain text until a blank line arrives (open fences still render as code immediately); long URL/list wrapping and table-cell break rules; table horizontal scroll wrapper; highlight.js class map to dark tokens (no theme import); `dir="auto"` on text blocks for Urdu/Khowar. Added dev-only `/dev/markdown` fixture with streaming simulator to exercise the markdown surface.

## 2026-12-16 — Phase: User message actions

Added hover/focus action row under user messages (`UserMessageActions`: Copy, Edit, Retry) and inline `UserMessageEditor`. `ChatProvider` gained `editMessage` (truncates history and regenerates from the edited message, keeping the chat title) and `retryFromUserMessage`. Actions stay hidden while generating.

## 2026-12-16 — Voice waveform stub, nested code fences, code font weight

**Changed**
- Composer primary button: empty input now shows the `Waveform` icon ("Voice mode") on the same 40px accent circle as send (`bg-accent` / `text-accent-fg`), text present shows `ArrowUp` send, generating shows `Stop`. Icons are stacked in a fixed 40×40 button and crossfade in 100ms with no size jump. `onVoiceMode` is optional and a no-op stub with a TODO; mic/dictation button unchanged.
- Added `src/lib/normalizeFences.ts`: `normalizeFences(text)` scans line by line and widens markdown-ish outer fences (`markdown`, `md`, `text`, `txt`) to `max(4, widest inner backtick run + 1)` (never shrinking an existing outer fence), tracking nested fences by depth, ignoring fence-like lines indented 4+ spaces, and handling unclosed outer blocks while streaming. Other fences are untouched. Applied in `Markdown.tsx` via `useMemo` before `splitStreamingContent`/react-markdown; stored message content and whole-message Copy are unchanged.
- Added `/dev/markdown` fixture cases: markdown block with one nested bash block, markdown block with two nested blocks (bash + json), an intentionally still-streaming/unclosed outer markdown block, and a normal python block.
- Added the system prompt sentence: "When you show markdown that itself contains code fences, wrap it in a fence of four backticks."
- Code font weight/stack: added `--font-mono-stack: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace` and mapped `--font-mono` to it; set `font-family` + `font-synthesis: none` on `code`, `kbd`, `pre`, `samp`. `.hljs span` is 400; `.hljs .hljs-section` is 600; `.hljs .hljs-strong` inherits; `.hljs .hljs-emphasis` stays normal style. Verified in the browser on `/dev/markdown`: all code bodies and `.hljs` spans compute to 400 except `.hljs-section` (600), strong/emphasis compute 400 normal, `fontFamily` matches the new stack, and `fontSynthesis` is `none`. Nested fences render inside the outer code block.
- Updated `design/screens/00-overrides.md` §4: removed the disabled/muted send rule; documented waveform empty state, send/stop states, 100ms crossfade, and the voice-mode stub. Updated `AGENTS.md` Working style with the per-task changelog rule.

**Files touched**
- `src/components/composer/Composer.tsx`
- `src/components/icons/index.ts`
- `src/lib/normalizeFences.ts` (new)
- `src/components/chat/Markdown.tsx`
- `src/app/dev/markdown/fixture.ts`
- `src/lib/server/systemPrompt.ts`
- `src/app/globals.css`
- `design/screens/00-overrides.md`
- `AGENTS.md`
- `design/CHANGELOG.md`

**Known issues / notes**
- Voice mode is a UI stub only (`onVoiceMode` no-op); dictation is still a stub.
- The final `/dev/markdown` fixture block is intentionally unclosed, so full-fixture view ends inside an open code block; this exercises the streaming/unclosed path.
- `AGENTS.md` Backend still says `/api/title` uses `max_tokens: 20`; the code uses 256 because hidden reasoning tokens can otherwise return empty content. Left as-is.
- `npm run lint` and `npm run build` pass.
