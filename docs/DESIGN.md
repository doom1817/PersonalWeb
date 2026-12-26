# Personal Archive — Design & Implementation Specification

> **Project:** Kdoom — Personal Website  
> **Brand / Author:** `KDOOM.` / `Kdoom` (never use a real personal name in public templates or docs)  
> **Design direction:** Swiss Archive  
> **Core idea:** A structured personal space for projects, memories, and ideas.  
> **Primary stack:** Hugo Extended (`v0.172.3`) + HTML templates + SCSS + vanilla JavaScript  
> **Document status:** Active implementation specification  
> **Version:** 1.1 (Kdoom Edition)

---

## 1. Product Definition

### 1.1 Purpose

This website is a personal archive and portfolio, not a conventional technical blog.

It should communicate three things:

1. **What I have made** — selected software projects, experiments, and creative work.
2. **What I have experienced or thought about** — short journal entries, personal notes, and occasional reflections.
3. **Who I am** — a concise introduction, interests, current focus, and external profiles.

Long-form technical tutorials may continue to live on dedicated technical publishing platforms. This site may link to those articles or preserve short project notes, but it should not compete with those platforms as a full technical knowledge base.

### 1.2 Positioning

**Personal Digital Archive / Swiss Archive**

A carefully organized collection with the visual discipline of Swiss graphic design and the information architecture of a digital archive.

The site should feel:

- Precise, calm, editorial, and personal.
- Visually distinctive without looking like a design agency landing page.
- Structured without feeling like an enterprise dashboard.
- Modern without relying on fashionable gradients, glass effects, or excessive animation.
- Easy to maintain as the archive grows over several years.

### 1.3 Content Priorities

| Priority | Content type | Role |
|---|---|---|
| 1 | Projects | Main proof of work and primary portfolio content |
| 2 | Journal | Ongoing personal record and activity stream |
| 3 | About | Identity, interests, background, and contact information |
| 4 | Archive | Cross-section chronological discovery |
| 5 | External writing and links | Pointers to technical articles and other platforms |

### 1.4 Non-goals

Do not turn the site into:

- A full-featured documentation platform.
- A résumé template with skill-progress bars and a large list of technology logos.
- A terminal-themed developer landing page.
- A social network with comments, likes, accounts, or feeds that require a backend.
- A complex dashboard with decorative widgets that do not help visitors explore content.

---

## 2. Information Architecture

### 2.1 Primary navigation

Use a compact global navigation with the following destinations:

| Label | Route | Purpose |
|---|---|---|
| Home | `/` | Introduction, selected work, recent journal entries |
| Projects | `/projects/` | Complete project index |
| Journal | `/journal/` | Personal notes and chronological writing |
| About | `/about/` | Personal profile and background |
| Archive | `/archive/` | Chronological overview across content types |
| Links | `/links/` | External profiles and technical publishing platforms |

The header may collapse some navigation items into a mobile menu, but Projects, Journal, and About must remain easy to reach.

### 2.2 Route map

```text
/
├── /projects/
│   ├── /projects/reservoir-management-system/
│   ├── /projects/creative-experiments/
│   └── /projects/personal-archive/
├── /journal/
│   ├── /journal/2026/...
│   └── /journal/2025/...
├── /about/
├── /archive/
├── /links/
└── /404.html
```

Routes should remain stable. Prefer lowercase, hyphenated slugs. Avoid embedding mutable categories or dates in project URLs unless there is a strong content reason.

### 2.3 Content relationships

- Projects are curated, relatively stable records.
- Journal entries are chronological and lightweight.
- A journal entry may link to one or more projects.
- A project may link to related journal entries, external demos, repositories, or technical articles.
- Archive is a discovery view, not a separate source of content.
- Links is a small curated directory, not a copy of every external platform page.

---

## 3. Visual Direction

### 3.1 Chosen direction

**Swiss Red + Asymmetric Grid + Typography-led Hero + Light-first theme**

The selected visual direction combines:

- Swiss design: strict alignment, strong typography, visible grid logic, restrained color, and clear hierarchy.
- Digital archive: dates, labels, numbering, metadata, chronology, and index-like navigation.
- Personal editorial design: generous whitespace, selected imagery, and readable long-form content.

### 3.2 Design principles

1. **Typography before decoration.** Use type scale, weight, alignment, and spacing to create visual hierarchy.
2. **Grid before cards.** Organize content with columns, rules, and alignment. Use card backgrounds only when they clarify grouping.
3. **Accent color has meaning.** Red marks active navigation, section numbers, selected states, and important actions. It is not a general decoration color.
4. **Metadata is part of the design.** Dates, project types, roles, status, and sequence numbers should be visible but secondary.
5. **Images are evidence.** Use screenshots, project imagery, and selected photography to explain the work. Avoid generic stock imagery when a real project image is available.
6. **Motion is quiet.** Interactions should feel immediate and restrained.
7. **Content remains primary.** Avoid animation or layout choices that make reading and browsing harder.

### 3.3 Visual character

- Background: warm off-white rather than pure white.
- Text: near-black rather than absolute black.
- Accent: signal red, used sparingly.
- Borders: thin neutral rules, usually 1px.
- Corners: square or minimally rounded (0–4px).
- Shadows: avoid by default; use only where elevation is functionally necessary (e.g. a search dialog).
- Texture: no noisy paper textures or decorative grain by default. The paper feeling should come from color and typography, not overlays.

---

## 4. Design Tokens

All colors, spacing, typography, and layout values must be defined centrally. Do not scatter raw design values across templates.

### 4.1 Color palette — light theme

| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#F4F3EE` | Main page background |
| `--color-surface` | `#FAF9F6` | Raised surfaces, search panel, subtle panels |
| `--color-surface-muted` | `#ECEAE3` | Quiet backgrounds and selected neutral areas |
| `--color-text` | `#20211E` | Main headings and body text |
| `--color-text-secondary` | `#62635D` | Secondary copy and descriptions |
| `--color-text-muted` | `#85867F` | Metadata, timestamps, helper labels |
| `--color-accent` | `#D93632` | Active navigation, indices, key links, selected states |
| `--color-accent-hover` | `#B92D2A` | Hover/pressed accent state |
| `--color-border` | `#D5D3CB` | Dividers, card outlines, grid rules |
| `--color-border-strong` | `#A8A69E` | Stronger separators and focus context |
| `--color-focus` | `#245BC7` | Visible keyboard focus indicator |
| `--color-success` | `#4E7657` | Optional positive status only |
| `--color-warning` | `#A66A24` | Optional warning status only |

The chosen palette is neutral-first. Red should occupy a small visual share, generally less than 5% of the visible interface area. Do not use red for every button, tag, icon, or metadata label.

### 4.2 Color rules

- Use `--color-bg` for the page canvas.
- Use `--color-surface` for overlays and elements that need separation from the canvas.
- Use `--color-text` for readable content; do not use pure black as the default.
- Use `--color-text-muted` only for non-essential metadata, never for long body copy.
- Use the accent color for meaningful emphasis, not large background blocks.
- Keep status colors separate from the brand accent.
- Verify text contrast for all combinations. A muted color must still be readable at its rendered size.

### 4.3 Dark theme — future-ready tokens

The first release is light-first. The CSS architecture should allow a dark theme later without duplicating component styles.

Suggested future values (not required for the first milestone):

| Token | Suggested dark value |
|---|---|
| `--color-bg` | `#171815` |
| `--color-surface` | `#20211E` |
| `--color-surface-muted` | `#292A26` |
| `--color-text` | `#F0EFE9` |
| `--color-text-secondary` | `#C0BFB7` |
| `--color-text-muted` | `#96968E` |
| `--color-accent` | `#F05A52` |
| `--color-border` | `#3B3C36` |
| `--color-border-strong` | `#62635D` |

Do not implement a dark toggle until the light theme is complete and visually consistent. When implemented, support `light`, `dark`, and `system` preferences and avoid a flash of the wrong theme on initial render.

### 4.4 Typography

Use a compact font system with distinct roles rather than many decorative fonts.

| Role | Preferred stack | Usage |
|---|---|---|
| Latin UI and headings | `Inter`, `Geist`, system sans-serif | Navigation, headings, cards, buttons |
| Chinese/Japanese fallback | `Noto Sans SC`, `Noto Sans JP`, system sans-serif | CJK text and mixed-language copy |
| Metadata | `IBM Plex Mono`, `JetBrains Mono`, monospace | Dates, indices, project metadata, technical labels |
| Code | `JetBrains Mono`, `SFMono-Regular`, monospace | Code examples, if any |

Recommended CSS stacks:

```css
--font-sans: "Inter", "Geist", "Noto Sans SC", "Noto Sans JP", sans-serif;
--font-mono: "IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;
```

Do not assume Latin fonts contain Chinese or Japanese glyphs. Test mixed-language headings, punctuation, numerals, and line wrapping on Windows, macOS, Android, and iOS. Self-host fonts only when licensing and file size are understood; otherwise use reliable system fallbacks.

### 4.5 Type scale

Use fluid sizing for large headings and stable sizing for body text.

| Token | Desktop target | Mobile target | Typical use |
|---|---:|---:|---|
| `--text-display` | `clamp(56px, 8vw, 112px)` | `42–56px` | Home hero |
| `--text-page-title` | `48–64px` | `34–42px` | Section and project titles |
| `--text-h2` | `32–40px` | `26–30px` | Major content headings |
| `--text-h3` | `22–26px` | `20–22px` | Subsections |
| `--text-card-title` | `20–24px` | `18–20px` | Project and journal cards |
| `--text-body` | `16–18px` | `16px` | Main copy |
| `--text-small` | `14px` | `14px` | Supporting copy |
| `--text-meta` | `12–13px` | `12px` | Dates, categories, indices |

Typography behavior:

- Display title: weight 750–850, line-height around 0.9–1.0, tight negative tracking.
- Page title: weight 700–800, line-height around 1.0–1.1.
- Body: weight 400, line-height 1.65–1.8.
- Metadata: monospaced, uppercase only where appropriate, with modest letter spacing.
- Chinese body copy: line-height around 1.75–1.9 for comfortable reading.
- Avoid tracking values that make Chinese glyphs look artificially spaced.

### 4.6 Spacing scale

Use an 8px base rhythm, with a few smaller values for optical alignment.

