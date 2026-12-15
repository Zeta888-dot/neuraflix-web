---
version: alpha
name: Chatgpt
description: |
  ChatGPT's design embodies a modern, minimalist aesthetic grounded in clarity
  and accessibility. The system prioritizes profound contrast between dark and
  light surfaces, creating visual hierarchy through colour-blocking rather than
  ornamentation. The typography feels purposeful and refined, with a clean
  sans-serif foundation that supports both conversational interfaces and
  marketing narratives. Interactions favour flat, micro-elevated surfaces with
  barely-there shadows—the system relies on colour, whitespace, and precise type
  weight to establish depth. The overall mood is confident yet approachable,
  reflecting an AI-first product designed for both technical and non-technical
  audiences.
source:
  url: "https://chatgpt.com"
  pagesAnalyzed: 5
  extractedAt: 2026-12-14
  tokensMeasured: true
colors:
  primary: "#212121"
  canvas: "#000000"
  surface-alt: "#FFFFFF"
  on-primary: "#FFFFFF"
  ink: "#FFFFFF"
  body: "#CDCDCD"
  muted: "#8F8F8F"
  faint: "#5D5D5D"
  neutral-1: "#0D0D0D"
  neutral-2: "#AFAFAF"
  neutral-3: "#414141"
typography:
  display-xl:
    fontFamily: "OpenAI Sans"
    fontSize: 64px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -1.92px
  display-lg:
    fontFamily: "OpenAI Sans"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -1.44px
  display-lg-loose:
    fontFamily: "OpenAI Sans"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 1.16
    letterSpacing: -1.44px
  heading-xl:
    fontFamily: "OpenAI Sans"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.32
    letterSpacing: -0.3px
  heading-lg:
    fontFamily: -apple-system-body
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1.17
    letterSpacing: 0.07px
  heading-md:
    fontFamily: "OpenAI Sans"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.26
    letterSpacing: -0.22px
  heading-sm:
    fontFamily: -apple-system-body
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.41
    letterSpacing: 0px
  heading-xs:
    fontFamily: -apple-system-body
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: 0px
  heading-xs-strong:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.64
    letterSpacing: -0.14px
  body-lg:
    fontFamily: "OpenAI Sans"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.32
    letterSpacing: -0.18px
  body-md:
    fontFamily: "OpenAI Sans"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.65
    letterSpacing: -0.17px
  body-sm:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.64
    letterSpacing: -0.14px
  body-sm-strong:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.64
    letterSpacing: -0.14px
  body-sm-2:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.64
    letterSpacing: -0.14px
  body-xs:
    fontFamily: -apple-system-body
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: -0.1px
  button-md:
    fontFamily: "OpenAI Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: -0.17px
  button-sm:
    fontFamily: "OpenAI Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  button-xs:
    fontFamily: -apple-system-body
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0px
  button-xs-strong:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0px
  button-xs-openai-sans:
    fontFamily: "OpenAI Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: 0px
  button-xs-tight:
    fontFamily: -apple-system-body
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: -0.08px
  label-md:
    fontFamily: -apple-system-body
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.41
    letterSpacing: 0px
  label-sm:
    fontFamily: -apple-system-body
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  caption:
    fontFamily: -apple-system-body
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0px
rounded:
  none: 0px
  xs: 8px
  sm: 10px
  md: 16px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 28px
  xxxl: 32px
  section: 40px
  band: 48px
borderWidths:
  thin: 1px
shadows:
  sm: "rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.1) 0px 4px 6px -4px"
  md: "rgba(0, 0, 0, 0.05) 0px 4px 16px 0px"
  lg: "rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px"
  xl: "rgba(0, 0, 0, 0.08) 0px 8px 12px 0px, rgba(0, 0, 0, 0.62) 0px 0px 1px 0px"
elevationStrategy: layered-micro
themes:
  derived: light   # the other theme is the site's measured palette
  light:
    bg: "#FBFBFB"
    surface: "#F1F1F1"
    surfaceRaised: "#E9E9E9"
    text: "#121212"
    textMuted: "#747474"
    border: "#D8D8D8"
    accent: "#212121"
    accentFg: "#FFFFFF"
    focusRing: "#212121"
    elevation: shadow
  dark:
    bg: "#000000"
    surface: "#FFFFFF"
    surfaceRaised: "#FFFFFF"
    text: "#FFFFFF"
    textMuted: "#CDCDCD"
    border: "#1F1F1F"
    accent: "#5E5E5E"
    accentFg: "#FFFFFF"
    focusRing: "#212121"
    elevation: "border+surface"
  contrastFailures:
    - "dark: text on surface = 1:1 (needs 4.5:1)"
