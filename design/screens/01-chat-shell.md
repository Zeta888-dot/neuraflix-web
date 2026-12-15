# NeuraFlix Chat UI — Build Spec

**Reference:** 9 screenshots (ChatGPT desktop, dark theme). All values normalized to **1× CSS px** — captures were taken at ~1.5× scale, measurements divided and rounded to a 4px grid. Tolerance ±2px. Colors omitted; token roles named semantically (`surface-*`, `text-*`, `border-*`, `accent`, `danger`) for your mapping.

---

## 1. Layout Shell

```
┌──────────┬────────────────────────────────────┐
│ Sidebar  │ Topbar (60px, fixed)               │
│ 340px /  ├────────────────────────────────────┤
│ 76px     │ Thread (scroll, max-w 768 centered)│
│          ├────────────────────────────────────┤
│          │ Disclaimer + Composer (docked)     │
└──────────┴────────────────────────────────────┘
```

| Property | Value |
|---|---|
| Sidebar width, expanded | `340px` |
| Sidebar width, collapsed rail | `76px` |
| Width transition | `200ms ease`, animates `width` only; main reflows |
| Sidebar border | `1px` right, `border-subtle` |
| Topbar height | `60px` |
| Thread column | `max-width: 768px`, centered in remaining space |
| Thread side padding | `16px` min |
| Composer column | same `768px`, aligned to thread |
| App height | `100dvh`, no page scroll — only thread + sidebar list scroll |

**Z-index:** thread `0` · scroll-FAB `10` · topbar/composer `20` · sidebar `30` · dropdowns/popovers `40` · tooltips `50` · modal/scrim `60`.

---

## 2. Type & Icon System

| Role | Size / LH | Weight |
|---|---|---|
| Wordmark ("ChatGPT" → your brand) | 20 / 28 | 600 |
| Topbar chat title | 18 / 24 | 600 |
| Empty-state headline | 28 / 36 | 600 |
| Body / message text | 16 / 24 | 400 |
| Sidebar item, menu label, composer text | 15 / 20 | 400 (labels 500) |
| Menu description, secondary meta | 15 / 20 | 400, `text-secondary` |
| Timestamp, disclaimer, kbd chips | 12–13 / 16 | 400 |
| Code | 14 / 20, monospace | 400 |

**Icons:** 20px default, 18px dense contexts (menus, code header), stroke ~1.5px, outline style (Lucide-like). Icon-only buttons: **36×36** hit area, radius `8px`. Small action buttons (message row, code header): **32×32**, radius `8px`.

---

## 3. Sidebar — Expanded (340px)

Padding: `8px` horizontal throughout.

### 3.1 Header — 56px
- Wordmark left, `padding-left: 12px`.
- Right cluster: **Search** + **Toggle sidebar** icon buttons (36×36, icon 20), gap `4px`, right margin `8px`.
- Toggle tooltip: `"Toggle sidebar"` + kbd `Ctrl+Shift+S` (see §5). Shortcut toggles expanded ↔ rail.

### 3.2 New Chat row — 40px
- Icon: pencil-square 20 · label "New chat" 15/500 · gap `10px` · padding-x `10px` · radius `10px`.
- Hover: `surface-hover` fill. Active: pressed fill. Below it: `1px` divider, `8px` vertical margin.

### 3.3 Chat list — flex-1, `overflow-y: auto`
| Item property | Value |
|---|---|
| Height | `36px` |
| Radius | `10px` |
| Padding-x | `10px` |
| Font | 15/20, single line, `text-overflow: ellipsis` |
| Vertical gap | `2px` |

**States:**
- **Default:** transparent.
- **Hover:** `surface-hover` fill; trailing **More (…)** button (28×28, icon 18) fades in, replacing text tail.
- **Active (open chat):** persistent `surface-active` fill — no border, no accent bar.
- **Generating (active chat only):** trailing 16px circular spinner replaces More button (observed: spinner on "Greeting exchange" while responding).
- **Focus-visible:** 2px ring, offset 2.
- Item More button opens the same chat menu as §7, anchored to the item.

Scrollbar: custom, §12.