| Token | Value |
|---|---:|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--space-12` | 48px |
| `--space-16` | 64px |
| `--space-20` | 80px |
| `--space-24` | 96px |

Use larger spacing between major page sections than within components. Do not apply the same gap everywhere; hierarchy should be visible through spacing.

### 4.7 Shape, border, and motion tokens

```css
--border-width: 1px;
--radius-sm: 2px;
--radius-md: 4px;
--radius-lg: 6px;
--shadow-overlay: 0 16px 48px rgb(0 0 0 / 0.12);
--motion-fast: 140ms;
--motion-base: 200ms;
--motion-slow: 280ms;
--ease-standard: cubic-bezier(0.2, 0, 0, 1);
```

Use square corners for large layout containers and subtle rounding only for small controls or media where it improves polish. No large pill-shaped cards by default.

---

## 5. Layout System

### 5.1 Container and grid

Use a responsive 12-column grid on desktop.

| Property | Desktop | Tablet | Mobile |
|---|---:|---:|---:|
| Main columns | 12 | 8 | 4 |
| Max content width | 1360px | 100% | 100% |
| Horizontal page padding | 48–64px | 32px | 20–24px |
| Column gap | 20–24px | 18–20px | 12–16px |
| Header height | 72–84px | 68–76px | 60–68px |
| Major section gap | 80–112px | 64–80px | 56–72px |

The main content width should be fluid but capped. Avoid stretching long text across the full desktop viewport.

### 5.2 Grid behavior

- Desktop: 12 columns, asymmetric compositions allowed.
- Tablet: 8 columns, preserve hierarchy but reduce the number of parallel regions.
- Mobile: 4 columns, stack content in a deliberate order.
- Use CSS Grid for primary composition and Flexbox for local alignment.
- Avoid absolute positioning for primary content layout.
- Define reusable grid utilities or layout components rather than repeating arbitrary percentages.

### 5.3 Reading width

- Long-form article text: 680–760px maximum.
- Project narrative text: 680–760px maximum.
- Project screenshots and diagrams: may use the wider content column (up to 1100–1200px).
- Metadata rails and table-of-contents regions should remain secondary to the reading column.

### 5.4 Asymmetry

Asymmetry is intentional but must remain aligned to the grid. Each section should have a clear anchor edge and consistent alignment. Do not create asymmetry by randomly offsetting elements.

---

## 6. Page Specifications

## 6.1 Home (`/`)

The home page is the primary identity page. It should quickly answer: who is this, what has this person made, and what is new?

### Required sections

1. **Header** — brand name, compact navigation, search trigger (optional for first release), and theme control (only when dark mode exists).
2. **Hero** — typography-led, large `KDOOM.` or `PERSONAL ARCHIVE` headline; concise one- or two-line description; optional small index label such as `PERSONAL ARCHIVE / 001`.
3. **Selected Projects** — 2–3 curated projects, with one primary project allowed to receive more visual space.
4. **Recent Journal** — 3–5 recent entries with date, title, and category.
5. **About Teaser** — short personal introduction and a clear link to the About page.
6. **External Links** — GitHub, technical writing platforms, and contact channels.
7. **Footer** — copyright, RSS if enabled, and lightweight navigation.

### Hero rules

- Typography is the primary visual element, not a large stock photo.
- Use one supporting image or abstract visual only if it contributes to the identity.
- Hero title should occupy a strong portion of the first viewport without pushing all useful content below the fold.
- Include one clear next action such as `Explore projects`.

### Home page composition

Recommended desktop layout:

- Hero: 7/5 or 6/6 column split; headline and intro on one side, optional visual on the other.
- Selected Projects: 3-column grid, with one featured 2-column item allowed when there is a genuinely stronger project.
- Journal + About: asymmetric two-column or three-column region.
- Sections separated by 1px rules and consistent vertical spacing.

Do not force every section into a card grid. Prefer headings, horizontal rules, metadata, and aligned content blocks.

## 6.2 Projects Index (`/projects/`)

Purpose: make the body of work easy to scan and filter.

### Required elements

- Page title and one-sentence introduction.
- Category filters, such as `All`, `Web Application`, `Creative Experiment`, and `Tooling`.
- Project count or small index metadata.
- Responsive project grid/list.
- Optional featured project at the top.

### Project item content

Each project preview should include:

- Cover image or representative screenshot.
- Project name.
- One- or two-sentence summary.
- Year or date range.
- Project type/status.
- Up to 3 relevant technology or category labels.
- A clear link to the project detail page.

Avoid technology-logo clouds and progress bars. Technology should be metadata, not decoration.

## 6.3 Project Detail (`/projects/<slug>/`)

Purpose: explain a project as a piece of work, not just display a screenshot.

### Required structure

1. Project index and date/type metadata.
2. Project title and concise summary.
3. Hero screenshot or visual.
4. Project facts: role, period, status, platform, and technology stack.
5. Overview: context, motivation, and objective.
6. Problem / approach: what was difficult and how it was approached.
7. Features or design decisions: selected details, not an exhaustive feature dump.
8. Architecture or implementation: diagrams and technical details where useful.
9. Screenshots / media gallery.
10. Outcome, lessons learned, and current status.
11. External actions: repository, live demo, related article (only when available).
12. Previous / next project navigation.

### Reservoir management system as the initial featured project

Use the project as the first detailed portfolio case study. Present it accurately as a personal/graduation project. Do not invent users, deployment scale, performance results, production usage, or business impact.

Potential sections:

- Context: a small/mountain reservoir operation management scenario.
- Goal: organize operational information and make core workflows easier to understand and manage.
- Scope: only include implemented or clearly planned capabilities, with status labels where necessary.
- System design: include architecture and domain diagrams only when they match the actual implementation.
- Screenshots: use real application screenshots when available; do not use generated mockups as proof of implemented functionality.
- Development notes: explain technical decisions and trade-offs honestly.

## 6.4 Journal Index (`/journal/`)

Purpose: provide a calm, chronological record.

### Required elements

- Page title and short description.
- Entries grouped by year or month.
- Each row includes date, title, optional category, and a short summary where useful.
- Pagination only when the content volume requires it.
- Optional filters for entry type, but do not overcomplicate the first release.

Journal categories may include:

- `Diary`
- `Life`
- `Learning`
- `Experiment`
- `Reflection`

The category list should remain small and meaningful. Do not create tags for every entry.

## 6.5 Journal Detail (`/journal/<slug>/`)

- Narrow reading column.
- Clear title, date, and category metadata.
- Minimal reading progress indicator (optional).
- Comfortable paragraph width and line height.
- Images displayed at appropriate widths with captions when needed.
- Previous / next entry navigation.
- Related project link when relevant.

Journal entries do not need a complex right sidebar by default. Prioritize a quiet reading experience.

## 6.6 About (`/about/`)

The About page should feel personal rather than like a conventional résumé.

Suggested sections:

- Short introduction.
- Current interests and areas of exploration.
- Selected experience or milestones (only verified facts).
- Current focus (`Now` section).
- Selected tools or technologies, shown as a compact text list rather than logo badges.
- Contact and external profiles.

Do not fabricate a biography, dates, employment history, credentials, or claims. Content must come from the site owner.

## 6.7 Archive (`/archive/`)

Purpose: let visitors explore the site as a growing record.

- Group projects and journal entries by year.
- Use compact index rows with date, title, type, and route.
- Make projects visually distinguishable from journal entries without relying on color alone.
- Do not duplicate content manually; derive the archive from existing Hugo pages.
- Allow an entry to be opened directly from the index.

## 6.8 Links (`/links/`)

A small, curated collection of external destinations.

Possible groups:

- Code: GitHub and code-hosting profiles.
- Writing: technical blog platforms.
- Social: selected public profiles.
- Contact: email or another deliberate contact method.

Only show links that are actually configured. Do not render empty or placeholder destinations.

## 6.9 404 Page

- Clear `404` index label.
- Friendly statement that the page could not be found.
- Links to Home, Projects, and Journal.
- Keep the same typography and grid system as the rest of the site.

---

## 7. Component System

Components should be reusable, semantically named, and visually consistent. Prefer a small, well-defined component set over a large library.

### 7.1 Global components

| Component | Responsibility |
|---|---|
| `SiteHeader` | Brand, primary navigation, mobile navigation |
| `SiteFooter` | Copyright, external links, optional RSS |
| `SectionHeading` | Section index, heading, optional view-all link |
| `Metadata` | Date, category, year, status, role |
| `ProjectCard` | Project cover, title, summary, metadata, link |
| `JournalRow` | Date, title, category, optional summary |
| `Tag` | Small category/technology label |
| `TextLink` | Underlined or arrow-accompanied inline link |
| `ImageFigure` | Responsive image, optional caption and lightbox trigger |
| `Rule` | Horizontal/vertical divider |
| `EmptyState` | Helpful state for empty archive/search/filter results |

### 7.2 Component visual rules

**ProjectCard**

- Image aspect ratio: 4:3 or 3:2 by default; use 16:9 for wide screenshots.
- Title and metadata must remain readable without hover.
- Hover may change title color, move an arrow by a few pixels, or subtly adjust image scale (maximum around 1.02).
- The entire card may be clickable only if it remains accessible and does not contain nested interactive links.

**JournalRow**

- Date aligned consistently in a narrow metadata column.
- Title occupies the flexible column.
- Category is optional and visually quiet.
- Hover should make the row's link state clear without changing layout dimensions.

**Tag**

- Use small neutral backgrounds or outlined styles.
- Red is reserved for active or selected filters, not every tag.
- Tags must not resemble buttons unless they are interactive.

**SectionHeading**

- Use numbered sections such as `01 / PROJECTS` where it improves the archive identity.
- Number and accent mark use the red token.
- Heading text remains near-black.
- A horizontal rule may extend into remaining grid space.

### 7.3 Interaction states

Every interactive element must define the following states where applicable:

| State | Required treatment |
|---|---|
| Default | Clear affordance, no unnecessary decoration |
| Hover | Subtle color, underline, arrow, or image response |
| Focus-visible | High-contrast visible outline; never remove focus without replacement |
| Active/pressed | Small immediate feedback, no large movement |
| Selected | Persistent state using accent and/or shape, not color alone |
| Disabled | Lower contrast and non-interactive cursor/semantics |
| Loading | Only where asynchronous enhancement exists; avoid fake loading states |
| Empty | Explain what is empty and how to return or broaden the view |

### 7.4 Global navigation interactions

- Current route is clearly marked, preferably by a short red underline or red index marker.
- Hover and focus states are visible.
- On mobile, use a real button for menu toggle with `aria-expanded` and `aria-controls`.
- Escape closes an open mobile menu or dialog.
- Opening a menu must not cause unexpected layout shifts.

### 7.5 Search interaction (optional first-release enhancement)

If site-wide search is implemented:

- Trigger from the header and support `Ctrl+K` / `Cmd+K`.
- Provide a visible close control and Escape-to-close behavior.
- Move focus into the input on open and return focus to the trigger on close.
- Search projects and journal entries; optionally include About and Links.
- Show result title, content type, and date where appropriate.
- Provide a helpful empty state.
- Do not require a server; use a static index such as Pagefind.

### 7.6 Image lightbox (optional enhancement)

- Only enable on images that benefit from enlargement.
- Support mouse, keyboard, and touch.
- Close via close button, Escape, and backdrop click where safe.
- Prevent background scroll while open and restore focus after close.
- Include useful alternative text on the original image.
- Do not make every decorative image open a lightbox.

---

## 8. Motion and Interaction Principles

### 8.1 Motion language

Motion should confirm an action, not become a feature by itself.

Recommended durations:

- Hover/focus color changes: 120–160ms.
- Small transform or underline transitions: 160–220ms.
- Dialog entrance/exit: 180–240ms.
- Avoid long scroll-triggered sequences.

Recommended effects:

- Underline reveal or color shift on links.
- Small arrow translation (2–4px).
- Very subtle project image scale (maximum around 1.02).
- Light opacity transition for dialogs and menus.

Avoid:

- Scroll hijacking.
- Forced smooth scrolling for every navigation event.
- Large parallax effects.
- Cursor-following decorations.
- Constantly animated backgrounds.
- Motion that delays access to content.

### 8.2 View Transitions (PPT "Morph"-style smooth transitions)

To add tactile continuity without heavy animation libraries, use the browser-native **View Transitions API**:

- **Cross-document (MPA) navigation morph**:
  - Enable `@view-transition { navigation: auto; }` in global CSS.
  - Assign deterministic, matching `view-transition-name` values on shared elements between list views (Home / `/projects/`) and detail views (`/projects/<slug>/`), specifically:
    - Project cover container: `view-transition-name: project-cover-<slug>`
    - Project title: `view-transition-name: project-title-<slug>`
  - When navigating from a project card to its detail page, the cover and title smoothly morph into place (`240–280ms`, `cubic-bezier(0.2, 0, 0, 1)`) while surrounding page chrome cross-fades cleanly.
- **Same-document filter reflow**:
  - On `/projects/`, wrap category filter DOM updates in `document.startViewTransition(...)` when supported so remaining project cards glide smoothly to their new grid positions instead of snapping abruptly.
- **Strict guardrails**:
  - Zero third-party animation or SPA router dependencies.
  - Progressive enhancement only: unsupported browsers fall back to normal instant navigation with zero breakage.
  - Under `prefers-reduced-motion: reduce`, disable morph/cross-fade durations completely (`animation-duration: 0.001ms !important`).

### 8.3 Reduced motion

Respect `prefers-reduced-motion: reduce`. When enabled:

- Disable non-essential transforms, transitions, and view-transition animations.
- Do not use parallax or scroll-based animation.
- Preserve immediate state changes and focus feedback.

### 8.4 Progressive enhancement

The site must remain usable when JavaScript is disabled. Navigation, project links, journal links, and core content must be rendered as ordinary HTML links and content. JavaScript may enhance filtering, search, lightbox, theme preference, and menu behavior, but it must not be required to read the site.

### 8.5 Signature interactions (approved)

To bring tactile craft to Swiss Archive without external libraries or decorative clutter, the following interactions are approved as progressive enhancements (and note: the bottom red footer accent bar was intentionally removed to keep the page end quiet):

- **Loading intro (`_partials/intro.html`, `js/intro.js`)**: Plays once per browser session (`sessionStorage` key `kdoom-intro`) via a ~1.8s Swiss 12-column grid + wordmark reveal + `000→100` counter + bottom progress bar, exiting with an upward clip wipe. Clicking or pressing any key skips immediately; `prefers-reduced-motion: reduce` skips it completely; a 3.5s CSS failsafe guarantees content is never blocked if JS fails.
- **Staggered hero reveal (`js/reveal.js`)**: Home hero elements reveal cleanly in sequence (`opacity` + `8px` rise) after the intro finishes (or immediately on subsequent pages).
- **Circular paper-reveal theme toggle (`js/theme.js`)**: Uses `document.startViewTransition` + radial `clip-path` animation centered on the `◐` header button (`.vt-theme` isolates the root transition from cross-document morph rules).
- **Dynamic scroll coordinate & progress line (`js/scroll-coord.js`)**: Updates the header coordinate label with a mechanical flip as sections scroll into view (`[data-section]`), paired with a 1px reading progress line along the header bottom border.
- **Archive command palette (`_partials/command-palette.html`, `js/command-palette.js`)**: `Ctrl+K` / `Cmd+K` / `/` (or header `Ctrl K`) opens a `<dialog>` backed by a build-time JSON index (`search-index.json`, with optional Pagefind expansion later) plus quick actions (theme toggle, random archive entry, reservoir project jump).
- **Journal inline quick peek (`_partials/journal-row.html`, `js/peek.js`)**: Each journal row exposes a `+` toggle (hidden when JS is off) that smoothly expands summary, word count, reading time, and related project links inline.
- **Mobile navigation drawer (`js/nav.js`)**: At `<= 600px`, collapses primary links under a `MENU` / `CLOSE` toggle with `aria-expanded`, `Esc` close, and focus restoration.
- **Anime.js v4 precision motion (`assets/js/vendor/anime.esm.min.js`, bundled via Hugo `js.Build` with zero npm toolchain)**:
  - Unified `createTimeline` choreography for the loading intro + `ARCHIVE INDEX` count-up (`reveal.js`).
  - Plotter-style SVG line drawing (`svg-draw.js` via `svg.createDrawable`) on inline project concept SVG covers (`data-svg-draw`), with subtle accent-stroke hover redraw.
  - Critically damped spring micro-physics (`spring-micro.js` via `spring({ stiffness: 260, damping: 24 })`) on the `.swiss-mark` overlapping circles.
  - Below-the-fold staggered scroll-in (`scroll-reveal.js`) for `.project-card` and `.journal-row` groups (progressive enhancement; bypassed under `prefers-reduced-motion: reduce`).

---

## 9. Responsive Rules

### 9.1 Breakpoints

Use a small breakpoint set and prefer content-driven adjustments.

```scss
$breakpoint-mobile: 600px;
$breakpoint-tablet: 900px;
$breakpoint-desktop: 1200px;
```

These are initial values, not rigid laws. Adjust only when the content layout requires it.

### 9.2 Desktop (`> 1200px`)

- Full 12-column grid.
- Navigation displayed inline.
- Hero may use an asymmetric split.
- Project index may use three columns.
- Project detail may use a narrow narrative column with a wider media area.

### 9.3 Tablet (`600px–1200px`)

- Use 8 columns or a simplified 12-column grid.
- Reduce hero title size and section spacing.
- Project index uses two columns when cards remain readable.
- Metadata may move below titles if the horizontal space becomes constrained.
- Keep navigation visible only if it fits comfortably; otherwise use the mobile menu.

### 9.4 Mobile (`<= 600px`)

- Use a 4-column grid.
- Stack hero text before the supporting visual.
- Project cards become one column or a compact two-column layout only when image and text remain legible.
- Turn wide metadata rows into stacked labels.
- Reduce large section gaps but retain enough breathing room.
- Navigation becomes a compact menu.
- Avoid horizontal overflow; tables and diagrams must have a deliberate mobile fallback.
- Main body text remains at least 16px.
- Touch targets should be approximately 44px or larger where practical.

### 9.5 Responsive content priority

On narrow screens, content order should be:

1. Identity and main introduction.
2. Selected projects.
3. Recent journal entries.
4. About summary.
5. External links and footer.

Do not hide important project information on mobile just to preserve a desktop composition.

---

## 10. Accessibility Requirements

Accessibility is part of the implementation, not a final polish step.

- Use semantic landmarks: `header`, `nav`, `main`, `article`, `section`, and `footer` appropriately.
- Use one clear `h1` per page and maintain a logical heading hierarchy.
- All controls must be keyboard reachable.
- Provide visible `:focus-visible` styles.
- Use descriptive link text; avoid repeated ambiguous labels such as `Read more` without context.
- Add meaningful `alt` text to informative images; use empty alt text for purely decorative images.
- Do not rely on red/green or color alone to communicate status or selection.
- Ensure sufficient text and UI contrast.
- Respect reduced-motion preferences.
- Dialogs and mobile menus must manage focus correctly.
- Use accessible names for icon-only buttons.
- Do not use hover as the only way to reveal essential content.

---

## 11. Hugo Implementation Architecture

### 11.1 Technical approach

Use Hugo as the static site generator with native Go templates, SCSS, and vanilla JavaScript.

Do not add React, Vue, Svelte, or another frontend framework unless a specific future requirement justifies the additional complexity. The site is primarily a content and presentation system; server-side rendering at build time is sufficient.

Recommended baseline:

- Hugo Extended when SCSS/Sass compilation is used.
- Hugo templates for all page rendering.
- Hugo Pipes for asset processing, minification, and fingerprinting.
- Vanilla JavaScript modules for small interactions.
- Pagefind or an equivalent static search index only when search is implemented.

Pin and document the Hugo version used by the project. Current pinned version: **Hugo Extended `v0.172.3`** (`windows/amd64`). Do not assume every environment has the same version.

In this workspace, the Hugo project lives inside `E:\PersonalWeb\site\`, alongside `docs/` (public project docs), `private/` (gitignored local ops/diary/drafts), `tools/` (deploy & helper scripts), and `avatar/` (future AI assistant assets).

### 11.2 Suggested directory structure

```text
personal-archive/
├── archetypes/
│   ├── default.md
│   ├── projects.md
│   └── journal.md
│
├── assets/
│   ├── scss/
│   │   ├── main.scss
│   │   ├── abstracts/
│   │   │   ├── _tokens.scss
│   │   │   ├── _mixins.scss
│   │   │   └── _breakpoints.scss
│   │   ├── base/
│   │   │   ├── _reset.scss
│   │   │   ├── _typography.scss
│   │   │   └── _global.scss
│   │   ├── layout/
│   │   │   ├── _container.scss
│   │   │   ├── _grid.scss
│   │   │   ├── _header.scss
│   │   │   └── _footer.scss
│   │   ├── components/
│   │   │   ├── _project-card.scss
│   │   │   ├── _journal-row.scss
│   │   │   ├── _tag.scss
│   │   │   ├── _section-heading.scss
│   │   │   └── _dialog.scss
│   │   └── pages/
│   │       ├── _home.scss
│   │       ├── _projects.scss
│   │       ├── _project-single.scss
│   │       ├── _journal.scss
│   │       └── _about.scss
│   │
│   ├── js/
│   │   ├── main.js
│   │   ├── navigation.js
│   │   ├── filters.js
│   │   ├── theme.js
│   │   ├── search.js
│   │   └── lightbox.js
│   │
│   └── images/
│       └── ...
│
├── content/
│   ├── _index.md
│   ├── projects/
│   │   ├── _index.md
│   │   ├── reservoir-management-system/
│   │   │   ├── index.md
│   │   │   ├── cover.webp
│   │   │   └── images/
│   │   └── creative-experiments/
│   │       ├── index.md
│   │       └── cover.webp
│   ├── journal/
│   │   ├── _index.md
│   │   └── 2026/
│   │       └── first-note/
│   │           └── index.md
│   ├── about/
│   │   └── index.md
│   ├── archive/
│   │   └── index.md
│   └── links/
│       └── index.md
│
├── data/
│   ├── profile.yaml
│   └── external-links.yaml
│
├── layouts/
│   ├── _partials/
│   │   ├── head.html
│   │   ├── header.html
│   │   ├── footer.html
│   │   ├── section-heading.html
│   │   ├── project-card.html
│   │   ├── journal-row.html
│   │   ├── metadata.html
│   │   └── image-figure.html
│   ├── _markup/
│   │   ├── render-image.html
│   │   ├── render-link.html
│   │   └── render-codeblock.html
│   ├── projects/
│   │   ├── section.html
│   │   └── page.html
│   ├── journal/
│   │   ├── section.html
│   │   └── page.html
│   ├── page.html
│   ├── section.html
│   ├── home.html
│   ├── archive.html
│   └── 404.html
│
├── static/
│   ├── favicon.svg
│   └── ...
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── hugo.yaml
├── package.json              # Only if needed for local tooling or Pagefind
└── README.md
```

This is a suggested structure, not a requirement to create every file immediately. Start with the files needed for the first milestone and add folders when there is actual content or functionality.

### 11.3 Hugo content model

Use Hugo sections for the main content types:

- `projects`: curated project case studies.
- `journal`: personal entries.
- `about`, `archive`, and `links`: standalone pages.

Use page bundles for content that owns images or other media. A project should normally be a leaf bundle with `index.md` and its local images. Section landing pages should use `_index.md`.

Example:

```text
content/projects/reservoir-management-system/
├── index.md
├── cover.webp
├── dashboard.webp
├── architecture.svg
└── workflow.png
```

Prefer page resources for project-specific media. Use the global `assets/` directory for shared site assets such as fonts, global illustrations, and styles.

### 11.4 Project front matter schema

Use consistent front matter. Keep optional fields optional; do not render missing metadata as empty labels.

```yaml
---
title: "Reservoir Operation Management System"
summary: "A management system for small and mountainous reservoir operations."
date: 2026-01-01
year: 2026
projectType: "Web Application"
status: "In Progress"
role: "Full-stack Developer"
featured: true
weight: 1
cover: "cover.webp"
technologies:
  - Java
  - Spring Boot
  - Vue
  - MySQL