components:
  button-secondary:
    typography: "{typography.button-xs-tight}"
    textColor: "{colors.neutral-1}"
    border: "1px solid rgba(0, 0, 0, 0.2)"
    height: 44px
    padding: "0px 14px 0px 14px"
    rounded: 999px
    backgroundColor: "{colors.surface-alt}"
  button-filled:
    textColor: "{colors.neutral-1}"
    height: 44px
    padding: "0px 16px 0px 16px"
    fontSize: 14px
    fontFamily: -apple-system-body
    fontWeight: 500
    lineHeight: 1.43
    rounded: 999px
    backgroundColor: "rgb(243, 243, 243)"
  button-filled-sm:
    textColor: "{colors.ink}"
    height: 40px
    padding: "12px 16px 12px 16px"
    fontSize: 14px
    fontFamily: -apple-system-body
    fontWeight: 500
    lineHeight: 1
    rounded: 999px
    backgroundColor: "{colors.neutral-1}"
  button-outline:
    textColor: "{colors.neutral-1}"
    border: "1px solid rgba(0, 0, 0, 0.1)"
    height: 40px
    padding: "12px 16px 12px 16px"
    fontSize: 14px
    fontFamily: -apple-system-body
    fontWeight: 500
    lineHeight: 1
    rounded: 999px
  button-text:
    typography: "{typography.button-xs}"
    textColor: "{colors.neutral-1}"
    height: 36px
    padding: "8px 10px 8px 10px"
    rounded: "{rounded.sm}"
  navigation:
    typography: "{typography.label-sm}"
    textColor: "{colors.neutral-1}"
    padding: "8px 0px 24px 0px"
  navigation-sm:
    typography: "{typography.button-sm}"
    textColor: "{colors.ink}"
    height: 64px
  footer:
    typography: "{typography.label-sm}"
    textColor: "{colors.neutral-1}"
    padding: "12px 12px 24px 12px"
  footer-lg:
    typography: "{typography.button-sm}"
    textColor: "{colors.ink}"
    backgroundColor: "{colors.primary}"
  link:
    typography: "{typography.button-xs}"
    textColor: "{colors.neutral-1}"
    padding: "8px 10px 8px 10px"
    rounded: "{rounded.sm}"
  link-2:
    textColor: "{colors.faint}"
    fontSize: 14px
    fontFamily: -apple-system-body
    fontWeight: 400
    lineHeight: 1.45
states:
  other-focus-visible:
    target: other
    state: focus-visible
    outline: "rgb(57, 119, 237) solid 2px"
    outlineColor: "rgb(57, 119, 237)"
    outlineWidth: 2px
  other-disabled:
    target: other
    state: disabled
    borderColor: graytext
  other-hover:
    target: other
    state: hover
    textDecoration: underline
  input-focus:
    target: input
    state: focus
    outline: none
    boxShadow: none
  input-hover:
    target: input
    state: hover
    borderColor: "rgba(0, 0, 0, 0)"
    backgroundColor: currentcolor
  button-disabled:
    target: button
    state: disabled
    opacity: 0.5
  button-focus-visible:
    target: button
    state: focus-visible
    outlineWidth: 1.5px
  button-active:
    target: button
    state: active
    opacity: 0.8
breakpoints:
  - width: 375
    containerWidth: 343
    gridColumns: 0
    navLinksVisible: 0
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 0
  - width: 768
    containerWidth: 672
    gridColumns: 0
    navLinksVisible: 0
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 0
  - width: 1024
    containerWidth: 1024
    gridColumns: 0
    navLinksVisible: 7
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 20
  - width: 1280
    containerWidth: 1280
    gridColumns: 0
    navLinksVisible: 7
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 20
  - width: 1440
    containerWidth: 1440
    gridColumns: 0
    navLinksVisible: 7
    menuToggleVisible: true
    headingPx: 24
    bodyPx: 16
    sectionPaddingX: 20
coverage:
  statesFound: 122
  gradientsFound: 0
  rolesUnassigned: 3
  archetypesUnnamed: 0
  archetypesDetected: 0
  responsiveMeasured: true
  stylesheetsBlocked: true
  semanticRampDeclared: false
---

# Design System Inspired by ChatGPT

## 1. Visual Theme & Atmosphere

