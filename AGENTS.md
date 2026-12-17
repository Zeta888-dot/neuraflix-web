# NeuraFlix Web App â€” Agent Instructions

## What we are building
A chat interface web app for NeuraFlix (AI for low-resource regional languages like Khowar and Urdu).
Users expect ChatGPT / Claude style UX. Do NOT reinvent the wheel: same layout, same interactions.

## Source of truth for design
1. `DESIGN.md` (project root): design tokens only (typography, spacing, radii, etc. from chatgpt.com).
2. `design/screenshots/`: chatgpt.com reference screenshots, one per screen/state, numbered
   (01-empty-state, 02-chat-active, ...). Follow these for layout, sizes, spacing, hover/active states.
3. `design/screens/*.md`: build specs per screen. Read `design/screens/00-overrides.md` FIRST; it overrides everything else.

Before building any screen, look at its matching screenshot and match the structure closely.
If a screenshot is missing for something, follow the closest ChatGPT pattern and tell me.

ONLY the colors are overridden: instead of black/white we use black + lime green.
Do not copy ChatGPT logos, branding, or copy text. Use NeuraFlix naming.

## Color tokens (defined in `src/app/globals.css`)
Dark-only for now. Use Tailwind classes backed by tokens: `bg-bg`, `bg-surface`, `bg-surface-2`,
`border-border`, `text-text`, `text-muted`, `bg-accent`, `text-accent-fg`, `hover:bg-accent-hover`.

- bg #0a0a0a, surface #141414, surface-2 #1f1f1f, border #2a2a2a
- text #ececec, muted #9a9a9a
- accent #9bef5f (lime), text ON accent is always black (#000)

Rules:
- NEVER hardcode hex colors in components. Always use the tokens.
- Where a screenshot or DESIGN.md shows white/black/gray, map to the nearest token above.
- Accent is used sparingly: send button, primary CTA, New chat, active sidebar item, focus ring.
  Never for large surfaces or long text.
- User messages: neutral `surface-2` bubble. Assistant messages: no bubble, plain text on bg.
  Do NOT make chat bubbles green.

## Icons
- Phosphor Icons only (`@phosphor-icons/react`).
- Always import from `@/components/icons`, never directly from the package in components.
  If you need a new icon, add it to `src/components/icons/index.ts` first.
  (We will swap in custom icons later by changing only that file.)

## Language / RTL
- Support Urdu and Khowar text: use `dir="auto"` on message content and input.
- RTL text uses Noto Nastaliq Urdu with generous line height (see `globals.css`).

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS (v4, tokens via `@theme` in globals.css).
- No UI component library for now. Build components by hand.
- Backend: OpenAI-compatible router via server routes (see Backend below). The UI no longer uses fake responses; a dev-only mock covers a missing key.
- Set Inter as the font in `src/app/layout.tsx` (variable `--font-inter`).

## Backend
- Server-only env in `.env.local`: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` (falls back to `LLM_MODEL_CHAT` when that name is used). Never prefix with `NEXT_PUBLIC_`; the key must never reach client code or logs.
- `POST /api/chat` validates the history, keeps the last 20 messages / 30k chars, prepends the system prompt from `src/lib/server/systemPrompt.ts`, calls the router with `stream: true`, and re-streams only `choices[0].delta.content` as `text/plain`. `reasoning_content` is ignored. `request.signal` is forwarded so Stop aborts upstream. Missing key in development falls back to `src/lib/mockStream.ts`; missing config returns 500 `{ error: "Server is not configured" }`. `cacheComponents` forbids `export const runtime`, so these routes use the default Node.js runtime.
- `POST /api/title` makes a short non-streaming completion (`max_tokens: 256` because the router may spend tokens on a hidden reasoning pass before the 3–6 word title) and returns `{ title }` after `cleanTitle`. Any failure returns 204 and the client keeps its fallback title.
- Never forward upstream error bodies/headers or log request bodies.

## Working style
- Small, focused components under `src/components/`.
- When editing a file, output the complete updated file.
- Build one screen at a time, compare with its screenshot, then move on.
- After each feature, make sure `npm run build` passes.
- At the end of every task, append a dated entry to `design/CHANGELOG.md`
  (what changed, files touched, known issues).


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