links:
  repository: ""
  demo: ""
  article: ""
---
```

Rules:

- `date` should represent a meaningful project date (start, release, or last major update); explain the convention in content guidance.
- `status` must reflect the real state (`In Progress`, `Completed`, `Archived`, etc.).
- `featured` controls homepage curation.
- `weight` controls manual ordering where needed.
- Do not invent metrics or claims to make a project look more impressive.
- Store external URLs only when they exist and are intended to be public.

### 11.5 Journal front matter schema

```yaml
---
title: "A Note on Building a Personal Archive"
date: 2026-12-15
summary: "A short reflection on organizing projects and personal notes."
category: "Reflection"
draft: false
relatedProjects:
  - "reservoir-management-system"
---
```

Journal content should remain lightweight. Use the publication date as the primary archive key. Do not add too many taxonomies unless they improve actual discovery.

### 11.6 Site configuration

Use a single clear configuration style (YAML is acceptable) and avoid duplicating values between configuration, data files, and templates.

Example minimal `hugo.yaml` (or equivalent `hugo.toml`; note Hugo `v0.158+` uses `locale` instead of deprecated `languageCode`):

```yaml
baseURL: "https://kdoom.online/"
locale: "zh-cn"
title: "Kdoom — Personal Archive"
enableRobotsTXT: true