ChatGPT's design embodies a modern, minimalist aesthetic grounded in clarity and accessibility. The system prioritizes profound contrast between dark and light surfaces, creating visual hierarchy through colour-blocking rather than ornamentation. The typography feels purposeful and refined, with a clean sans-serif foundation that supports both conversational interfaces and marketing narratives. Interactions favour flat, micro-elevated surfaces with barely-there shadows—the system relies on colour, whitespace, and precise type weight to establish depth. The overall mood is confident yet approachable, reflecting an AI-first product designed for both technical and non-technical audiences.

**Key Characteristics**

- Minimalist, high-contrast colour story (near-black and pure white as primary surfaces)
- Pill-shaped interactive elements with full border-radius for approachability
- Colour-blocking strategy: depth from background colour changes, not layered shadows
- Precise typographic hierarchy using consistent OpenAI Sans and system fallbacks
- Microinteractions favour opacity and subtle state changes over dramatic motion
- No semantic status colours—visual language is built from primary brand and neutrals only
- Touch-first interaction targets with generous padding and clear affordances

## 2. Color Palette & Roles

### Primary

- **Primary / Brand** (`{colors.primary}` — `#212121`): Primary call-to-action fills, brand accent for active states, solid button backgrounds, and hero section overlays. The system's most authoritative colour, deployed on dark surfaces and atop neutral backgrounds.

### Neutral Scale

- **Canvas** (`{colors.canvas}` — `#000000`): Default page background, often darkened sections, and primary surface for dark-mode surfaces.
- **Surface Alt / On Primary** (`{colors.surface-alt}` — `#FFFFFF`): Alternating section bands on dark backgrounds, primary headings and body text on brand surfaces, card surfaces, and high-contrast text layers.
- **Body** (`{colors.body}` — `#CDCDCD`): Body copy on dark backgrounds, secondary text, and supporting copy. Mid-tone neutral with strong contrast against dark surfaces.
- **Muted** (`{colors.muted}` — `#8F8F8F`): Captions, secondary labels, and reduced-emphasis text. Used for metadata and supplementary information.
- **Faint** (`{colors.faint}` — `#5D5D5D`): Tertiary text, placeholder copy, and disabled states. Lowest-emphasis readable text.

### Decorative Neutrals

- **Neutral 1** (`{colors.neutral-1}` — `#0D0D0D`): Decorative near-black used for borders, dividers, and subtle surface separation. No primary role assigned.
- **Neutral 2** (`{colors.neutral-2}` — `#AFAFAF`): Decorative mid-tone neutral. No primary role assigned; appears in edge cases only.
- **Neutral 3** (`{colors.neutral-3}` — `#414141`): Decorative dark-mid-tone. No primary role assigned; observed in specific component contexts.

## 3. Typography Rules

### Font Family

**Primary:** OpenAI Sans  
Fallback stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`

**Secondary:** System fonts (`-apple-system-body`, system UI stack)  
Fallback stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`

The system favours OpenAI Sans for branded moments (display, headings) and system fonts for body text and UI labels, creating a visual distinction between marketing and product interfaces.

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Display XL | OpenAI Sans | 64px | 500 | 1.0 | -1.92px | Hero headlines, page titles |
| Display LG | OpenAI Sans | 48px | 500 | 1.0 | -1.44px | Section heroes, major CTAs |
| Display LG Loose | OpenAI Sans | 48px | 500 | 1.16 | -1.44px | Alternative display with more breathing room |
| Heading XL | OpenAI Sans | 30px | 500 | 1.32 | -0.3px | Major section heads |
| Heading MD | OpenAI Sans | 22px | 500 | 1.26 | -0.22px | Subsection headers |
| Heading LG | System | 24px | 400 | 1.17 | 0.07px | Alternative heading (system font) |
| Heading SM | System | 17px | 700 | 1.41 | 0px | Small heading, elevated weight |
| Heading XS | System | 14px | 600 | 1.45 | 0px | Smallest heading role |
| Heading XS Strong | OpenAI Sans | 14px | 700 | 1.64 | -0.14px | Emphasized small heading |
| Body LG | OpenAI Sans | 18px | 500 | 1.32 | -0.18px | Large body, elevated weight |
| Body MD | OpenAI Sans | 17px | 700 | 1.65 | -0.17px | Medium body, strong emphasis |
| Body SM | OpenAI Sans | 14px | 400 | 1.64 | -0.14px | Standard body copy, conversational text |
| Body SM Strong | OpenAI Sans | 14px | 500 | 1.64 | -0.14px | Emphasized body copy |
| Body SM 2 | OpenAI Sans | 14px | 600 | 1.64 | -0.14px | Further emphasis on small body |
| Body XS | System | 12px | 400 | 1.33 | -0.1px | Minimal body text, captions |
| Button MD | System | 17px | 400 | 1.65 | -0.17px | Medium button label |
| Button SM | System | 16px | 400 | 1.5 | 0px | Standard button text |
| Button XS | System | 14px | 400 | 1.43 | -0.15px | Small button, link-like |
| Button XS Strong | OpenAI Sans | 14px | 500 | 1.0 | 0px | Small button with emphasis |
| Button XS Tight | System | 14px | 600 | 1.43 | -0.08px | Small button, tight leading |
| Button XS OpenAI Sans | OpenAI Sans | 14px | 600 | 1.43 | 0px | Small button in branded font |
| Label MD | System | 17px | 400 | 1.41 | 0px | Form label, medium |
| Label SM | System | 16px | 400 | 1.5 | 0px | Form label, small |
| Caption | System | 12px | 400 | 1.33 | 0px | Image captions, fine print |

