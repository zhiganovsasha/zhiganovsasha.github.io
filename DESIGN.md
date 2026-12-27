---
name: "Alexander Zhiganov Personal Website"
version: "1.2.0"
tokens:
  colors:
    canvas: "#f6f6f7"
    surface: "#ffffff"
    sunken: "#ececee"
    ink: "#0b0b0b"
    mute: "rgba(11, 11, 11, 0.60)"
    faint: "rgba(11, 11, 11, 0.44)"
    rule: "rgba(11, 11, 11, 0.08)"
    ruleStrong: "rgba(11, 11, 11, 0.16)"
    signal: "#960018"
    signalSubtle: "rgba(150, 0, 24, 0.08)"
    signalSoft: "#f6e8ea"
    ok: "#1f7443"
    warn: "#7a5e00"
    risk: "#960018"
    info: "#1a5f86"
  typography:
    fontSans: "'Inter Variable', 'Inter', system-ui, -apple-system, sans-serif"
    fontSansRu: "'Medeo Sans', 'Inter Variable', 'Inter', system-ui, -apple-system, sans-serif"
    fontMono: "'IBM Plex Mono', monospace"
    scale:
      typeSmall: "clamp(13px, 0.8rem + 0.1vw, 14px)"
      typeBody: "clamp(17px, 1.02rem + 0.15vw, 18px)"
      typeLead: "clamp(20px, 1.1rem + 0.55vw, 24px)"
      typeHeading: "clamp(32px, 3.6vw, 48px)"
      typeDisplay: "clamp(36px, 7.4vw, 108px)"
      typeStatement: "clamp(36px, 5.6vw, 86px)"
  spacing:
    spaceXs: "4px"
    spaceSm: "8px"
    spaceMd: "16px"
    spaceLg: "24px"
    spaceXl: "40px"
    space2xl: "64px"
    gutter: "clamp(16px, 4vw, 56px)"
    maxw: "1360px"
  radius:
    default: "0px"
  motion:
    easeOut: "cubic-bezier(0.16, 1, 0.3, 1)"
    durFast: "200ms"
    durNormal: "260ms"
  breakpoints:
    mobileMax: "768px"
    desktopMin: "769px"
---

# Design System: Instrumental Style

This document defines the single source of truth for UI, UX, styling, and visual rules for Alexander Zhiganov's personal website. All agents and developers must strictly follow these constraints.

---

## 1. Design Philosophy: Instrumental Style

The visual identity is based on **Instrumental Style** (approved October 27, 2026). It prioritizes utility, editorial precision, and clear tonal elevation, drawing inspiration from industrial tooling and high-end design systems like Shopify Polaris.

### Core Surface Hierarchy
Elevation is achieved purely through tone steps, spatial padding, and scale — never through gratuitous borders or drop shadows on resting elements:
- **`--bg-canvas` (`#f6f6f7`)**: The foundational page background.
- **`--bg-surface` (`#ffffff`)**: Elevated surfaces (catalog cards, content containers, modals).
- **`--bg-sunken` (`#ececee`)**: Sunken fields, code blocks, quote containers, tool wells, and ghost button fills.
- **`--ink` (`#0b0b0b`)**: Two dark surfaces only, each a deliberate full stop: the site footer, and the statement band on `/ai`. A dark surface in the middle of a content page is a one-off device, not a general section style.

### Rules of Flat Surfaces
- **No drop shadows in resting state**: Box shadows are strictly reserved for genuine floating overlays (system dialog modals and the PhotoSwipe fullscreen bar).
- **No 1px hairline divider rules**: Elements separate by whitespace and tonal difference. Lines are kept only for actual data tables, form fields, the active-page navigation indicator, interactive interface mocks marked with `data-ui` (e.g. `ShumAssistantExplainer`), and the top edge of the fixed phone section bar (§11a), which marks where a fixed surface meets scrolling content.
- **Sharp 90-degree corners (`border-radius: 0`)**: All interface components (buttons, project cards, dialog boxes, menus, chips, badges, and portraits) must maintain crisp rectangular edges. No rounded corners (`border-radius: 0` is non-negotiable).

---

## 2. Color System & Accents

