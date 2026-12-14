# Performance and Accessibility

How the site meets the acceptance targets in the brief, how each target is measured, and what is checked before launch. Budgets here are the ones the CI workflow in [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) enforces.

**Baseline.** The current portfolio scores 70 for mobile performance in Lighthouse (LCP 4.1 s, TBT 260 ms, CLS 0.01) and 100 for accessibility, best practices and SEO ([PORTFOLIO_AUDIT.md](PORTFOLIO_AUDIT.md)). The new site has to match the three 100s while carrying far more motion, so accessibility is designed in, not audited at the end.

---

## 1. Targets and how they are measured

| Target (from the brief) | Measured with | Conditions | Pass |
|---|---|---|---|
| Mobile Lighthouse performance ≥ 90 | Lighthouse 13, mobile preset | Simulated Slow 4G (150 ms round trip, 1.6 Mbit/s), 4× CPU slowdown, 412 × 823 screen. Production build. Median of five runs. Run on every page template: home, work, a rich case study, a compact project page, expertise, experience, about, contact, 404 | ≥ 90 on every template |
| LCP ≤ 2.5 s | Lighthouse (lab) and real-visitor data (field) | As above; field at the 75th percentile | Lab ≤ 2.5 s on every template |
| CLS ≤ 0.1 | Lighthouse and field | As above | Lab ≤ 0.05 (half the limit, to leave room); field ≤ 0.1 |
| INP ≤ 200 ms (field) | Real-visitor data. In the lab, Total Blocking Time is the stand-in | Field at the 75th percentile | Lab TBT ≤ 200 ms on the mobile preset; field INP ≤ 200 ms once data exists |
| About 60 FPS on capable devices | Chrome performance trace | A mid-range laptop with integrated graphics at 1440 × 900, during the hero entrance, pointer orbit and a full scroll of the home page | 95% of frames within 16.7 ms; no frame over 50 ms after load |
| Works on ordinary phones | Chrome remote debugging on your own Android phone, or Safari Web Inspector on an iPhone | The same scroll of the home page and one case study | CSS 3D hero and reveals hold about 60 FPS; nothing waits for a download to be readable |
| WCAG 2.2 AA | Automated axe checks plus the manual checks in section 6 | Every route, default and reduced-motion modes | Zero axe violations; every manual check passes |
| Full keyboard navigation | Playwright keyboard tests plus a manual pass | Every route | Every action reachable and visible in focus order |
| Reduced-motion support | Playwright with reduced motion emulated | Every route | Static hero; no reveal, parallax or scrubbed motion; nothing hidden |
| No horizontal overflow | Playwright | Widths 320, 360, 390, 412, 768, 820, 1024, 1280, 1440 and 1920 px | Page width equals window width on every route at every width |
| No dependency on WebGL for essential content | Playwright with WebGL disabled, and again with JavaScript disabled | Every route | All text, links and media present; the hero shows Tier 0 or Tier 1 |

**Two honest limits.**

1. **Field data may never arrive.** A personal site may not get enough visits to appear in Chrome's public field dataset. Real INP is then known only if the site reports it itself, which is decision D-22 (analytics). Cloudflare Web Analytics is free, sets no cookies and reports Core Web Vitals from real visits; whether it reports INP at the 75th percentile is to be confirmed at setup. Without it, INP is judged from TBT and from traces on your own phone.
2. **Lighthouse never sees the WebGL hero.** Headless Chrome renders WebGL in software, so the capability checks fail and Lighthouse measures Tier 1. That is the right score for most visitors, but it means Tier 2 is measured separately, by the manual performance trace above on a real graphics chip.

---

## 2. Budgets

Compressed transfer sizes. CI fails the build if a budget is exceeded.

### 2.1 Per page, first load on a phone

