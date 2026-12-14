# Design System

Tokens and components for the recommended direction (Assembly, Six Strokes). The wireframes in [wireframes/](wireframes/) are drawn with exactly these values, so what you see there is what this file specifies. Token names here match `wireframes/wireframe.css`.

---

## 1. Colour

### 1.1 Palette

| Token | Hex | Use |
|---|---|---|
| `obsidian` | `#0A0B0D` | Page ground |
| `graphite-1` | `#111317` | Raised surface (figures, inputs) |
| `graphite-2` | `#191C21` | Second step (plates, device frames) |
| `hairline` | `#272B33` | Dividers. Decorative only |
| `line-ui` | `#646A76` | Borders that identify a control (inputs, buttons, placeholders) |
| `platinum` | `#E9EAED` | Primary text, primary button fill, logo strokes |
| `silver` | `#A9AEB8` | Secondary text |
| `steel` | `#7F8591` | Tertiary text, labels |
| `paper` | `#F2F3F4` | Light ground for reading bands |
| `paper-2` | `#E6E8EB` | Light second step |
| `ink` | `#0E1013` | Text on paper |
| `ink-2` | `#4A505A` | Secondary text on paper |
| `ink-3` | `#666C77` | Tertiary text on paper |
| `marker` | `#F5E133` | The one colour. The monogram's crossbar and "my part" marks. On dark grounds it is a line or a fill; on paper it is only ever a fill behind ink, like a highlighter |
| `signal` | `#6FD3E6` | Signal traces inside figures only (for example the synthetic EEG figure) |
| `alert` | `#FF7A6E` | Form errors on dark grounds, always with an icon and a message |
| `alert-on-paper` | `#B3261E` | The same on paper |

There are no gradients, glows or tinted shadows anywhere in the system.

### 1.2 Measured contrast (WCAG 2.2)

| Pair | Ratio | Passes |
|---|---|---|
| platinum on obsidian / graphite-1 / graphite-2 | 16.4 / 15.5 / 14.2 | AA and AAA text |
| silver on obsidian / graphite-2 | 8.8 / 7.7 | AA and AAA text |
| steel on obsidian / graphite-1 / graphite-2 | 5.3 / 5.0 / 4.6 | AA text |
| marker on obsidian / graphite-1 / graphite-2 | 14.7 / 13.9 / 12.8 | AA and AAA |
| ink on marker (highlight fill) | 14.2 | AA and AAA text |
| marker on paper | 1.2 | **Fails.** Never a line, border or text on paper; fill behind ink only |
| line-ui on obsidian / graphite-1 / graphite-2 | 3.6 / 3.4 / 3.1 | 3:1 for control boundaries |
| ink on paper | 17.2 | AA and AAA text |
| ink-2 on paper / paper-2 | 7.3 / 6.6 | AA text |
| ink-3 on paper | 4.8 | AA text (use `ink-2` on paper-2) |
| alert on obsidian / alert-on-paper on paper | 7.8 / 5.9 | AA text |
| obsidian on platinum (primary button) | 16.4 | AA and AAA text |

`hairline` is 1.4:1 by design. It never carries meaning on its own.

### 1.3 Rules

1. **Platinum is the interface.** Buttons, links, focus rings and active states are platinum or ink. There is no accent-coloured button.
2. **Marker yellow marks what Waqas made.** The crossbar of the monogram, the "My part" rule, his boxes in architecture diagrams, the current navigation item. Nothing else: never a button, a link, an error, a gradient or a glow. Meaning never rests on the colour alone; each use also has a label, a heavier line or a legend.
3. **Why yellow.** Measured against the main brand colour of every client and employer site in the CV, red sat 0.03 OKLab units from Zone's orange and indigo 0.06 from FMECC's blue, close enough to be read as the same colour. Marker yellow's nearest neighbour is 0.16 away (Movers & Packers' amber). The check is on the moodboard, section 3.
4. **The work brings the colour.** Screenshots and recordings are the only saturated areas on a page.
5. **Room tones.** A case study may set two variables on its own wrapper: a ground tint and a frame colour drawn from the project's own identity. Header, text colours and the marker do not change. Values per project are in [CASE_STUDY_CONTENT_PLAN.md](CASE_STUDY_CONTENT_PLAN.md).
6. **Dark first, with paper bands.** Reading-heavy bands (the six layers, case-study prose) switch to paper for comfort and rhythm. There is no site-wide light/dark switch in version 1 (D-18).