- **Primary Accent (`--signal: #960018`)**: Deep crimson. Used for key callouts, active indicators, focus rings, and selection highlights. No other shades of red are permitted.
- **Subtle Signal (`--signal-subtle: rgba(150, 0, 24, 0.08)`)**: Used for soft highlights and interactive table row hover states.
- **Pull Quotes & Callouts**: Blockquotes, sunken editorial callouts, and key takeaway boxes use an authoritative accent bar on the left: `border-left: 3px solid var(--signal)` with a background of `var(--bg-sunken)` or transparent.
- **Statement Band Text**: Type on the `--ink` statement band is `--bg-canvas` (`#f6f6f7`), never pure `#ffffff`: the canvas tone reads as the same paper, inverted. Contrast is about 18:1.
- **Text contrast floor**: every text tone must clear WCAG AA on the surface it sits on — 4.5:1 below 24px, 3:1 at 24px and above. `--mute` (`rgba(11, 11, 11, 0.60)`) measures 5.08:1 on `--bg-canvas`, 5.17:1 on `--bg-surface`, and 4.94:1 on `--bg-sunken`, so it is the quietest tone allowed for text. `--faint` (`0.44`) measures about 3:1 and is **not a text colour**: use it only for non-text marks such as inactive control glyphs, and never as `color` on a label, count, separator, or hint. Dimming text with `opacity` below `--mute` has the same effect and is equally prohibited — drop the dimming or use `--mute`.

---

## 3. Typographic System: Canonical Fluid Scale

All typography across the site strictly adheres to the canonical fluid steps defined in `src/styles/global.css`. Each step is a named role, not a size: never invent a new one.

1. **`--type-small` (`clamp(13px, 0.8rem + 0.1vw, 14px)`)**: Metadata, figure captions, tags, status chips, table headers, small utility buttons.
2. **`--type-body` (`clamp(17px, 1.02rem + 0.15vw, 18px)`)**: Main running body paragraphs, bullet lists, case study prose, card descriptions. (Intermediate 15px/16px body copy is prohibited).
3. **`--type-lead` (`clamp(20px, 1.1rem + 0.55vw, 24px)`)**: Lede introductions, pull statements, card titles (`h3`), dialog titles.
4. **`--type-heading` (`clamp(32px, 3.6vw, 48px)`)**: Section headings (`h2`), catalog direction titles, key metric numbers.
5. **`--type-display` (`clamp(36px, 7.4vw, 108px)`)**: Hero title (`h1`), case study hero titles (`.display`).
6. **`--type-statement` (`clamp(36px, 5.6vw, 86px)`)**: One use only, the statement band on `/ai`. Sits below the hero title and above section headings; it exists so a full-sentence statement can be set as a monument without borrowing the `h1` size.

### Typographic Rules & Font Families
- **Inter Variable**: Applied for all editorial text, headings, interface buttons, tables, and captions.
- **Medeo Sans (Russian pages)**: Every page rendered with `lang="ru"` (currently the blog hub and Russian blog posts; later the full Russian version of the site) is set in Medeo Sans via `html[lang='ru'] { --font: var(--font-ru) }` in `global.css`. Medeo Sans is a variable font (wght 100–900, opsz 14–32, regular and italic), self-hosted in `public/fonts/` under SIL OFL 1.1 (license kept at `public/fonts/OFL.txt`, source: plecido.com/font/ru). Inter Variable remains the fallback and stays the text font on English pages. The Sans file is preloaded only on `lang="ru"` pages in `Base.astro`. Owner decision approved 2026-12-03 after local review; this rule covers all current and future Russian-language pages.
- **IBM Plex Mono**: Exclusively reserved for real computer code, terminal commands, file paths, variables, and technical identifiers. Never use mono for regular UI labels or badges.
- **No Arbitrary Font Sizes**: Do not declare ad-hoc pixel font sizes (e.g. `12px`, `15px`, `22px`, `28px`). Always reference the named fluid CSS variables. A new role gets a named token in `global.css` and an entry in this list; it never appears as an inline `clamp()` in a page or component.
- **Statement Band (owner decision, 2026-12-06)**: On `/ai` the line "A year ago, I had never written code. Today, I build and run my own production apps, bots, and AI agents." is the only place where a full-width `--ink` band, `--type-statement`, and extra vertical padding (`clamp(72px, 10vw, 140px)`) appear together. The band is what turns the sentence into the page's turning point before the skills list. It is not a reusable "dark section" component and does not extend to other pages without a new owner decision.
- **Optical Glyph Scaling Exception**: Relative font sizes in `em` (e.g. `font-size: 0.85em`) are permitted solely for optical compensation of inline icons or arrows (`↗`) within a link block to maintain visual balance with adjacent text.