| Item | Budget | Expected |
|---|---|---|
| HTML | 35 kB | 10 to 30 kB |
| CSS | 20 kB | about 15 kB |
| JavaScript needed to use the page (entry and route) | 130 kB | about 115 kB |
| All JavaScript after the page goes idle (adds GSAP and Motion's features) | 230 kB | about 200 kB |
| Fonts | 130 kB | 90 kB Archivo (preloaded) and 40 kB JetBrains Mono (when first used) |
| Images in the first screen | 150 kB | 0 on home, where the largest element is the headline |
| Total, home page | 500 kB | about 350 kB |
| Total, a rich case study, first screen only | 700 kB | Depends on its hero module. Everything below the first screen loads as it approaches |
| Requests before first render | 3 | The HTML, the CSS and Archivo |
| Third-party requests on load | 0 | The form service is contacted only on submit |

### 2.2 Desktop only

| Item | Budget | When |
|---|---|---|
| WebGL hero (Three.js, React Three Fiber, the scene) | 270 kB | After the page is idle, and only when every capability check passes |
| Engraving textures | 6 × 8 kB | With the scene |

### 2.3 Media

| Kind | Rule |
|---|---|
| Screenshots | AVIF first, WebP second, generated at 480, 800, 1200, 1600 and 2400 px wide from one source capture. `width` and `height` always set so space is reserved. `loading="lazy"` below the first screen; `fetchpriority="high"` on a project page's hero image only |
| Recordings | MP4 (H.264) at 1440 px wide or narrower, at most 1.5 MB each, no audio track. A poster image is shown first. On desktop they play muted when in view; on phones, with data saver on, or with reduced motion they wait for a tap. A pause control is always visible |
| Diagrams and the synthetic EEG figure | Inline SVG, drawn for the site |

---

## 3. How each technique in the brief is applied

| Brief item | How | Verified by |
|---|---|---|
| Lazy-loaded 3D assets | The WebGL scene is a separate chunk imported only after the page is idle and the checks in the motion spec (section 2.6) pass | A test asserts no Three.js request on a phone-sized viewport and with reduced motion |
| Adaptive device pixel ratio | Starts at the device's ratio capped at 1.75. If frame rate averages under 45 FPS for two seconds, it steps to 1.25, then 1. If still slow, the scene is removed and Tier 1 returns | Prototype trace (roadmap, phase 2) |
| Compressed GLB models and textures | **No models are needed.** The geometry is generated in code from the six monogram shapes, under 2,000 triangles. The six engraving textures are small alpha images in WebP. If a model is ever added, it ships as glTF with Meshopt compression and KTX2 textures | Budget in 2.2 |
| Optimised WebP and AVIF | Generated at build time by vite-imagetools and sharp, served through `<picture>` | Build output check |
| Route-based code splitting | Each route is its own module, prefetched when a link is hovered or focused | Bundle report in CI |
| Static fallbacks when WebGL is unavailable | Tier 0 (inline SVG, in the HTML) and Tier 1 (CSS 3D) | Playwright runs with WebGL and with JavaScript disabled |
| Pausing off-screen rendering | The WebGL loop stops when the hero is under 1% visible or the tab is hidden. The idle drift stops after five seconds. ScrollTriggers only run within their range. Recordings pause when they leave the screen | Performance trace shows no frames while the hero is off-screen |
| Animation clean-up | `useGSAP` reverts tweens, ScrollTriggers and text splits on unmount; the scene disposes geometry, materials and textures; observers disconnect | Mount and unmount test for each animated component |
| Self-hosted fonts | Fontsource, Latin subset, WOFF2. Archivo preloaded. A fallback face with `size-adjust` and ascent and descent overrides matched to Archivo, so the swap does not move text | CLS budget |
| Search-engine-friendly pre-rendering | Every route is rendered to HTML at build time. Content, headings and links are in the HTML before scripts run | A test fetches each page without JavaScript and checks its `h1`, title and main text |
| Sitemap, robots and structured metadata | Generated at build time from the route list. `Person`, `CreativeWork` or `SoftwareApplication`, and `BreadcrumbList` as JSON-LD | Schema validation in a unit test; Google's Rich Results Test once live |

**Also:**

- **The largest element on the home page is the headline, which is text.** It is visible at first paint and never animated in. On mobile the width-axis settle (M-01) is off.
- **No third-party script runs on load.** No tag manager, no chat widget, no embedded social feed, no external font service.
- **Hydration stays small.** Content for a page is in that page's route chunk, not in one site-wide file.
- **Caching.** Hashed files are cached for a year; HTML is revalidated on every request. The host compresses with Brotli.

---

## 4. What each kind of device gets

| Device | Hero | Motion | Downloads beyond the page |
|---|---|---|---|
| Capable desktop or laptop (passes every check) | Tier 2, WebGL | Full | WebGL chunk on idle |
| Other desktops and laptops | Tier 1, CSS 3D | Full | None |
| Tablets and phones | Tier 1, CSS 3D (tilt only on phones) | Shorter reveals; no pointer effects | None |
| Any device with data saver on | Tier 0, static drawing | Reveals only. Recordings wait for a tap | None |
| Reduced motion or "Pause motion" | Tier 0 | None. Everything is in place at first paint | None |
| JavaScript off or failed | Tier 0 | None | None. Every page is fully readable and every link works |

Tier 1 moves six layers with CSS transforms, which the browser hands to the graphics chip, so it costs almost nothing on an ordinary phone.

---

## 5. Accessibility: WCAG 2.2 AA in practice

### 5.1 Structure and navigation

- Landmarks on every page: header, navigation, main, footer. One `h1` per page and no skipped heading levels.
- A "Skip to content" link, first in the tab order and visible when focused.
- Each page has a unique title, for example "Zone EEG SDK · Waqas Gul".
- After client-side navigation, focus moves to the new page's `h1` and the page title is announced in a polite live region. View transitions never delay this.
- Project pages carry a breadcrumb: Work / Zone / EEG SDK.
- The contact link sits in the same place in the header and footer on every page (2.2's "consistent help").
- Link text names its destination ("Zone EEG SDK case study", never "Read more"). Links that leave the site say so and open in the same tab.

### 5.2 Keyboard

- Every action works from the keyboard in visual order. Nothing is reachable only by hover or drag.
- Focus is always visible: a 2 px outline in the text colour, offset 3 px, at least 3:1 against its background.
- **Focus is never hidden behind the sticky header** (2.4.11): `scroll-padding-top` equals the header height.
- The mobile menu traps focus while open, closes on Escape and returns focus to the Menu button; the page behind is inert.
- Filters are toggle buttons with `aria-pressed`; the number of results is announced.
- Swipe strips on phones have previous and next buttons (2.5.7, dragging movements).
- Magnetic buttons (M-12) react to the pointer only; with the keyboard they behave like ordinary buttons.

### 5.3 Colour and contrast

- Every text pair is measured in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): body text at least 4.5:1, large text at least 3:1, control boundaries and focus rings at least 3:1.
- Colour never carries meaning alone (1.4.1). Status marks differ in shape and always have a word. "My part" is a written label as well as a marker rule. In diagrams, your boxes have a heavier border as well as the colour, and a legend.
- Marker yellow is 1.2:1 on paper, so on light grounds it is only ever a fill behind ink, never a line or text.
- **Forced colours (Windows contrast themes).** The monogram uses system colours, status marks keep an outline so they do not disappear, and focus rings stay visible. Checked by hand.

### 5.4 Motion

- The system reduced-motion setting is honoured everywhere, and the footer's "Pause motion" control does the same for anyone.
- Nothing moves on its own for more than five seconds (2.2.2): the hero's idle drift stops; recordings have a visible pause control.
- No flashing anywhere (2.3.1). No parallax on text. Interaction-triggered motion can be switched off (2.3.3, a AAA criterion the site meets anyway).
- Content is never hidden waiting for an animation. If scripts fail, a CSS rule reveals everything after 2.5 s.

### 5.5 Text, zoom and reflow

- Text sizes use `clamp()` with a rem minimum, so browser zoom to 200% enlarges text (1.4.4). Zoom is never disabled.
- At 320 px wide (400% zoom on a 1280 px screen) every page reflows to one column with no horizontal scrolling (1.4.10). Tables become stacked rows.
- Pages survive increased letter, word and line spacing without clipping (1.4.12).

### 5.6 Pointer and touch

- Targets are at least 44 × 44 px, well above the 24 × 24 px minimum (2.5.8).
- The hero's pointer orbit is decoration; nothing depends on it.

### 5.7 Images, figures and recordings

- Every screenshot has alt text saying what it shows, and a caption naming its source ("Local build, demo data").
- The hero canvas and its static drawing are decorative and hidden from assistive technology; the headline says what the object means.
- Diagrams have a text description below them listing the same parts and connections.
- Recordings have no sound, so they need no captions, but each has a one-sentence description of what happens in it (1.2.1).

### 5.8 Text effects and screen readers

- Only headings are split for reveals, by line, never by letter (M-03). The original text stays the accessible name and the split pieces are hidden from assistive technology. A manual screen-reader pass confirms each heading is read once, whole.
- The width-axis headline settle changes no text.

### 5.9 Contact form

- Visible labels above fields; hints linked with `aria-describedby`; `autocomplete="name"` and `autocomplete="email"` (1.3.5).
- Errors are written in text under the field, with an icon, linked to it, and the field is marked invalid. On submit, focus moves to the first error. Success and failure messages receive focus.
- No CAPTCHA or puzzle. A hidden honeypot field catches bots.
- A plain email link sits beside the form, so contact never depends on scripts or the form service.

### 5.10 Documents

- The Experience page carries the full CV as HTML, so the PDF is a convenience, not the only copy.
- The CV PDF is exported tagged, with a title, language and reading order.

---

## 6. Release checks

| Check | Tool | When | Pass |
|---|---|---|---|
| Accessibility rules | axe through Playwright | Every change, in CI | Zero violations on every route, default and reduced motion |
| Keyboard paths | Playwright | Every change | Menu, filters, form and every link reachable and operable |
| Overflow at ten widths | Playwright | Every change | None |
| No JavaScript, no WebGL | Playwright | Every change | All content present |
| Lighthouse budgets | Lighthouse CI | Every change | Section 1 targets and section 2 budgets |
| WebGL frame rate | Chrome performance trace, real graphics chip | After motion or scene changes | Section 1 |
| Screen readers | NVDA with Firefox or Chrome on Windows; VoiceOver on an iPhone or TalkBack on Android, whichever you have | Before launch | Every page understandable and operable |
| Zoom and reflow | Browser at 200% and 400% | Before launch | No loss of content or function |
| Forced colours | Windows contrast theme | Before launch | Mark, status marks and focus visible |
| Real phones | Your own phone, plus any older Android available | Before launch | Smooth scroll; readable at once on mobile data |
| Browsers | Chrome, Edge, Firefox; Safari on iPhone (and on a Mac if available) | Before launch | Same content and behaviour. Safari's CSS 3D and view transitions get a specific check |

---

## 7. Risks to these targets

| Risk | Effect | Mitigation |
|---|---|---|
| The width-axis settle on the desktop headline (M-01) moves words on each line while it runs | Could register as layout shift in field CLS | Measured in the prototype. If it adds more than 0.01, it is replaced with a fade, or dropped |
| Font swap moves text | CLS | Size-adjusted fallback face; Archivo preloaded |
| A heavy WebGL frame on a weak laptop | Janky scrolling | Native scrolling (no Lenis); frame-rate monitor steps quality down, then falls back to Tier 1 |
| Recordings are large | LCP and data use on phones | Posters first; nothing plays on phones until tapped |
| Hydration on slow phones | TBT and INP | Small entry chunk; content split per route; GSAP and Motion load after first paint |
| Safari differences in CSS 3D and view transitions | Visual glitches on iPhone | Tested on a real iPhone before launch; transitions are progressive, so pages still work without them |
| Lighthouse never exercises Tier 2 | A WebGL regression could go unseen | Manual trace whenever the scene changes |