### Principles

- **Negative letter-spacing on display:** OpenAI Sans display sizes (`{typography.display-xl}` through `{typography.heading-md}`) use deliberate negative tracking (`-1.92px` to `-0.22px`) to tighten the word-picture and project confidence.
- **System fonts for interface:** Buttons, labels, and small UI text use system fonts to maintain native platform feel and legibility at small sizes.
- **Weight hierarchy:** Font weight (400 → 500 → 600 → 700) escalates visual importance alongside size; this reduces reliance on colour alone.
- **Line-height adaptation:** Shorter lines (1.0–1.16) on displays; body lines set to 1.32–1.65 for comfortable reading.

## 4. Component Stylings

### Buttons

#### Primary (Filled, Dark Background)

- **Background:** `{colors.primary}` (`#212121`)
- **Text color:** `{colors.surface-alt}` (`#FFFFFF`)
- **Padding:** `{spacing.md}` left/right, `{spacing.md}` top/bottom (16px all sides)
- **Height:** 44px
- **Border radius:** `{rounded.full}` (9999px)
- **Border:** None
- **Font:** System, 14px, weight 500, line-height 1.0
- **Box shadow:** None (flat)

#### Secondary (Outline, Light Background)

- **Background:** `{colors.surface-alt}` (`#FFFFFF`)
- **Text color:** `{colors.primary}` (`#212121`)
- **Padding:** 14px left/right, 0px top/bottom
- **Height:** 44px
- **Border:** 1px solid `rgba(0, 0, 0, 0.2)`
- **Border radius:** `{rounded.full}` (9999px)
- **Font:** System, 14px, weight 600, line-height 1.43
- **Box shadow:** None

#### Ghost (Outline, Transparent Background)

- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Text color:** `{colors.primary}` (`#212121`)
- **Padding:** 12px left/right, 12px top/bottom (16px total)
- **Height:** 40px
- **Border:** 1px solid `rgba(0, 0, 0, 0.1)`
- **Border radius:** `{rounded.full}` (9999px)
- **Font:** System, 14px, weight 500, line-height 1.0
- **Box shadow:** None

#### Text (Minimal, No Border)

- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Text color:** `{colors.primary}` (`#212121`)
- **Padding:** 8px left/right, 8px top/bottom (10px total)
- **Height:** 36px
- **Border:** None
- **Border radius:** `{rounded.sm}` (10px)
- **Font:** System, 14px, weight 400, line-height 1.43
- **Box shadow:** None

### Cards & Containers

#### Card Surface

- **Background:** `{colors.surface-alt}` (`#FFFFFF`) or `{colors.primary}` (`#212121`) depending on context
- **Border radius:** `{rounded.md}` (16px) for primary cards; `{rounded.none}` (0px) for flat layouts
- **Padding:** `{spacing.lg}` (20px) to `{spacing.section}` (40px) depending on card density
- **Border:** 1px solid `rgba(0, 0, 0, 0.1)` (subtle divider)
- **Box shadow:** `{rounded.lg}` shadow — `rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px`

#### Hero / Band Section

- **Background:** `{colors.primary}` (`#212121`)
- **Text color:** `{colors.surface-alt}` (`#FFFFFF`)
- **Padding:** `{spacing.band}` (48px) vertical, `{spacing.section}` (40px) horizontal
- **Border radius:** `{rounded.none}` (0px)
- **Box shadow:** None

### Inputs & Forms

#### Text Input

- **Background:** `{colors.surface-alt}` (`#FFFFFF`)
- **Text color:** `{colors.primary}` (`#212121`)
- **Border:** 1px solid `rgba(0, 0, 0, 0.1)`
- **Border radius:** `{rounded.none}` (0px)
- **Padding:** `{spacing.md}` (16px) all sides
- **Font:** System, 17px, weight 400, line-height 1.41
- **Focus state:** Outline `2px solid` with blue-500 ring (measured from stylesheets)