---

## 4. Layout, Spacing & Breakpoints

### Spacing Grid
Maintain deterministic spacing across sections and elements:
- `space-xs`: `4px` (micro badges, inline tags)
- `space-sm`: `8px` (button internal gaps, icon margins)
- `space-md`: `16px` (card internal padding, mobile gutter minimum)
- `space-lg`: `24px` (sub-section stacking, desktop card padding)
- `space-xl`: `40px` (major block separation)
- `space-2xl`: `64px` (major page section margins)
- `gutter`: `clamp(16px, 4vw, 56px)` (fluid horizontal layout margin)
- `maxw`: `1360px` (maximum content container width)

### Responsive Behavior & Breakpoints
- **Mobile (`<= 768px`)**: Single-column layouts for catalog cards, stacked hero blocks, full-width buttons, collapsible navigation drawer, minimal gutter `16px`. Touch target sizes must maintain at least `44px × 44px`.
- **Desktop (`>= 769px`)**: Multi-column catalog grids, side-by-side hero compositions, inline navigation links, expanded fluid gutter up to `56px`.

---

## 5. Standard Interactive Components

### Buttons & Interactive Chips
All interactive triggers strictly follow three canonical styles:
1. **Primary Action**: Solid dark fill (`background: var(--ink); color: #ffffff;`). Sharp corners `border-radius: 0`. No drop shadow. Hover shifts subtly in opacity or luminance.
2. **Ghost / Secondary Action**: Soft neutral fill (`background: var(--bg-sunken); color: var(--ink); border: 0;`). Never use 1px outline/border on ghost buttons.
3. **Accent Action**: Reserved for special prompts or focal triggers (`border: 2px solid var(--signal); color: var(--signal);` or crimson background with white text).
- **Prohibited**: Gradient button fills, pills (`border-radius: 9999px`), and floating elevation shadows on resting buttons are forbidden.

---

## 6. Media & Visual Content Guidelines

- **Case Study Covers & Cards**: Project thumbnails and case study cards strictly use a `16:9` aspect ratio (`aspect-ratio: 16 / 9`) with `object-fit: cover` to preserve uniform visual rhythm.
- **Mixed-Orientation Exhibition Stages**: Inside case study or project viewing stages (`16:9` container), landscape photos (`16:9`, `3:2`, `4:3`) use `object-fit: cover` to fill the frame without sidebars. Portrait photos (`height > width`) must NOT be cropped to `16:9` — apply `object-fit: contain` on `--bg-sunken` so the entire vertical frame remains visible. Thumbnail contact strips may stay uniform `16:9` (`object-fit: cover`).
- **Fullscreen Photo Credits & Trigger**: Do not add a separate "Fullscreen gallery" button below an image when clicking the photo itself opens PhotoSwipe. Place photography credits inside the fullscreen PhotoSwipe caption bar rather than as a standalone credits footer on the page.
- **Photo Series Standard (Photography Collections)**:
  - In photography collection hubs (`/art/photography/[collection]`), grouped narrative works must strictly follow a unified collapsible accordion standard (`<details class="series-accordion">` with `collapsedByDefault: true`), as established in Reportage (*Against Everyone*) and Portraits (*Grandpa*).
  - **Summary Row Anatomy** (`.series-accordion-summary`):
    - **Miniature Thumbnail** (`.series-accordion-thumb`): Fixed aspect `2:3` miniature of the first photograph in the series (`56px` wide on desktop, `48px` on mobile, `object-fit: cover`, `object-position: center top`, background `--bg-sunken`).
    - **Header & Meta** (`.series-accordion-info`): Series title in `h2` (`var(--type-lead)`, font-weight `680`), accompanied by secondary metadata (`.series-meta.muted`: optional year and photograph count with tabular numerals, e.g. `2019, 9 photographs` or `4 photographs`).
    - **Monospace Indicator**: Monospace toggle glyphs `+` (collapsed) and `−` (expanded) styled with `var(--font-code)` and `var(--signal)`. Chevrons, disclosure arrows, and rounded icons are prohibited.
    - **Surfaces**: Crisp white surface (`--bg-surface`) shifting to sunken neutral (`--bg-sunken`) on hover, preserving strict `border-radius: 0`.
  - **Accordion Body Content** (`.series-accordion-body`):
    - Optional editorial narrative/statement paragraph (`.series-desc`, max-width `60ch`, `var(--type-body)`, color `--mute`).
    - Frameless justified photo grid (`PhotoGallery`) displaying the series photos in `seriesOrder`.
  - **Standalone Photos Hierarchy**: Any non-series single frames in the same collection must always be grouped below all series accordions under a distinct `<h2>Single Frames</h2>` heading with an item counter, maintaining clear architectural separation between thematic series and standalone shots.
  - **Sequential Identifiers**: Photos within a series use human-readable sequential identifiers formatted as `<Series Title> 01`, `<Series Title> 02`, etc. (e.g. `Against Everyone 01`, `Grandpa 01`), with matching `seriesOrder: 1, 2, ...`.