### 3.4 Footer (pinned bottom)
- **Account row** (~56px): avatar `28px` circle · name 15/600 · plan label ("Free") 13/400 `text-secondary`, stacked. Padding `10px`, radius `10px`, hover fill. Opens account menu.
- **Upgrade CTA** ("Claim offer"): full-width pill, height `44px`, radius `22px`, `1px` border, transparent fill. Gift icon 18 + label 15/600, gap `8px`, centered. Margin `8px`. Hover: `surface-hover`; this is the only outlined button in the sidebar.

---

## 4. Sidebar — Collapsed Rail (76px)

Vertical stack, everything centered:

| Slot | Detail |
|---|---|
| Logo mark | 28px, top margin `16px` |
| Icon buttons | 40×40, radius `10px`, icon 22, gap `8px` |
| Order | New chat (compose) · Search · Pinned (pin) · Chats (bubble) · Library (books) |
| Avatar | 28px circle, bottom margin `16px` |

- Hover: fill + tooltip to the **right** (label + shortcut if any).
- Clicking logo or New chat expands nothing — navigates; rail persists until toggle/shortcut.
- Active chat is not indicated in rail (no list).

---

## 5. Tooltip

- Chip: radius `8px`, padding `6px 10px`, font 13/500, `surface-overlay` + shadow, **no arrow**.
- Optional kbd chip inline: radius `6px`, padding `2px 6px`, font 12, `surface-raised` fill, gap `8px` from label.
- Placement: right of rail buttons / above toolbar buttons (observed: "Enable word wrap" above code header), offset `8px`.
- Timing: show after `300ms` hover, hide instantly on leave/click. Never on touch.

---

## 6. Topbar (60px)

- Padding-x `16px`; transparent over thread, content scrolls beneath.
- **Left:** chat-title button — title 18/600 + chevron-down 16, gap `6px`, padding `8px 10px`, radius `10px`, hover fill. Click → chat menu (§7). On empty state: hidden.
- **Right cluster** (gap `8px`):
  - Promo link: gift icon 18 + "Free offer" 15/600 in `accent` (only accent-colored element in chrome).
  - Context icon button 36×36: **Share** (upload icon) in active chat; **Temporary chat** toggle on empty state.

---

## 7. Chat Actions Dropdown

Anchored below title button, left-aligned, `4px` offset. Also reachable from sidebar item More.

| Property | Value |
|---|---|
| Width | `240px` |
| Radius | `16px` |
| Padding | `6px` |
| Elevation | `surface-overlay`, 1px `border-subtle`, shadow-lg |
| Row height | `40px`, radius `10px`, padding-x `10px` |
| Row anatomy | icon 20 · gap `12px` · label 15/400 · trailing shortcut letter 13 `text-tertiary` |

**Rows (exact order):**
1. Rename — pencil — `R`
2. Pin — pin — `P`
3. Lock — lock
4. Share — upload
5. Archive — archive-box — `A`
6. Delete — trash — **`danger` token on icon + label**
7. — `1px` divider, `6px` margin —
8. Move to project — folder-arrow — trailing chevron-right 16 → submenu

**Behavior:** hover fill; single-letter shortcuts fire while open; `Esc`/outside click closes; entrance `120ms` fade + scale `0.98→1`, origin top-left; focus trapped, arrow-key roving. Rename → inline input in topbar + sidebar item. Delete → confirm modal *(inferred — not captured)*. Pin → item moves to pinned group *(inferred)*.

---

## 8. Empty State

- Headline **"What's on the agenda today?"** 28/600, centered, at ~42% viewport height.
- Composer (§11) directly below, gap `32px`, same 768px column.
- On first send: headline exits (fade `150ms`), composer animates to bottom dock (`250ms ease`), thread mounts. No layout jump — animate composer position, not re-render.

---

## 9. Thread & Messages

Thread: `padding-top: 24px`, message gap `24px`, bottom padding `24px` above disclaimer.

### 9.1 User message
- Right-aligned bubble, `max-width: 70%` (~537px).
- `surface-raised` fill, radius `22px`, padding `12px 20px`, font 16/24.
- Long text wraps (observed 3-line bubble); no tail, no avatar.