#### Placeholder

- **Color:** `{colors.faint}` (`#5D5D5D`)
- **Font weight:** 400
- **Opacity:** Text inherits; no additional fade

### Navigation

#### Sidebar / Desktop Nav

- **Background:** `rgba(0, 0, 0, 0)` (transparent)
- **Text color:** `{colors.primary}` (`#212121`)
- **Font:** System, 16px, weight 400, line-height 1.5
- **Height:** Auto-flow
- **Padding:** `{spacing.xs}` (8px) top, 0px sides, `{spacing.xl}` (24px) bottom
- **Border radius:** `{rounded.none}` (0px)
- **Box shadow:** None on small; `{rounded.xl}` shadow on header — `rgba(0, 0, 0, 0.08) 0px 8px 12px 0px, rgba(0, 0, 0, 0) 0px 0px 1px 0px inset, rgba(0, 0, 0, 0.62) 0px 0px 1px 0px`

#### Header Nav (Dark Background)

- **Background:** `{colors.primary}` (`#212121`)
- **Text color:** `{colors.surface-alt}` (`#FFFFFF`)
- **Font:** OpenAI Sans, 16px, weight 400, line-height 1.5
- **Height:** 64px
- **Padding:** 0px
- **Border:** 1px solid `rgba(255, 255, 255, 0.05)` (subtle separator)
- **Border radius:** `{rounded.none}` (0px)
- **Box shadow:** None

#### Link (Navigation)

- **Text color:** `{colors.primary}` (`#212121`)
- **Text decoration:** Underline on hover
- **Font:** System, 14px, weight 400, line-height 1.43
- **Background:** Transparent, no default state

### Footer

#### Footer (Dark)

- **Background:** `{colors.primary}` (`#212121`)
- **Text color:** `{colors.surface-alt}` (`#FFFFFF`)
- **Font:** OpenAI Sans, 16px, weight 400, line-height 1.5
- **Padding:** Variable by layout (mobile: 12px; desktop: larger)
- **Border:** 1px solid `rgba(255, 255, 255, 0.05)` on larger layouts
- **Border radius:** `{rounded.none}` (0px)
- **Height:** Auto-flow

## 5. Layout Principles

### Spacing System

Base unit: `{spacing.xs}` = 8px

**Scale:**
- `{spacing.xxs}` = 4px — micro spacing (between adjacent icons, tight kerning)
- `{spacing.xs}` = 8px — compact spacing (button padding, small gaps)
- `{spacing.sm}` = 12px — comfortable spacing (form field margins)
- `{spacing.md}` = 16px — standard spacing (card padding, section gutters)
- `{spacing.lg}` = 20px — generous spacing (between logical groups)
- `{spacing.xl}` = 24px — section spacing (page-level horizontal padding)
- `{spacing.xxl}` = 28px — large spacing (between major sections)
- `{spacing.xxxl}` = 32px — extra-large spacing (hero sections, premium whitespace)
- `{spacing.section}` = 40px — major section padding (content width margins, layout gutters)
- `{spacing.band}` = 48px — band sections (hero padding, full-bleed sections)

**Usage context:**
- Micro interactions and icon clusters: `{spacing.xxs}`–`{spacing.xs}`
- Form field spacing and button internal padding: `{spacing.sm}`–`{spacing.md}`
- Card and component margins: `{spacing.md}`–`{spacing.lg}`
- Section horizontal padding: `{spacing.xl}`–`{spacing.section}`
- Hero and marketing band padding: `{spacing.band}`

### Grid & Container

**Max width:** 1440px (observed at viewport 1440px; content still expands to fill)  
**Content column width:** Grows with viewport; at 1440px breakpoint, full 1280px usable

**Grid strategy:** Single-column fluid layout for mobile and tablet; at 1024px and above, full-width content with generous `{spacing.section}` (40px) horizontal padding.

**Section patterns:**
- **Hero section:** Full-bleed, 100% viewport width, background `{colors.primary}`, centre-aligned text, `{spacing.band}` padding
- **Content section:** `{spacing.section}` horizontal padding, light or white background
- **Card grid:** Flexible single-column on mobile; multi-column layout emerges from card density, not forced grid

### Whitespace Philosophy

Whitespace is intentional and generous. The design avoids dense layouts; each section breathes with ample vertical spacing (`{spacing.band}` between major sections). Horizontal padding scales smoothly across breakpoints—mobile layouts use 0px section padding (edge-to-edge), while desktop layouts anchor content with `{spacing.section}` gutters. The system prioritises negative space to highlight hierarchy and reduce cognitive load.