- **Sticky Media Column**: when a `16:9` video or stage sits beside copy in a two-column grid, the media column is `position: sticky` at `calc(var(--header-height, 64px) + 20px)` (84px, the SHUM dossier offset) so the media holds while the copy scrolls past. At `<= 860px` the grid collapses to one column, the media goes static and moves above the copy (`order: -1`), as on the SHUM dossier. The pin follows the scroll instead of animating, so it stays enabled under `prefers-reduced-motion`.
- **NO Decorative AI Icons & Emojis**: Never place decorative icons, pictograms, or emojis before section headings, titles, or list items just to "make it look nice". Icons are permitted only as functional UI controls (e.g. download arrow, external link arrow `↗`, social media logos).

---

## 7. Rainbow Spectrum Gradients & Randomizer

Rainbow spectrum gradients are a distinctive signature element of the site, but their placement is tightly restricted.

### Permitted Placements
1. **Home Hero Statement Accent**: Applied only to the text phrase `art, technology, and AI`.
2. **Case Study Titles**: Case studies in `/ai/*` with `rainbowTitle: true`.
3. **Art Section Headings**: All `h1` headings across the `/art/*` section (including the Art hub `/art`, Photography catalog `/art/photography`, individual photo collections `/art/photography/*`, and Licensing `/art/photography/licensing`) must feature the signature rainbow gradient (`var(--grad-spectrum)`).
4. **Header Brand & Navigation Hover**: Dual-layer cross-fade on brand name and navigation items upon pointer hover.
5. **Reading Progress Bar**: The fixed scroll-progress bar at the top of blog article pages (`/blog/*`) and AI Solutions case study pages (`/ai/*`) is filled with `var(--grad-spectrum)` and animated with the existing `rainbow-shimmer` keyframes. The randomizer script gives each page load a different palette.
6. **Active Section Label (phones, owner decision 2026-12-10)**: In the fixed bottom section bar (§11a) the current section's letters themselves carry the palette, via `background-clip: text`. There is no edge rule and no underline. Because the spectrum's yellow (`#feda75`, 1.35:1) and sky (`#38bdf8`, 2.14:1) cannot carry 13px letters on white, text uses the derived `--grad-1t…--grad-7t` stops, which `Base.astro` recomputes from whichever theme it picks so every stop clears 4.6:1. The same derived stops are the only permitted rainbow for any text smaller than `--type-lead`.

### Prohibited Placements
- Never apply rainbow gradients or rainbow borders to project cards, direction cards, or backgrounds in "What Would You Like to Explore?". Keep cards crisp, clean white surfaces.