### 9.2 Assistant message
- Full column width, **no bubble/background**, font 16/24, paragraph spacing `16px`.
- Emoji rendered inline native.

### 9.3 Action row (below each completed assistant message)
- Margin-top `8px`, left-aligned, buttons 32×32 radius `8px`, icons 20, gap `2px`.
- Order: **Copy · Thumbs up · Thumbs down · Read aloud (speaker) · Share · More (…)**.
- Hover: fill + tooltip. Copy → check icon `1.5s`. Thumbs = mutually exclusive toggles (filled when set). Read aloud → toggles to stop while playing.
- **More active state:** persistent `surface-active` fill while its menu is open (observed).

### 9.4 Message overflow menu
- Min-width `200px`, radius `14px`, padding `6px`, overlay + shadow.
- Header: **"Today, 5:50 PM"** — 13/400 `text-secondary`, padding `10px 12px`, non-interactive.
- Rows 38px, icon 18, label 15: **Retry** (refresh-cw) · **Branch in new chat** (git-branch).
- Anchored below More button; same open/close mechanics as §7.

### 9.5 Generating state
- Assistant placeholder: **pulsing dot**, 12px circle, `text-primary`, animation `scale 0.8→1 + opacity 0.4→1`, `1s ease-in-out infinite`.
- Sidebar active item: trailing spinner (§3.3). Composer button → Stop (§11).
- Streamed text replaces dot; action row appears only on completion.

### 9.6 Scroll-to-bottom FAB
- 36px circle, `1px` border, `surface-base` fill, arrow-down 18.
- Centered over thread column, `16px` above disclaimer/composer block.
- Appears when scrolled up >200px from bottom; fade + 4px slide, `150ms`. Click → smooth scroll to bottom; auto-hides while pinned to bottom during streaming.

### 9.7 Disclaimer
- "ChatGPT can make mistakes. Check important info." — 12/16 `text-secondary`, centered, `8px` above composer, always visible in active chat.

---

## 10. Code Block

Full thread width (768px), radius `16px`, `1px border-subtle`, `overflow: hidden`, margin `16px 0`.

### Header — 44px, `surface-raised`, padding-x `16px`
- Left: `</>` icon 18 + language label ("Python") 14/600, gap `8px`.
- Right cluster, gap `4px`:
  - **Word-wrap toggle** — 32×32, icon 18 (wrap-arrow). Tooltip "Enable word wrap" ↔ "Disable word wrap"; `aria-pressed`.
  - **Copy** — 32×32, icon 18; check swap 1.5s.
  - **Run** — outlined pill: height `32px`, radius `16px`, padding-x `12px`, `1px` border, play icon 16 + "Run" 14/600, gap `6px`. Shown only for runnable languages.

### Body
- Padding `16px`, mono 14/20, `tab-size: 4`, `white-space: pre`, `overflow-x: auto` (custom scrollbar).
- Wrap ON → `pre-wrap` + `overflow-wrap: anywhere`, horizontal scroll removed.
- Highlight via semantic classes only — map to your tokens: `.tok-kw` (class/def/return), `.tok-fn` (names), `.tok-str`, `.tok-var` (self), `.tok-bool` (True), `.tok-comment`, `.tok-punct`.

---

## 11. Composer

Container: width `min(768px, 100% − 32px)`, `surface-raised`, `1px border-subtle`.

| State | Height | Radius |
|---|---|---|
| Single-line | `56px` | `28px` (pill) |
| Multi-line (observed 3-line) | auto-grow, min 56 / max 200, then internal scroll | `24px` |

