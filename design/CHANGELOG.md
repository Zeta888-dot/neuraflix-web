Real backend: POST /api/chat (SSE upstream → plain-text stream), POST /api/title (short title, 204 on failure); env LLM_BASE_URL, LLM_API_KEY, LLM_MODEL; keys never reach the client, never log/body/header dumps.
Chat route: validate { messages } (user/assistant, string content), keep last 20 / ~30k chars, prepend src/lib/server/systemPrompt.ts, forward request.signal, ignore delta.reasoning_content, generic errors; missing key in dev → mock fallback, prod → 500 "Server is not configured".
Client: streamChat generator, Stop abort with status: "stopped" preserving partial text, error status with muted line + Retry, no raw server text, title after first reply in a new chat via cleanTitle, exclude error/empty messages upstream.
models.ts: only NeuraFlix Chat; Think toggle stays UI-only; no console.log; .env* ignored and .env.example present; add Backend section to AGENTS.md.
Run npm run build and npm run lint at the end, then STOP.
Existing design rules still apply: tokens only, accent sparingly, Phosphor icons via @/components/icons, dir="auto" for Urdu/Khowar, follow design/screens/00-overrides.md then screenshots/specs, no ChatGPT branding.
Decisions
Repo had no ChatProvider/mockStream/thread, so after the user said "i dont know do what you think is best" I added a lean working thread (messages, streaming, Stop, error+Retry, title) instead of the full §9 polish.
Accept both LLM_MODEL and LLM_MODEL_CHAT because .env.local uses the latter (checked names only, never printed values).
Title route uses 256 max_tokens: 20 returned finish_reason: "length" with empty content due to a hidden reasoning pass.
Removed export const runtime = "nodejs": Next 16 cacheComponents rejects it; Node.js is the default runtime.
Retry is shown only on the last message; an empty successful completion is treated as an error so Retry is available.
Kept server-side mockStream for the dev fallback; kept two accent exceptions (::selection, logo dot).
Work State
Completed
Shell: sidebar expanded + rail, topbar, empty state, composer, attach menu, tooltips, model picker, focus fixes, brand assets/favicon.
Backend: api/chat, api/title, systemPrompt.ts, mockStream.ts; real SSE stream verified live (chat text received).
Client: chatApi.ts, ChatProvider, lean Thread, composer Stop button, error/Retry, title updates, single-model models.ts.
Live UI test: real reply streamed, transient 502 showed Retry, retry succeeded, sidebar title updated via /api/title.
AGENTS.md Backend section, .env.example filled, .gitignore !.env.example; npm run lint clean and npm run build passes (routes dynamic).
Active
(none)
Blocked
(none)
Next Move
Wait for user direction before further feature work.
Likely next: full §9 thread polish (action row, message overflow menu, FAB, disclaimer placement, code blocks, sidebar generating spinner) and §7 chat actions dropdown; chat list items/More buttons are still inert.
If requested, reconsider the 256-token title cap or the remaining accent exceptions (confirm logo dot first).
Relevant Files
src/app/api/chat/route.ts: SSE validation/parsing, limits, abort forwarding, dev mock fallback.
src/app/api/title/route.ts: title generation, 256-token cap, 204 failures.
src/components/chat/ChatProvider.tsx: chat state, statuses, streaming, Stop, Retry, title update.
src/lib/chatApi.ts: streamChat, fetchChatTitle.
src/components/chat/Thread.tsx: lean thread rendering, auto-scroll, error line.
src/components/chat-shell/ChatShell.tsx: provider wiring, empty state vs thread, docked composer.
src/components/composer/Composer.tsx: pill/multiline layout, Send/Stop slot.
src/lib/models.ts: single model entry.
src/lib/mockStream.ts + src/lib/server/systemPrompt.ts: dev fallback, system prompt.
AGENTS.md + .env.example: backend env/routes documentation, placeholders.
design/screens/01-chat-shell.md + design/screens/00-overrides.md: remaining thread/menu specs and overrides.
src/app/globals.css: tokens, focus rules, composer grid, chat fade.
Important Context
.env.local uses LLM_MODEL_CHAT; no edit needed, but LLM_MODEL is the canonical name.
npm run build/lint pass; all changes are uncommitted (shell/backend/design files untracked or modified).
Dev server is running at http://localhost:3000; a second next dev refuses to start while it is alive.
Live 502s are upstream transient; the UI correctly shows Retry, and retry clears the error.
The thread is functional but visually minimal: raw markdown text, no action row/FAB/code blocks; sidebar chat selection/More buttons remain inert.
No key value was read or printed; server routes read env only via process.env; client has no NEXT_PUBLIC_ usage.
next dev re-adds Next.js agent blocks to AGENTS.md; they are already present.
Thread polish is complete. Streaming, Stop, Retry, error handling, and title generation still use the existing pipeline.

Files changed

New:

src/components/chat/Markdown.tsx
src/components/chat/CodeBlock.tsx
src/components/chat/MessageActions.tsx
src/components/chat/MessageMenu.tsx
src/components/chat/ChatActionsMenu.tsx
src/components/chat/ConfirmDeleteDialog.tsx
src/components/topbar/ChatTitleMenu.tsx
src/components/ui/RenameInput.tsx
src/lib/useCopy.ts
src/lib/formatTime.ts
Modified:

src/app/globals.css
src/components/chat/ChatProvider.tsx
src/components/chat/Thread.tsx
src/components/chat-shell/ChatShell.tsx
src/components/sidebar/Sidebar.tsx
src/components/sidebar/ChatListItem.tsx
src/components/ui/Menu.tsx (viewport-fixed menu support for sidebar/message menus)
src/components/icons/index.ts
src/lib/mock-data.ts
Skipped per instructions

Chat menu: Lock, Share, Move to project.
Message actions: Read aloud, Share, Branch in new chat.
Code blocks: Run button.
Verified: markdown, code highlighting/copy/word-wrap, action row feedback, message menu, chat menu shortcuts, topbar/sidebar rename, pin ordering, archive hiding, delete confirmation + empty state, auto-scroll/FAB behavior, and stopped-message actions.

npm run lint and npm run build both pass.