### Hover Animation Spec
- Two-layer cross-fade (`opacity: 0 -> 1`) with duration `260ms` and easing `cubic-bezier(0.16, 1, 0.3, 1)`.
- Under `-webkit-background-clip: text`, the underlying base text transitions to `color: transparent` to eliminate dark anti-aliasing outlines.
- A generative inline script in `Base.astro` rotates between three themes (*Apple Intelligence*, *Instagram Sunset*, *Cyber Prismatic*) and dynamic gradient angles on each page load. In the same pass it derives the text-safe stops `--grad-1t…--grad-7t` from the chosen palette (hue kept, lightness lowered until the contrast against white reaches 4.6:1).
- Spectrum on text animates by turning the gradient angle (`@property --nav-angle`, `nav-spectrum`, 115deg to 475deg over 14s), not by sliding the background: a 40px word shows one or two stops of a sliding gradient, while a turning angle keeps every hue on the word. Under `prefers-reduced-motion` the angle stays still and the gradient remains visible.

---

## 8. Strict Anti-Patterns & Prohibitions

Coding agents must actively avoid the following generic AI tropes:

1. **NO Eyebrows, Kickers, or Overlines**:
   - Never create small category tags, uppercase tracked kickers, or eyebrow labels (e.g. `<p class="ve-label">Premise</p>`, `<p class="case-meta">Case Study</p>`) above headings. The owner explicitly dislikes them. Headings must speak for themselves directly.
2. **NO Decorative Numbering**:
   - Prohibit numbered section overlines like `01 Index`, `02 About` or decorative lists formatted as `01`, `02`, `03` (AI cliché).
3. **NO Rounded Corners**:
   - Never output `border-radius: 4px`, `8px`, `12px`, or `9999px` on buttons, inputs, cards, or portraits. Keep `border-radius: 0`.
4. **NO Middle Dots (`·`)**:
   - The middle dot symbol is completely banned as a separator across the entire site. Use commas, colons, slashes, em-dashes, or line breaks instead.
5. **NO Unnecessary Title Case**:
   - Keep case study section headings conversational in sentence case (e.g. *"The input is never clean. The system is built for that."*). Do not rewrite them into Chicago Title Case.
6. **Arrow Direction & Placement**:
   - External/page navigation arrows must point north-east: use `↗` (U+2197), not `→`. Back links use left arrow `←`.
   - Do not append `↗` to project/section headings (`h2`, `h3`) even when the heading is a link — keep `↗` for explicit action buttons and standalone link rows.

---

## 9. Blog Article Header Standard

Owner decision approved 2026-12-05 after local review of header variants. Applies to blog article pages (`/blog/*`) only; other sections are unaffected.

### Header Composition
- **Title**: `h1` set on the `--type-heading` step (`clamp(32px, 3.6vw, 48px)`), font-weight 680, `letter-spacing: -0.02em`, `line-height: 1.18`, `max-width: 26ch`, balanced wrapping. The `--type-display` step is not used for blog article titles.
- **Meta**: one quiet small-type line (author, format, date, reading time) with `/` separators; the copy-link control is a text-style button (`color: var(--mute)`, no fill), not the grey ghost button.
- **Hero padding**: `clamp(40px, 6vw, 72px) clamp(32px, 4vw, 48px)`.

### Living Equalizer Strip (Blog-Only Motion Exception)
- On blog articles whose subject is sound or music, a continuously animated equalizer strip (`.eq-live`, ~24px tall, bar width 4px, gap 4px) may sit directly under the `h1`.
- Bars: neutral `rgba(11, 11, 11, 0.15)` with every 7th bar in muted crimson `rgba(150, 0, 24, 0.35)`; heights, durations, and delays are randomized per bar via JS on page load; the animation loops indefinitely (`alternate`).
- It is decorative (aria-hidden), never conveys information, and must not appear on non-blog pages.
- Under `prefers-reduced-motion: reduce` the strip renders statically (no animation, settled heights).
- Intensity must stay low: the strip reads as a quiet signature of the page, not a focal element.
---

## 10. Blog Hub Ledger Standard

Owner decision approved 2026-12-05 after local review of three variants
(`scratch/blog-hub-variants.html`). Applies to the blog hub page (`/blog`)
only; other sections are unaffected.

### Composition
- The hub is a **ledger** (registry of records), not a magazine stream: posts
  are rendered as dense rows without resting images.
- **Row anatomy** (`.ledger-row`, the whole row is one link): date
  (`time`, tabular numerals), format (Эссе/Заметка), title (`h2`,
  `--type-lead`, weight 640), topics, reading time. One `1px` hairline
  (`--rule`) between rows is permitted because the ledger is an actual data
  table (exception to the no-hairline rule).