---

## 2. Typography

| Family | Role | File | Weight on the wire |
|---|---|---|---|
| Archivo Variable (weight 100–900, width 62–125) | Display and text | Latin subset with the width axis | 90 kB |
| JetBrains Mono Variable (weight 100–800) | Values and code only | Latin subset | 40 kB |

Both are SIL OFL 1.1, self-hosted through Fontsource. Archivo is preloaded; JetBrains Mono is not. Both use `font-display: swap` with a size-adjusted system fallback so the swap does not shift layout.

### 2.1 Scale

| Style | Size | Line height | Weight | Width | Tracking |
|---|---|---|---|---|---|
| Display | `clamp(2.75rem, 7.4vw, 7rem)` | 0.93 | 640 | 116% desktop, 108% tablet, 96% mobile | −0.022em |
| Title (h2) | `clamp(1.9rem, 3.7vw, 3.4rem)` | 1.02 | 620 | 112% (100% mobile) | −0.018em |
| Chapter title | `clamp(2rem, 4.6vw, 4.25rem)` | 0.98 | 640 | 114% (100% mobile) | −0.02em |
| Subtitle (h3) | `clamp(1.3rem, 2vw, 1.75rem)` | 1.15 | 600 | 108% | −0.01em |
| Heading 4 | 1.125rem | 1.3 | 600 | 104% | 0 |
| Lead | `clamp(1.125rem, 1.5vw, 1.375rem)` | 1.5 | 400 | 100% | 0 |
| Body | 1.0625rem (1rem on mobile) | 1.6 | 400 | 100% | 0 |
| Small | 0.9375rem | 1.5 | 400 | 100% | 0 |
| Label | 0.8125rem, upper case | 1.2 | 600 | 110% | 0.07em |
| Value (mono) | 0.8125rem | 1.4 | 500 | n/a | 0 |

### 2.2 Rules

1. **Width is the signature.** Headlines are wide on large screens and narrow on phones, so a long word never forces a tiny size. Width may animate (hero settle); weight does not.
2. **Sizes use `clamp()` with a rem floor.** Nothing is sized in viewport units alone, so browser zoom to 200% works.
3. **Mono is for values:** dates, versions, counts, asset and commit numbers, code. It is never used for a decorative label above a heading.
4. **Labels are rare.** Table headers and footer group names only.
5. **Measure:** body text is capped at 62 characters, leads at 46.
6. Headings use `text-wrap: balance`. Headline text is never split into per-letter elements in the accessibility tree (see Motion spec, M-03).

---

## 3. Layout

| Token | Value |
|---|---|
| Grid | 12 columns, maximum width 1360 px |
| Page gutter | `clamp(20px, 4vw, 56px)` |
| Column gap | `clamp(16px, 2vw, 32px)` |
| Spacing scale | 8, 16, 24, 40, 64, 104, 168 px |
| Band padding | 104 px desktop, 64 px tablet, 56 px mobile |
| Breakpoints | Mobile below 720 px, tablet 720 to 1099 px, desktop from 1100 px |
| Corner radius | 0. Exceptions: device frames that mirror real hardware, and the favicon tile |
| Depth | Tone steps and overlap. No drop shadows |
| Texture | One static grain tile (under 4 kB) at about 3% opacity on dark grounds. Lighting exists only on the hero object |
| Touch targets | 44 px minimum; primary buttons 52 px |

---

## 4. Components

