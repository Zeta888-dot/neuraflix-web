# NeuraFlix — Changelog

## Project state

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 (tokens via `@theme` in `src/app/globals.css`). Dark-only UI with lime accent; Inter via `next/font`, Noto Nastaliq Urdu for RTL. No UI component library; Phosphor icons only, re-exported from `src/components/icons/index.ts`. No hardcoded hex outside `globals.css`.

**Routes:**
- `/` — new chat (empty state) in the shared chat shell; a record is created on first send.
- `/c/[id]` — persisted chat thread; unknown ids redirect to `/`.
- `/dev/markdown` — dev-only markdown fixture and streaming simulator (404 in production).
- `POST /api/chat` — OpenAI-compatible streaming proxy; validates history, keeps last 20 messages / ~30k chars, prepends `src/lib/server/systemPrompt.ts`, re-streams only `choices[0].delta.content`, forwards `request.signal`, dev-only mock fallback.
- `POST /api/title` — short non-streaming chat title (`{ title }` after `cleanTitle`); any failure returns 204.

**Main components:**
- `src/components/chat-shell/ChatShell.tsx` — layout and composer/dock wiring.
- `src/components/chat/ChatProvider.tsx` — chat state, streaming runs, routing sync, persistence.
- `src/lib/storage/*` — `ChatStore` interface and IndexedDB implementation (`idb`).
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

## 2026-12-17 — Phase: Chat persistence

**Changed**
- Added IndexedDB-backed chat storage (`idb`, DB `neuraflix-chat` v1; `chats` + `messages` with a `chatId` index) behind the `ChatStore` interface (`listChats`, `getChat`, `getMessages`, `putChat`, `putMessage`, `replaceMessages`, `deleteChat`). Only `src/lib/storage/indexedDbStore.ts` imports `idb`.
- Added shared `(chat)` layout with `/` (new chat) and `/c/[id]` (persisted thread). `/` creates a record on first send, then soft-navigates to `/c/[id]` without remounting the provider or interrupting the stream. Pages report their route id through `ChatRouteReporter`, keeping `ChatProvider`/`ChatShell` outside route Suspense. Unknown `/c/[id]` ids redirect to `/`; refresh and direct links reload from IndexedDB.
- `ChatProvider` persists sends, assistant replies (streaming writes throttled to at most one per second, plus a final write on done/stop/error), edits, retries (including truncated history), generated titles, renames, pins, archives, deletes (chat + messages), and thumbs feedback. Loaded `streaming` messages are normalized to `stopped` with partial text kept. Runs are tracked per chat: switching chats does not interrupt them, a stream always writes to its originating chat, and deleting that chat aborts it. Only sends/edits/retries bump `updatedAt`; the sidebar sorts pinned first then `updatedAt`, and hides archived chats while keeping their records.
- Loading shows a neutral loader (no empty-state flash). If IndexedDB is unavailable or a write fails, chat continues in memory and shows one muted notice. Removed seeded chats from `src/lib/mock-data.ts`; account data remains.
- Corrected the `AGENTS.md` `/api/title` note to `max_tokens: 256` (with the hidden-reasoning explanation).
- Browser-verified (all pass): refresh mid-stream keeps partial text and loads message as `stopped`; switching chats mid-stream keeps writing to the originating chat and reattaches on return; deleting the active chat returns to `/` and removes chat + messages (also verified deleting a streaming chat aborts with no orphaned rows); editing an old message then refreshing keeps the edited text and regenerated reply with later turns removed; opening an unknown `/c/` id redirects to `/`. `npm run lint` and `npm run build` pass.

**Files touched**
- `package.json`, `package-lock.json`
- `src/lib/storage/types.ts` (new), `indexedDbStore.ts` (new), `index.ts` (new)
- `src/app/(chat)/layout.tsx` (new), `src/app/(chat)/page.tsx` (new), `src/app/(chat)/c/[id]/page.tsx` (new)
- `src/app/page.tsx` (deleted)
- `src/components/chat/ChatRouteReporter.tsx` (new)
- `src/components/chat/ChatProvider.tsx`
- `src/components/chat-shell/ChatShell.tsx`
- `src/components/sidebar/Sidebar.tsx`, `ChatListItem.tsx`
- `src/components/chat/ChatActionsMenu.tsx`
- `src/components/topbar/ChatTitleMenu.tsx`
- `src/lib/mock-data.ts`
- `AGENTS.md`
- `design/CHANGELOG.md`

**Known issues / notes**
- Chats live in this browser profile's IndexedDB; clearing site data removes them. Sync, accounts, search, export, and an archived-chats view remain out of scope.
- Under `cacheComponents`, runtime URL data must be inside `<Suspense>`; route ids are reported from pages instead of `usePathname()` in the shared shell so the provider and live streams are never remounted by route transitions.
- IndexedDB schema is version 1; future changes must bump `DB_VERSION` and add an upgrade migration.

## 2026-12-17 — Phase: Mobile responsive (<768px)