- **Preview rail** (desktop only, `>= 901px`): a sticky panel
  (`grid-column: 9 / 13`, `top: calc(var(--header-height, 64px) + 24px)`)
  that swaps on row hover/focus. Posts with a cover show the `16:9` image;
  posts without one show a typographic block (title set on `--type-heading`,
  weight 680, on `--bg-sunken`). The rail duplicates row content and is
  `aria-hidden`. On mobile (`<= 900px`) it is hidden; rows collapse to a
  stacked grid (date + format on one line, then title, then reading time).
- **Filters**: topic tabs as on the previous design (text style, crimson
  underline for active, counts, `?topic=` URL param, aria-live status).


---

## 11. Navigation Standard

Owner decision approved 2026-12-06 after the navigation audit (21 mechanisms,
14 patterns, duplicate implementations across pages). Three components remain
deferred with unapproved designs — **SectionNav**, **FilterTabs** (blog topic
filter), and the unified **Accordion** — and are listed in `docs/TODO.md`;
their current looks must not change until each design is separately approved.

### Arrow Grammar
- `↗` — navigation to another page or an external resource. Only on explicit
  actions and standalone link rows; never appended to `h2`/`h3` headings
  (see §8.6).
- `↓` — jump to an anchor on the same page.
- `←` — back one level up (BackLink).
- `←`/`→` as glyphs appear only inside carousel/stepper controls, with
  "Previous / Next" wording in `aria-label`. Flow arrows inside diagrams and
  prose (`→` as aria-hidden process notation) are content, not navigation,
  and are not affected by this rule.
- Interactive interface mocks marked `data-ui` keep their own conventions and
  are exempt from this grammar.

### Canonical Components (`src/components/nav/`)
1. **BackLink** (`BackLink.astro`) — the only "Back to …" pattern: inline
   link, arrow `←`, `--type-small`, color `--mute`, minimum touch height
   `44px`; hover shifts to `--signal`, press nudges 2px left. Replaces the
   four copied back links in `CaseStudy.astro`, `art/photography/*`, and
   `art/shum.astro`.
2. **Tabs** (`Tabs.astro`) — real tabs: `role="tablist"`/`role="tab"`,
   roving tabindex, `ArrowLeft`/`ArrowRight` move focus, `Home`/`End`
   jump to the ends, panels toggle via `hidden`. Visual: equal-width cell
   switcher; a `1px --rule` seam between cells (permitted as part of the
   approved control); hover cell `--bg-sunken`; active cell inverted (ink
   fill, white text) with a `3px` `var(--grad-spectrum)` bottom edge,
   related to the reading progress bar. The edge shimmers slowly with the
   same `rainbow-shimmer` motion as display headings (14s, disabled under
   `prefers-reduced-motion`). Replaces `switcher-tabs` in
   `art/shum.astro`.
3. **Stepper** (`Stepper.astro`) — a rail with square 14px nodes for
   sequential stages: past steps filled ink, current step carries the
   animated brand rainbow (`rainbow-shimmer`, static under
   `prefers-reduced-motion`), labels under the nodes (`--type-small`),
   caption under the rail with `aria-live="polite"`. Replaces the sequential step-button sets (SHUM
   Brain, StudioShum). The two non-sequential BlobTracker pickers (overlay
   style, Source/Result comparison) became Tabs instead: they pick a mode,
   not a step, so there is no past to fill.
4. **Carousel** (`Carousel.astro`) — one carousel: `←`/`→` arrow buttons
   in 44px cells (hover ink→`--signal` fill), counter `1 / N` in tabular
   numerals, keyboard arrows, swipe, `aria-live` status, "next" disabled on
   the last slide. The pager is the centered anchor of the toolbar; an
   optional page action passed through the `nav-extra` slot sits in the
   right zone, inset 16px from the edge. Pages without an action keep the
   pager centered as approved. Replaces the three "prev/next" implementations (AI Video
   Production carousel, SHUM scene slider, assistant stage-track). The SHUM
   scene slider therefore no longer wraps around. With `fade` the component
   toggles `is-active`, `aria-hidden` and `inert` so pages can crossfade
   slides. The assistant lifecycle keeps its numbered stage grid as a
   page-owned selector synced through `carousel:change`.