### Border Radius Scale

- `{rounded.none}` = 0px — Buttons, cards, and inputs used in formal or sharp contexts
- `{rounded.xs}` = 8px — Card corners, secondary surfaces
- `{rounded.sm}` = 10px — Button text states, secondary interactive elements
- `{rounded.md}` = 16px — Primary card surfaces, major containers
- `{rounded.full}` = 9999px — All button elements (primary, secondary, ghost, text), forming pill-shaped affordances

**Component application:**
- Buttons: `{rounded.full}` (9999px) — All button variants are fully rounded pills
- Cards: `{rounded.md}` (16px) or `{rounded.none}` (0px) depending on layout tier
- Inputs: `{rounded.none}` (0px) — Sharp corners for form fields
- Secondary UI (links, text): `{rounded.sm}` (10px) — Subtle rounding for touch targets

### Border Widths

- **Thin** (`1px`): Used on button outlines (secondary buttons), card borders, and subtle dividers. Applied to `border: 1px solid rgba(...)` declarations.

## 6. Depth & Elevation

| Level | Treatment | Use |
|---|---|---|
| Flat | No shadow, solid background | Buttons (primary filled), backgrounds, text, links |
| Micro (sm) | `rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.1) 0px 4px 6px -4px` | Card lift, subtle containers |
| Minimal (lg) | `rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px` | Input focus, overlay elements |
| Navigation (xl) | `rgba(0, 0, 0, 0.08) 0px 8px 12px 0px, rgba(0, 0, 0, 0) 0px 0px 1px 0px inset, rgba(0, 0, 0, 0.62) 0px 0px 1px 0px` | Sticky navigation, header |
| Button (md) | `rgba(0, 0, 0, 0.05) 0px 4px 16px 0px` | Hovered button states, elevated buttons |

**Elevation philosophy:** ChatGPT uses a **colour-blocking, layered-micro approach**. Depth comes primarily from background colour changes (dark surfaces with light text, light surfaces with dark text) rather than from exaggerated shadows. Where shadows exist, they are barely-there multi-layer transparencies stacked to create a barely-lifted appearance. The system avoids dramatic depth; every shadow remains under-stated, reinforcing the minimalist aesthetic. Buttons and primary interactive elements remain flat; secondary and grouped elements gain subtle lift through micro shadows.

### Opacity Levels

- `0.04` (4%) — Barely visible overlay or disabled state
- `0.12` (12%) — Soft background tint, hover background
- `0.30` (30%) — Moderate transparency for overlay or focus state
- `0.35` (35%) — Transparent surface, reduced opacity on secondary elements
- `0.50` (50%) — Half-transparent disabled text or muted overlay
- `0.80` (80%) — High opacity, near-opaque text or active state

These opacity levels are applied to borders (`rgba(0, 0, 0, 0.1)` = 10%), backgrounds (`rgba(0, 0, 0, 0.5)` = 50% disabled), and overlay states.

### Z-index / Layering

- **Base** (`z-index: 1`, `z-index: 5`) — Default content, body text, standard cards
- **Dropdown** (`z-index: 10`, `z-index: 20`, `z-index: 30`, `z-index: 31`, `z-index: 32`) — Menus, tooltips, popover layers stacked for sequential appearance
- **Dropdown / Modal** (`z-index: 40`) — Highest interactive layer for modals, full-screen overlays

The layering strategy is flat and minimal; most content lives at base level, with interaction layers clearly separated by z-index increments of 10.

## 7. Do's and Don'ts

### Do

- **Use pill-shaped buttons consistently.** All interactive buttons should have `border-radius: 9999px` to maintain the approachable, modern affordance across the system.
- **Apply colour-blocking over shadows.** Establish visual hierarchy through background colour changes (dark on light, light on dark) rather than relying on complex shadow stacks.
- **Maintain tight negative letter-spacing on display text.** OpenAI Sans displays should preserve their measured tracking (`-1.92px` on 64px, `-1.44px` on 48px) to project confidence and polish.
- **Layer opacity for disabled and hover states.** Use opacity changes (`0.5` for disabled, `0.12` for hover tint) rather than introducing new colours.
- **Respect the spacing scale.** Use multiples of the base 8px unit (`{spacing.xs}` through `{spacing.band}`) to maintain rhythm and predictability.
- **Keep inputs sharp (`border-radius: 0px`).** Text inputs and form fields should have zero corner radius to signal function and clarity.
- **Stack focus states with 2px solid outlines.** Ensure `:focus-visible` states use `outline: 2px solid` with the brand blue or appropriate ring colour for accessible tabbing.
- **Provide generous touch targets.** Buttons and interactive elements should maintain minimum heights of 40–44px and adequate padding (`{spacing.md}` or greater) for mobile and touch interfaces.