**Changed**
- Mobile cutover is strictly below 768px (`max-width: 767.98px` / Tailwind `max-md:`), so desktop at 768px and above is unchanged. Added Next `viewport` export (`viewportFit: "cover"`, `interactiveWidget: "resizes-content"`), visualViewport height/offset sync to `--nf-app-height` / `--nf-app-top`, and a fixed `.app-shell` sized to the visual viewport only below 768px. Safe-area insets applied to topbar, drawer/sidebar header and footer, composer dock, empty state, and thread gutters.
- Mobile navigation: desktop sidebar and rail are hidden below 768px. A topbar menu button (`List`) opens a left overlay drawer with scrim (`role="dialog"`, `aria-modal="true"`). It closes on scrim tap, Escape, chat selection, New chat, back gesture, and crossing the 768px breakpoint, with a Tab/Shift+Tab focus trap and focus restoration to the menu button. The drawer pushes a same-URL history sentinel so browser back closes it first; chat selection/New chat run after that entry is popped. Delete from the drawer closes it and opens the confirmation dialog above the scrim.
- Mobile layout follows `design/screenshots/mobile/`: empty state docks the composer at the bottom with the headline centered above it; active chat docks the disclaimer + composer above the safe area; compact composer hides the Think text pill (Thinking remains reachable in the Plus menu); user bubbles cap at 85%; thread gutters respect safe areas.
- Touch/coarse-pointer behavior: added `useIsTouchDevice` (`(hover: none), (pointer: coarse)`). On touch, Enter inserts a newline in both `Composer` and `UserMessageEditor`, while the Send button submits. Textareas stay 16px; search and rename inputs become 16px on mobile. Global rules enforce 44px minimum targets for buttons, menu rows, inputs and textareas under `(max-width: 767.98px), (hover: none), (pointer: coarse)`; hover-revealed user actions and chat item option buttons stay visible and tappable; mobile chat titles fade under the always-visible options button.
- Menus and tooltips: `Menu` now supports fixed viewport-clamped positioning using visualViewport bounds, plus `positionRef`/`matchWidth` for the attach menu anchored to the composer; box sizes use transform-independent offsets, constrained menus scroll internally, and focus waits until the fixed menu is positioned and visible. Model picker and topbar chat actions use fixed menus. `Tooltip` portals to `document.body` with fixed clamped placement and briefly shows on touch `pointerdown`. The delete dialog is constrained to viewport height and raised above the drawer.
- Code blocks and tables already scrolled internally; verified on mobile that their wrappers scroll while page-level width stays at 320px (including RTL Urdu content).
- Browser-verified in headless Edge with mobile touch emulation at 320x568, 390x844, 768x1024 (fine + coarse pointer), and 1280x800. Passes: drawer open/close on scrim/tap/Escape/chat select/New chat/back sentinel; focus trap and restoration; touch Enter newline + Send in composer and message editor; Think reachable via Plus menu; visible controls >=44px across empty, thread, RTL, and drawer states; touch tooltip reachable and auto-hides; model/topbar/attach/message/chat-item menus and delete dialog stay inside viewport at 320px; tables/code scroll internally with no page-level horizontal scroll at 320px; simulated visualViewport height shrink keeps shell and composer visible; 768px keeps desktop layout (260px sidebar, no menu button) while coarse-pointer sizing applies; 1280px desktop unchanged (260px sidebar, 52px rail toggle, 56px topbar, 768px thread/composer, centered composer, hover reveals, desktop tooltip, Enter sends). `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass.

**Files touched**
- `src/app/layout.tsx`, `src/app/globals.css`
- `src/lib/useIsTouchDevice.ts` (new)
- `src/components/chat-shell/ChatShell.tsx`
- `src/components/topbar/Topbar.tsx`, `ChatTitleMenu.tsx`, `ModelPicker.tsx`
- `src/components/sidebar/Sidebar.tsx`, `ChatListItem.tsx`
- `src/components/composer/Composer.tsx`, `AttachMenu.tsx`
- `src/components/chat/Thread.tsx`, `UserMessageEditor.tsx`, `ChatActionsMenu.tsx`, `ConfirmDeleteDialog.tsx`
- `src/components/empty-state/EmptyState.tsx`
- `src/components/ui/Menu.tsx`, `Tooltip.tsx`, `RenameInput.tsx`
- `src/components/icons/index.ts`
- `design/CHANGELOG.md`

**Known issues / notes**
- Real-device iOS Safari and Android Chrome behavior could not be verified without hardware: keyboard resizing/insets, notch/home-indicator safe areas, and OS back gestures were verified through viewport meta tags, simulated visualViewport resize and `history.back()` in headless Edge. A quick check on a real phone is still recommended.
- Desktop layout/behavior was checked with computed geometry and interactions at 768px/1280px, not a pixel diff against a saved pre-change screenshot.
- Voice mode and dictation remain UI stubs; sync/accounts remain out of scope. Chat persistence behavior is unchanged.