5. **Lightbox** (`src/components/nav/photoswipe-init.ts`) — one shared
   PhotoSwipe initialization module used by `PhotoGallery` and
   `art/shum.astro`; the az-photo-bar and shum-caption-bar UIs stay with
   their pages; no separate "Fullscreen" buttons (§6).
6. **ReadingProgress** (`ReadingProgress.astro`) — one shared bar and
   script instead of three copies (CaseStudy + both blog posts). The rainbow
   fill follows §7 and is not altered by this standard.
7. **CopyLink** (`CopyLink.astro`) — the post permalink copy control as a
   text-style button (`color: var(--mute)`, no fill) per §9, one component
   for both blog posts.
8. **VideoEmbed** (`VideoEmbed.astro`) — the only way a YouTube video may
   appear. It renders one `youtube-nocookie` `16:9` iframe with
   `loading="lazy"`, filling the slot the host page provides (`.video-frame`
   on `/ai`, `.stage-video` on `/art/shum`). Used by `ai/index` (four
   cases) and `art/shum` (per-work stage).

   The click-to-load facade that preceded it was removed on 2026-12-28 at
   the owner's request: it kept producing player-sizing defects and the owner
   chose a plain embed over that maintenance. The cost is real and accepted —
   `/ai` went from 204 KB to about 1.4 MB and loads YouTube player code for
   every video on page open. The trade-off is tracked in `docs/TODO.md`.

### Nav Rows
ExploreIndex rows and Art catalog "direction" rows share one markup: label
left, `↗` right, the arrow translates 3px up-right and turns `--signal`
on hover.

### 11a. Header and Section Bar (owner decision 2026-12-10)

Approved after the mobile header audit and a local prototype
(`scratch/header-bottom-panel.html`). It replaces the old phone header,
which stacked the brand over the navigation, was 104px tall, and pushed
`Download CV` off the right edge at 360px.

- **Phones (`<= 768px`)**: the sticky header keeps only the name and the CV
  action, 56px tall. The five sections move to a fixed bottom bar.
- **Bar composition**: `AI, Talks, Art, Blog, Contact`, equal cells, Art
  exactly in the middle. `AI` is the header-only short label for AI
  Development, the same simplification as `Talks` for Education & Speaking
  (spec §6). Cell height is 60px, above the 44px touch minimum.
- **Contact lives in the bar and never in the header** (owner decision; the
  header-Contact variant was rejected).
- **Fifth cell rule**: while there are five sections the fifth cell is
  Contact. A sixth section turns that cell into `More` and pushes Contact
  and the new sections into a sheet above the bar, keeping the first four
  cells fixed. A label that cannot fit its cell (measured with a text range,
  not `scrollWidth`) must trigger `More` rather than clip the word.
- **Active state**: the label carries the spectrum (§7.6) and turns bold
  (700 against 500), so colour is never the only signal. Home has no cell
  and therefore no marker.
- **Surface**: the bar is opaque `--bg-surface` with a 1px `--rule-strong`
  top edge, because a translucent bar over photographs drops the labels
  below 4.5:1. It is not a floating overlay, so it carries no shadow.
- **Space reservation**: `--section-bar-height` (61px plus the safe-area
  inset) is added to `body` padding, so the footer ends where the bar
  begins. `--header-height` is now defined globally (64px, 56px on phones)
  instead of being guessed by each `calc()` fallback.
- **Desktop (`>= 769px`)**: unchanged inline navigation. The CV action is a
  `CV` button with a monospace `+` / `−` indicator that opens a list of CV
  formats instead of downloading one file directly (spec §8; the single-file
  button of the 2026-12-10 morning decision was revised the same day once a
  second live PDF existed). The active desktop item keeps its crimson
  underline.

### Prohibitions Carried by This Standard
- No new "tab-like" button rows: anything that switches content is either a
  Tabs component or a Stepper, not a bespoke copy.
- No second copy of the reading-progress, back-link, copy-link, or
  PhotoSwipe-init code; extend the canonical component instead.
- SectionNav, FilterTabs, and Accordion redesigns stay frozen until their
  TODO items are approved (see `docs/TODO.md`).