permalinks:
  projects: "/projects/:slug/"
  journal: "/journal/:year/:month/:slug/"

params:
  description: "A personal space for projects, memories, and ideas."
  author: "Kdoom"
  defaultTheme: "light"
  accentColor: "red"

menu:
  main:
    - name: "Projects"
      pageRef: "/projects"
      weight: 10
    - name: "Journal"
      pageRef: "/journal"
      weight: 20
    - name: "About"
      pageRef: "/about"
      weight: 30
    - name: "Archive"
      pageRef: "/archive"
      weight: 40
    - name: "Links"
      pageRef: "/links"
      weight: 50

markup:
  goldmark:
    renderer:
      unsafe: false

sitemap:
  changeFreq: "monthly"
```

This is a starting example. Confirm the final base URL, language strategy, permalinks, and menu configuration before launch. Do not enable unsafe Markdown rendering globally unless there is a specific, reviewed need.

### 11.7 Template architecture

Use a shared base template and focused partials.

- `layouts/baseof.html`: document shell and shared layout blocks.
- `layouts/home.html`: homepage composition.
- `layouts/projects/section.html`: projects index.
- `layouts/projects/page.html`: project detail.
- `layouts/journal/section.html`: journal index.
- `layouts/journal/page.html`: journal detail.
- `layouts/_partials/`: reusable site components.
- `layouts/_markup/`: Markdown render hooks.

Follow Hugo's template lookup rules. Keep section-specific presentation in the matching section directory rather than adding many conditionals to a single giant template.

### 11.8 Asset pipeline

- Keep authored SCSS and JavaScript in `assets/`.
- Use Hugo Pipes for processing, minifying, and fingerprinting production assets.
- Use a single main stylesheet entry point that imports the token, base, layout, component, and page layers.
- Split JavaScript by responsibility; load only what a page needs where practical.
- Avoid adding a build toolchain if Hugo Pipes can solve the problem cleanly.
- If a package manager is introduced, document why it is needed and pin dependencies.

### 11.9 Render hooks

Use render hooks to keep Markdown output consistent:

- `render-image.html`: responsive image output, dimensions, alt text, optional caption, and lightbox opt-in.
- `render-link.html`: consistent external-link handling and safe attributes.
- `render-codeblock.html`: optional styled code blocks for occasional technical notes.

Do not force code-block UI into pages that rarely contain code. Render hooks should improve content semantics and consistency, not add decoration for its own sake.

### 11.10 Search and filtering

Search is optional for the first public release. If implemented, prefer a static search index such as Pagefind because the site has no backend requirement.

Project filtering can be implemented using server-rendered category metadata and a small progressive-enhancement script. All projects must remain available as normal links when JavaScript is unavailable.

### 11.11 SEO and feeds

- Set a meaningful page title and description for every indexable page.
- Use canonical URLs.
- Provide Open Graph metadata and social preview images when available.
- Keep Hugo sitemap and robots output correctly configured.
- Provide RSS for Journal if it is useful to the publishing workflow.
- Use descriptive slugs and meaningful image alternative text.
- Do not add fake structured data or ratings.

### 11.12 Deployment, Privacy Boundary, and AstrBot Integration

- **Primary deployment (Tencent Cloud Nginx)**: Build locally via `hugo --minify --cleanDestinationDir` and sync `site/public/` using `tools/deploy.ps1`, which reads gitignored `private/ops/deploy.config.json` (never commit real server IPs, ports, or keys). Because output is 100% static, it remains zero-effort portable to GitHub Pages or Cloudflare Pages at any time.
- **Privacy boundary**:
  - `private/` (`private/ops/`, `private/diary/`, `private/drafts/`) is strictly `.gitignore`'d and never compiled into `site/public/`.
  - Local Obsidian notes (`E:\mdTips`) remain decoupled from this repository; never bulk-sync sensitive files or interview folders.
- **Interactive project explainers via `archify` skill**:
  - Project detail pages (`/projects/<slug>/`) may include interactive standalone HTML diagrams or one-page explainers generated with the **`archify`** skill (`architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall`, or `explainer`).
  - Keep intermediate `.archify/` authoring/validation folders gitignored; publish only finalized standalone HTML artifacts to `site/static/diagrams/<project-slug>/<name>.html`.
  - Embed them in project Markdown via a Swiss-styled Hugo shortcode (`{{< archify-diagram src="/diagrams/<slug>/<name>.html" title="..." height="540" >}}`): 1px hairline border, mono figure header, lazy-loaded `<iframe>`, and an `Open full view ↗` link.
  - For real codebases, always author diagrams against actual repository evidence (`--repo-root`) so diagrams remain truthful and never fabricate architecture or schemas (see Section 13.2).
- **AstrBot workflow**:
  - **Private QQ diary assistant**: AstrBot may draft journal entries into `private/drafts/` using Section 11.5 front matter with `draft: true` for manual review before publishing.
  - **Future web assistant (optional, Phase 3+)**: If added later, keep the default Swiss Archive UI clean by using a restrained drawer trigger; route all requests through a same-origin Nginx reverse proxy (`/api/avatar-chat`) that injects the API key server-side and enforces rate limiting. Never expose API keys or raw port `6196` in frontend code.

---

## 12. Performance and Asset Rules

- Prefer WebP or AVIF for photographs and screenshots when browser support and source quality permit; retain an appropriate fallback if needed.
- Provide explicit image dimensions or aspect-ratio containers to reduce layout shift.
- Use responsive image sizes for large project visuals.
- Lazy-load below-the-fold images; do not lazy-load the primary hero image if it is the largest contentful element.
- Avoid shipping large icon libraries for a handful of icons; use small inline SVGs or a minimal icon set.
- Avoid autoplay video and heavy animation libraries.
- Minify and fingerprint production assets.
- Keep JavaScript small and defer non-critical behavior.
- Prefer system font fallbacks and a limited number of font files.
- Validate performance on a mid-range mobile device, not only on a desktop development machine.

---

## 13. Content and Editorial Rules

### 13.1 Voice

- Write naturally and specifically.
- Prefer concrete project details over generic claims.
- Keep homepage copy brief.
- Let project pages carry detail.
- Journal writing may be informal, but titles and dates should remain consistent.

### 13.2 Project imagery

Priority order:

1. Real screenshots from the working project.
2. Real diagrams or implementation images.
3. Original visualizations created specifically for the project.
4. Neutral placeholders only during development.

Do not present generated interface imagery as a screenshot of implemented software. Clearly distinguish concept art from actual product screenshots.

### 13.3 Status honesty

Use clear labels such as `In Progress`, `Completed`, `Prototype`, or `Archived`. Planned features must not be described as implemented. Avoid unverified user counts, usage statistics, performance claims, or production outcomes.

---

## 14. Implementation Plan and Acceptance Criteria

Build the site in increments. Each phase should have a reviewable result before additional polish is added.

### Phase 0 — Foundation

Deliver:

- Hugo project initialized.
- Content sections and front matter conventions established.
- Design tokens and typography loaded.
- Shared base template, header, and footer created.

Acceptance:

- Site builds without errors.
- All routes resolve.
- No duplicated global style values.
- Basic semantic HTML and responsive container work.

### Phase 1 — Homepage and Project Detail Prototype

Deliver:

- Homepage with typography-led hero and asymmetric grid.
- Selected project area.
- One complete project detail page using the reservoir management system.
- Reusable project card and metadata components.

Acceptance:

- The first viewport communicates identity and primary navigation clearly.
- Projects are visually dominant without overwhelming the page.
- Project facts and content are truthful and sourced from front matter/content.
- Layout works at desktop, tablet, and mobile widths.

### Phase 2 — Projects and Journal

Deliver:

- Projects index and project detail templates.
- Journal index and journal detail templates.
- Chronological ordering and simple project category filters.

Acceptance:

- No empty metadata labels.
- Filters do not hide content permanently or break without JavaScript.
- Journal rows remain readable on mobile.
- Project and journal routes are stable.

### Phase 3 — About, Archive, and Links

Deliver:

- About page.
- Unified archive view derived from existing content.
- Curated external links page.

Acceptance:

- No duplicated manually maintained archive entries.
- External links open correctly and have clear labels.
- Empty or unconfigured links are omitted.

### Phase 4 — Interaction and Accessibility

Deliver:

- Mobile navigation.
- Visible hover and focus states.
- Optional search and image lightbox where useful.
- Reduced-motion support.

Acceptance:

- Keyboard-only navigation is usable.
- Focus is visible and managed in dialogs.
- Essential content remains available without JavaScript.
- Reduced-motion preference is respected.

### Phase 5 — Production Readiness

Deliver:

- Responsive image processing.
- SEO metadata, sitemap, robots, and optional RSS.
- Production asset fingerprinting/minification.
- Deployment workflow and documented local commands.

Acceptance:

- Production build succeeds reproducibly.
- No broken internal links or missing assets.
- No horizontal overflow at common viewport sizes.
- Images do not cause major layout shifts.
- Page titles, descriptions, and social metadata are meaningful.

---

## 15. Definition of Done

A page or feature is considered complete only when:

- It follows the selected Swiss Archive visual direction.
- It uses central design tokens rather than arbitrary local values.
- It works at desktop, tablet, and mobile widths.
- It has semantic markup and keyboard-accessible interactions.
- It respects reduced-motion preferences.
- It does not depend on JavaScript for core content access.
- It does not contain placeholder claims or invented project details.
- It has no obvious console errors, broken routes, or missing assets.
- It has been reviewed against the relevant acceptance criteria.

---

## 16. Instructions for AI Coding Agents

Treat this document as the design and implementation contract.

1. Read this file before creating or changing page templates, styles, or interactions.
2. Preserve the selected direction: Swiss Red, asymmetric grid, typography-led hero, light-first theme.
3. Do not replace the design with a generic Hugo theme aesthetic or a standard developer landing page.
4. Do not add gradients, glassmorphism, oversized rounded cards, heavy shadows, or decorative animations unless explicitly approved.
5. Build reusable components and centralize design tokens.
6. Keep content separate from presentation. Do not hard-code project titles, dates, and descriptions into templates when they belong in front matter or content files.
7. Do not invent biographical details, project outcomes, repository URLs, demos, or screenshots.
8. Prefer Hugo-native features and small vanilla JavaScript modules.
9. Do not introduce a frontend framework or dependency without explaining the concrete need.
10. Preserve semantic HTML, keyboard access, focus states, contrast, and reduced-motion behavior.
11. Implement one phase at a time and verify its acceptance criteria before moving on.
12. When a design decision is not specified, choose the simplest option consistent with this document and record any significant deviation.
13. Before completion, report changed files, commands run, build results, and known limitations.

---

## 17. Official References

Use official documentation as the source of truth when Hugo behavior or configuration is uncertain.

- Hugo Documentation: <https://gohugo.io/documentation/>
- Hugo Directory Structure: <https://gohugo.io/getting-started/directory-structure/>
- Hugo Content Organization and Page Bundles: <https://gohugo.io/content-management/organization/>
- Hugo Template Types: <https://gohugo.io/templates/types/>
- Hugo Template Lookup Order: <https://gohugo.io/templates/lookup-order/>
- Hugo Configuration: <https://gohugo.io/configuration/>
- Hugo Sitemap Configuration: <https://gohugo.io/configuration/sitemap/>
- Pagefind Documentation: <https://pagefind.app/docs/>

When documentation changes, follow the installed Hugo version and current official documentation rather than relying on outdated snippets from third-party themes.

---

**End of specification.**