### Don't

- **Don't invent new colours for semantic states.** The system has no declared error/success/warning palette. Use opacity, text, and icons to communicate state; reuse neutral and primary colours only.
- **Don't apply shadows to primary buttons.** Filled buttons should remain flat (`box-shadow: none`) to maintain simplicity and direct affordance.
- **Don't use rounded corners on form inputs.** Text inputs must have `border-radius: 0px` to maintain the sharp, functional appearance measured across the system.
- **Don't override line-height on display text.** Display hierarchy sizes (`{typography.display-xl}`, `{typography.display-lg}`) are measured at line-height 1.0–1.16; tighter leading maintains the confidence and visual impact.
- **Don't mix fonts arbitrarily.** Use OpenAI Sans for branded moments (display, headings) and system fonts for interface text (buttons, inputs, navigation). Never blend them within a single component.
- **Don't reduce opacity below 0.5 for readable text.** Muted text is already set to `{colors.muted}` (`#8F8F8F`); further opacity reduction breaks accessibility contrast.
- **Don't add decorative elements (gradients, meshes, patterns).** The system is built on clean shapes, solid colours, and typography; ornamentation contradicts the minimalist philosophy.
- **Don't create breakpoints outside the measured set.** Layouts should adapt only at 768px (tablet toggle), 1024px (nav expansion), and 1280px+ (desktop max-width). Avoid arbitrary intermediate breakpoints.

## 8. Responsive Behavior

### Breakpoints

| Viewport | Content Width | Nav Links Visible | Menu Toggle | Largest Heading | Body Text | Section Padding X |
|---|---|---|---|---|---|---|
| 375px | 343px | 0 | ✓ | 24px | 16px | 0px |
| 768px | 672px | 0 | ✓ | 24px | 16px | 0px |
| 1024px | 1024px | 7 | ✓ | 24px | 16px | 20px |
| 1280px | 1280px | 7 | ✓ | 24px | 16px | 20px |
| 1440px | 1440px | 7 | ✓ | 24px | 16px | 20px |

**Defined breakpoints:**
- **Mobile (up to 767px):** Menu toggle active, zero horizontal padding, edge-to-edge layouts, single-column content, 0 nav links visible
- **Tablet (768px–1023px):** Menu toggle remains active, slight padding introduction, single-column content still dominant, 0 nav links
- **Desktop (1024px+):** Menu toggle optional, `{spacing.section}` (20px) horizontal padding, 7 nav links visible, layouts stabilize at max-width 1440px

### Touch Targets

- **Minimum height:** 40px (observed on ghost/outline buttons; primary buttons 44px)
- **Minimum width:** 40px (square touch targets for icon buttons)
- **Minimum padding:** `{spacing.sm}` (12px) on all sides for button text and interactive elements
- **Spacing between targets:** At least `{spacing.xs}` (8px) between adjacent interactive elements to prevent accidental mis-taps

### Collapsing Strategy

**Navigation collapse (768px → 1024px):**
- Below 1024px, full-width desktop nav is replaced by hamburger menu toggle
- At 1024px and above, horizontal nav reappears with 7 visible links
- Sidebar navigation (on product pages) remains visible but narrows at breakpoints

**Content reflow:**
- Mobile (375px): Full-width, edge-to-edge, single column, 0px section padding
- Tablet (768px): Increased content width to 672px, still edge-to-edge padding
- Desktop (1024px+): Centered layout with `{spacing.section}` (20px) gutters on both sides, max-width 1280px content

**Typography stability:**
- Headings remain at 24px across all breakpoints (no scaling down on mobile)
- Body text holds at 16px across breakpoints
- Button and label text unchanged (accessibility priority over size reduction)

**Component adaptation:**
- Buttons maintain pill-shape (`{rounded.full}`) and 44px height across all breakpoints
- Card grids shift from 1-column (mobile) to multi-column layouts via flexbox/grid, no explicit breakpoint media queries beyond nav toggle
- Forms stack vertically on mobile; label-and-input groups remain full-width until desktop widening

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary CTA / Brand:** Primary (`#212121`) — use for filled button backgrounds, hero sections, active states, and brand accent moments
- **Background / Canvas:** Canvas (`#000000`) — full-page backgrounds, dark section overlays
- **Surface / Card:** Surface Alt (`#FFFFFF`) — card backgrounds, light surfaces, text on dark
- **Body Text:** Body (`#CDCDCD`) — standard body copy on dark backgrounds
- **Secondary Text:** Muted (`#8F8F8F`) — captions, metadata, reduced-emphasis copy
- **Disabled / Placeholder:** Faint (`#5D5D5D`) — placeholder text, disabled states, lowest-contrast readable text
- **Decorative Borders / Dividers:** Neutral 1 (`#0D0D0D`) or transparent with opacity — subtle separators, border lines