| Component | Description | States and notes |
|---|---|---|
| Header | Solid ground, hairline below. Monogram, five links, CV button | Sticky. Never translucent. Current page has a 2 px marker underline. On mobile: monogram and a Menu button |
| Mobile menu | Full-screen sheet with the five links at subtitle size, CV, email | Focus is trapped; Escape and the Close button dismiss it; page behind is inert |
| Button, primary | Platinum fill, obsidian text, 52 px | Hover: fill shifts to white and the arrow moves 4 px. Focus: 2 px platinum outline, 3 px offset. Magnetic on desktop (M-12) |
| Button, secondary | `line-ui` border, platinum text | Same focus treatment |
| Text link | Underlined, 1 px; 2 px on hover | Never colour alone |
| Chapter | A full-width work entry with index line, large title, one-sentence lead, "My part" rule, status, media | Five layouts, one per chapter, so no two flagships look alike |
| Parts list | Three linked rows inside the Zone chapter | Whole row is the link target |
| Archive row | Table row: project, type, surfaces, year, status | Becomes a stacked block on mobile. Filtering animates layout (M-08) |
| Filter bar | Three groups of toggle buttons | `aria-pressed`, results count in a live region, state in the URL |
| Status mark | A 9 px square and a word: filled = live, half = in use, outline = pre-launch, dashed = in development, bar = not live | Always paired with text; shape differs as well as fill |
| "My part" rule | A marker rule in the margin beside one sentence that starts "My part.": 3 px on dark, 8 px on paper (where it reads as a highlighter stroke) | The only place prose is marked |
| Media frame | Real screenshot or recording in a plain frame with caption and source | Fixed aspect ratio reserved before load. Recordings have a visible pause control |
| Device frame | Thin outline of a phone or desktop window around a real capture | Drawn in CSS. No glossy mock-up renders |
| Figure | Diagram or chart on `graphite-1` with a caption | Diagrams are sanitized and redrawn; boxes Waqas built have a 2 px marker border on dark, or a marker fill with an ink border on paper; other boxes have a 1 px border; a legend says which is which |
| Spec list | Definition list of plain facts | Mono for values |
| Timeline | Dated rows for experience | Dates in mono, left column |
| Form field | Label above, 52 px input, hint below | Errors in `alert` with an icon and text; never placeholder-as-label. Yellow is never an error colour |
| Footer | Large monogram, site links, external links, motion control | Contains a "Pause motion" control at all times |

**Icons.** Lucide (ISC licence), imported one by one: arrow right, arrow down, arrow up-right, menu, close, pause, play, download, external link, check. Brand marks for GitHub and LinkedIn ship as local SVG files.

---

## 5. Motion tokens

| Token | Value |
|---|---|
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| Durations | 120 ms (press), 200 ms (hover, fades), 320 ms (menus, filters), 600 ms (reveals), 900 ms (hero and page transitions) |
| Distance | Reveals travel at most 24 px. Nothing slides in from off-screen |

Full behaviour: [MOTION_AND_3D_SPECIFICATION.md](MOTION_AND_3D_SPECIFICATION.md).

---

## 6. How the tokens reach Tailwind CSS 4

Tokens are declared once in CSS and become utilities through `@theme`. This is an illustration of the approach, not project code:

```css
@import "tailwindcss";

@theme {
  --color-*: initial;                 /* remove the default palette, including indigo */
  --color-obsidian: #0A0B0D;
  --color-platinum: #E9EAED;
  --color-marker: #F5E133;
  --font-sans: "Archivo Variable", system-ui, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, monospace;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --breakpoint-md: 45rem;             /* 720 px */
  --breakpoint-lg: 68.75rem;          /* 1100 px */
}
```

Semantic variables (`--bg`, `--text`, `--line`) are set on `:root` and overridden inside `.paper` bands and case-study wrappers, then exposed with `@theme inline`. Removing Tailwind's default palette makes it impossible to reach for a stock colour by accident.
