# Overrides — READ FIRST (these win over every other spec file)

The other files in `design/screens/` were generated from ChatGPT screenshots. Apply the rules below
whenever they conflict with those files.

## 1. Branding and copy
- Product name is **NeuraFlix**. Never write "ChatGPT" or "OpenAI" anywhere.
- Wordmark: "NeuraFlix" (text for now, logo later).
- Composer placeholder: "Ask NeuraFlix"
- Disclaimer: "NeuraFlix can make mistakes. Check important info."
- Empty-state headline: "What are you working on today?"
- REMOVE: "Free offer" topbar link, "Claim offer" / upgrade CTA, all gift icons.
- Sidebar footer: avatar + name + plan label only (no CTA button).
- REMOVE connectors (Vercel, Picsart, GitHub) from the attach menu.

## 2. Color mapping (spec role -> our token)
| Spec role | Our token |
|---|---|
| surface-base | `bg-bg` |
| surface-raised | `bg-surface-2` |
| surface-overlay (menus, tooltips) | `bg-surface-2` + `border border-border` + shadow |
| surface-hover | `bg-white/5` |
| surface-active | `bg-white/10` |
| border-subtle | `border-border` |
| border-strong | `border-[#3a3a3a]` (only exception; add as token `--border-strong` in globals.css) |
| text-primary | `text-text` |
| text-secondary / text-tertiary | `text-muted` (tertiary: `text-muted/70`) |
| danger | `text-danger` |
| accent | `bg-accent` / `text-accent` |
| surface-inverse (composer primary button) | `bg-accent` with `text-accent-fg` icon |

Accent usage (strict): composer send/primary button, focus ring, "New chat" hover/active highlight,
Think toggle when active. Nothing else. Active chat item in sidebar stays NEUTRAL (`bg-white/10`).
Topbar has no accent element.

## 3. Dimensions
Define as CSS variables in `globals.css` and use them everywhere, never hardcode:
`--sidebar-w: 260px; --rail-w: 52px; --topbar-h: 56px; --thread-max: 768px;`
(The spec's 340/76/60 are likely inflated. Owner will verify against chatgpt.com and may change these.)
All other spacing/radius/type values from the spec are fine.

## 4. MVP scope
BUILD (phase 1):
- App shell, sidebar expanded + collapsed rail, topbar, empty state
- Sidebar: New chat, Search (input stub), chat list with states, account row
- Chat actions menu: Rename, Pin, Archive, Delete (with confirm modal)
- Thread: user bubble, assistant message, action row (Copy, Thumbs up, Thumbs down, Retry, More)
- Generating state (pulse dot, stop button), scroll-to-bottom FAB, disclaimer
- Code block: header with language, word-wrap toggle, Copy. NO Run button.
- Composer: auto-grow, Plus menu, Think toggle, mic button (stub), send/stop
- Plus menu rows: Add photos & files, Web search, Thinking only
- Tooltips, scrollbars, focus ring, motion as specced

SKIP for now: Lock, Move to project, Share, Library, Pinned rail item, Read aloud, Branch in new chat,
Deep research, Sketch, Create image, connectors, Temporary chat, responsive drawer
(do desktop first). Voice mode is a stub: the waveform button is a no-op for now.
Empty input => primary button shows the lime waveform icon (Voice mode) at send size;
text present => arrow-up send; generating => stop. Crossfade icons in 100ms, no size jump.

## 5. Icons
Phosphor only, via `@/components/icons`. Spec says "Lucide-like outline": use Phosphor `regular` weight.
Add any missing icon to `src/components/icons/index.ts` first.

## 6. Text direction
All message text, composer textarea and sidebar titles get `dir="auto"` (Urdu/Khowar support).