### Iteration Guide

1. **All buttons are pill-shaped:** Every button variant (primary, secondary, ghost, text) must have `border-radius: 9999px`. No rectangular buttons exist in this system.

2. **Filled buttons are flat.** Primary buttons have `box-shadow: none` and solid background `{colors.primary}` with `{colors.surface-alt}` text. Secondary buttons have `border: 1px solid rgba(0, 0, 0, 0.2)` on `{colors.surface-alt}` background.

3. **Form inputs are sharp-cornered.** All text inputs, selects, and form fields have `border-radius: 0px`—this is a defining design characteristic.

4. **Negative letter-spacing on large text.** OpenAI Sans at display sizes uses explicit negative tracking: `-1.92px` at 64px, `-1.44px` at 48px, `-0.3px` at 30px. Never lose this tracking; it defines the brand typography.

5. **Colour-blocking, not shadow-blocking.** Visual hierarchy comes from background colour changes (dark to light, vice versa), not from deep shadow stacks. Shadows are barely-visible micro-elevations, not dramatic depth cues.

6. **Spacing adheres to the 8px base.** All padding, margins, and gaps use multiples of `{spacing.xs}` (8px). Common spacers: `{spacing.md}` (16px) for card/section padding, `{spacing.section}` (40px) for horizontal margins, `{spacing.band}` (48px) for hero sections.

7. **Navigation collapses at 1024px.** Below 1024px, hamburger menu toggle is visible and nav links hidden (0 visible). At 1024px and above, 7 nav links appear horizontally. This is the only major layout shift.

8. **Focus states use 2px solid outlines.** All `:focus-visible` states should render as `outline: 2px solid <ring-colour>`. The brand does not use fancy focus rings; straightforward 2px strokes are preferred.

9. **Opacity for disabled and hover states.** Don't create new colours for disabled or hovered states. Use opacity shifts (`0.5` for disabled, `0.12` for light hover tint) or colour-blocking strategies (e.g., changing background colour while keeping text the same).

10. **Max-width is 1440px; content width stabilizes at 1280px.** Desktop layouts centre content with `{spacing.section}` (20px) horizontal padding, resulting in 1280px usable width inside a 1440px viewport. Never let content stretch unbounded.

## 10. Known Gaps

- **Semantic status colours:** The site declares no error, success, warning, or info colours in its stylesheets. Visual feedback for form validation, alerts, and state messaging is not covered by this extraction; designers must establish a secondary colour ramp if needed.

- **Interaction states not fully captured:** Some `:hover`, `:active`, and `:focus` states reference CSS variables (`var(--xif7uko)`, `var(--x1xbpn31)`, etc.) whose actual values were not extracted. The focus outline colour and some hover background states are therefore partially documented.

- **Gradients and decorative meshes:** No gradient fills or mesh overlays were found in the analysed pages. If the site uses these on other sections or authenticated surfaces, they are not reflected here.

- **Dark mode / theme switching:** One extracted theme (the dark-background variant) was identified as `derived`, meaning it was calculated rather than explicitly designed. The site may have a light theme or theme switcher, but only the measured dark theme is documented.

- **Animation and motion:** Keyframes, transitions, and animation timings were not extracted. Interaction motion (button press, menu slide, fade-in) is therefore not specified here; CSS transitions are assumed but their durations and easing functions are unknown.

- **Surfaces behind authentication:** The design system is extracted from public-facing pages only. Authenticated product interfaces (e.g., logged-in chat dashboard, settings panels) may declare additional components or states not visible in this analysis.

- **Three unassigned neutral colours:** `{colors.neutral-1}` (`#0D0D0D`), `{colors.neutral-2}` (`#AFAFAF`), and `{colors.neutral-3}` (`#414141`) have no measured semantic role. They appear in edge cases or specific component contexts but are not core to the palette; treat them as decorative only.

- **Micro-interactions and accessibility details:** Scroll behaviour, parallax, focus-trap management, and aria-attributes are not documented. Implement standard accessible practices (focus management, keyboard navigation) in addition to this visual guide.