- **Focus-within:** border → `border-strong` + subtle ring shadow.
- **Left:** Plus button 36×36 (icon 22), margin-left `10px`, hover circle fill. Opens attach menu (§11.1).
- **Textarea:** font 16/24, placeholder "Ask ChatGPT" `text-tertiary`, padding-y `16px`, no resize handle.
- **Right cluster** (gap `4px`, margin-right `8px`):
  1. **Think toggle:** pill — icon 18 + "Think" 15/500, padding `6px 10px`, radius `18px`. Hover fill; active = persistent tinted fill; syncs with "Thinking" row in attach menu.
  2. **Mic:** 36×36, icon 20 (dictation).
  3. **Primary button:** 40px circle, high-contrast fill (`surface-inverse`):
     - empty input → **waveform** icon (voice mode)
     - text present → **arrow-up** (send)
     - generating → **stop square** 14px; click aborts stream
- Bottom dock padding: `16px` below composer (+ safe-area inset).

**Keys:** `Enter` send · `Shift+Enter` newline · autofocus on load, after send, and on chat switch.

### 11.1 Attach menu (Plus popover)
- Anchored **above** composer, left edges aligned, **width = composer width (768px)**, max-height `400px`, internal scroll.
- Radius `20px`, padding `8px`, overlay + shadow-lg. Entrance: `120ms` fade + 4px rise.
- Rows: height `40px`, radius `10px`, padding-x `12px`; anatomy: icon 20 · gap `12px` · **label 15/600** · gap `12px` · description 15/400 `text-secondary` · optional trailing kbd chip.
- Hover/keyboard-focus: full-row fill (observed on first row).

**Rows (exact order, label + description):**
1. Add photos & files — Upload from computer — kbd `Ctrl+U` — paperclip
2. Add from library — Browse and search your files — folder
3. Create image — Visualize anything — image
4. Web search — Find real-time news and info — globe
5. Deep research — Get a detailed report — telescope
6. Sketch — Draw and attach an image — squiggle
7. Thinking — For detailed answers — think-mark
8. Vercel — Build and deploy apps — brand icon
9. Picsart — Create images, video and audio — brand icon
10. GitHub — Triage PRs, issues, CI, and publish flows — brand icon

- Connector rows (8–10) use 20×20 brand assets, radius `4px` (full-color assets allowed; outside token system).
- Arrow keys navigate, `Enter` selects, `Esc`/outside closes. Tool selections (Web search, Thinking…) latch as composer mode chips *(chip design not captured — flag for your design)*.

---

## 12. Scrollbars, Focus, Motion

**Scrollbars** (thread, sidebar list, menus, code body, textarea): width `8px`, thumb radius `4px` `border-strong` on transparent track, thumb brightens on hover, auto-hides when idle (visible on container hover/scroll — observed thin rail in sidebar).

**Focus:** `focus-visible` = 2px ring `accent`, offset 2, on every interactive element. Menus: focus trap + roving tabindex + `Esc` restore focus to trigger.

**Motion inventory:**
| Element | Spec |
|---|---|
| Sidebar collapse | 200ms ease, width |
| Menus/popovers | 120ms, fade + scale 0.98→1 |
| Tooltips | 100ms fade, 300ms delay |
| New message | 150ms fade + 4px rise |
| FAB / hover fills | 150ms / 100ms |
| Generating dot | 1s pulse loop |
| Empty→docked composer | 250ms ease |

---

## 13. Keyboard Map

| Keys | Action |
|---|---|
| `Ctrl+Shift+S` | Toggle sidebar |
| `Ctrl+U` | Attach files |
| `Enter` / `Shift+Enter` | Send / newline |
| `R` / `P` / `A` | Rename / Pin / Archive (chat menu open) |
| `Esc` | Close topmost popover/menu; stop dictation |
| `↑ ↓ Enter` | Menu navigation |

---

## 14. Responsive (not captured — inferred defaults)

- `< 768px`: sidebar becomes overlay drawer (340px, scrim `60`), hamburger in topbar; rail disabled.
- Thread/composer padding `16px`; user bubble max-width `85%`; attach menu width = composer width; topbar promo collapses to gift icon only.

---

## 15. Observed vs. Inferred

**Observed directly:** all dimensions above, active/hover fills, generating dot + spinner + stop, More-button open fill, wrap tooltip, both dropdowns' contents/order, rail icon set, kbd chips.
**Inferred (flagged inline):** delete confirmation, pin grouping, mode chips, responsive rules, focus-ring styling, exact motion timings.

