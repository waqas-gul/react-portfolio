# Brand Identity

Three identity concepts for Waqas Gul / WG. **Recommended: Concept A, "Six Strokes".**

See them side by side, on dark and light, at favicon sizes, with animation storyboards: [wireframes/brand-concepts.html](wireframes/brand-concepts.html). Vector files are in [brand/](brand/).

All three avoid code brackets, gradients and glows. All typefaces named here are under the SIL Open Font License and can be self-hosted.

---

## Concept A. Six Strokes (recommended)

**Logo concept.** The initials are built from exactly six strokes. The W is four bars that fold like a ribbon. The G is one arc and one crossbar. Five strokes are platinum. The crossbar, the stroke that completes the mark, is marker yellow. Each stroke is also one layer of a product (interface, apps, services, data, delivery, devices), which is what the hero object and the homepage are built from.

| Element | Specification |
|---|---|
| Monogram | Files: `wg-monogram-on-dark.svg`, `wg-monogram-on-light.svg`, `wg-monogram-one-colour.svg`. Drawn on a 224 × 120 grid. Cap height 72, stroke 16 (ratio 0.22, a bold weight that holds at small sizes). W bars lean 21 units over the cap height and overlap at each joint; alternating tones make the fold. G: radius 28 to the stroke centre, open at 45°, crossbar from the centre to the outer edge |
| Wordmark | "Waqas Gul" in Archivo, weight 640, width 112%, tracking −1.5%, sentence case. No "Engr." prefix. Final outlines are produced at build time from the licensed font file |
| Lockup | Monogram left, wordmark right, separated by one stroke width. Clear space on all sides: one stroke width. The monogram may stand alone; the wordmark may not replace it in the header |
| Compact mark | `wg-compact-on-dark.svg`. The W with the yellow stroke moved beneath it as an underline. Used wherever the full monogram would fall below 40 px wide |
| Favicon | `favicon.svg`. Compact mark on an obsidian tile with flat platinum bars (the two-tone fold disappears below 32 px). Deliver as SVG plus 32 px ICO, 180 px Apple touch icon, and 192 and 512 px manifest icons |
| Minimum sizes | Full monogram: 40 px wide on screen, 12 mm in print. Compact mark: 16 px |

**Colour**

| Role | Dark ground | Light ground |
|---|---|---|
| Ground | Obsidian `#0A0B0D` | Paper `#F2F3F4` |
| Strokes | Platinum `#E9EAED` and `#AEB3BD` | Ink `#0E1013` and `#4A505A` |
| Crossbar | Marker `#F5E133` (14.7:1 on obsidian) | Ink `#0E1013`. Yellow on paper is 1.2:1, too weak to hold the G's shape, so on light grounds the mark is ink only. Where colour is wanted on a light page, use the dark mark on an obsidian tile |

Full palette and measured contrast: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

**Typography.** Archivo (variable weight and width) for everything; JetBrains Mono for values and code only.

**Logo animation storyboard** (plays once per visit, 1.5 s, on first load; never loops)

| Time | Frame | Motion |
|---|---|---|
| 0.00 s | Empty obsidian | Nothing. Page text is already visible |
| 0.10–0.75 s | The four W bars arrive one at a time, each sliding along its own slope from behind the plane | 120 ms stagger, 420 ms each, `expo.out`. Scale 0.94 → 1, opacity 0 → 1 |
| 0.60–1.05 s | The G arc sweeps in from its open end | Stroke draw, 450 ms, `power3.out` |
| 1.05–1.30 s | The yellow crossbar slides in from the right and stops | 250 ms, `power4.out`. No bounce, no glow |
| 1.30–1.50 s | The mark settles | All strokes ease 2 px back to rest |
| Hover on the header mark | Strokes separate 3 px in depth order and return | 180 ms out, 240 ms back |
| Reduced motion | The complete mark fades in over 200 ms. No hover motion |

On the homepage this sequence is the hero object's entrance; the header mark does not animate separately there.

**Rationale.** The mark is a system, not a drawing. Six parts make the logo, the hero, the section glyphs, the footer and the 404 state, so the identity appears everywhere without repetition. It is bold enough to read at 16 px, it works in one colour, and it needs no effect to look finished.

**Visual references (for intent, not for copying).** The Channel 4 idents, where separate blocks align into a numeral from one viewpoint. Mid-century Swiss marks built from a few repeated strokes. The highlighter an engineer runs over the lines of a drawing that have been checked. Safety yellow on neutral machinery, where one colour has one meaning. Used on a single stroke, never as a yellow-and-black stripe, so it does not read as a hazard sign.

**Do not.** Add gradients, outlines, shadows or glows. Rotate or skew the mark. Recolour any stroke other than the crossbar. Place the mark on a photograph without the obsidian tile. Animate it in a loop.

**Accent options (D-03).** My first proposal was a red, "Redline" `#F0412F`. I dropped it after measuring it against your clients' brands: it is 0.03 OKLab units from Zone's orange `#EE4B0B`, on the same near-black ground, which is at the edge of what the eye can tell apart. Your suggested electric indigo `#5B5BF6` is 0.06 from FMECC's blue. Marker yellow's nearest neighbour is 0.16 away. All three can be switched across every wireframe from the board, and are compared on the brand board with the measurements. Reasons: [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md), section 3.

---

## Concept B. Signal

**Logo concept.** A single-weight line. The W is a zigzag that reads as a waveform with two troughs. The G is an arc whose crossbar ends in a live terminal: an indigo dot with a cyan core. This is your suggested palette and typefaces, executed as well as I can make them.

| Element | Specification |
|---|---|
| Monogram | `concept-b-signal.svg`. Stroke 7 on a 232 × 120 grid, round caps and joins |
| Wordmark | "waqas gul" in Space Grotesk 500, lower case, tracking −1% |
| Favicon | The zigzag W alone with the terminal dot at its end, on obsidian |
| Colour | Obsidian `#0A0B0D`, graphite `#111317`, platinum `#E9EAED`, electric indigo `#5B5BF6` (4.0:1 on obsidian, so large text and graphics only), indigo tint `#9A9AFF` for text (7.9:1), cyan `#6FD3E6` for highlights |
| Typography | Space Grotesk for display, Geist for text, JetBrains Mono |
| Dark and light | Platinum line on obsidian; ink line on paper with indigo `#4141D9` (6.3:1) |

**Logo animation storyboard** (1.2 s)

| Time | Motion |
|---|---|
| 0.00–0.70 s | The line draws from left to right through the W, at constant speed |
| 0.70–1.00 s | The G arc draws and the crossbar runs inward |
| 1.00–1.20 s | The terminal dot appears and pulses once |
| Reduced motion | The complete mark fades in |

**Rationale.** It suits the EEG and Bluetooth work and it feels technical.

**Why it is not recommended.** A thin line weakens below 24 px. Waveform marks are a crowded field in identity design, from broadcast logos to music brands, and a stock "oscilloscope hero" component already exists. MindTune's own site opens with an EEG trace, so your portfolio would echo your employer's. And indigo on a dark ground is the signal most often named as template-made.

---

## Concept C. Plate

**Logo concept.** The title block from an engineering drawing: a ruled frame holding the initials in an italic serif, the name, the role and a revision line. Light-first.

| Element | Specification |
|---|---|
| Monogram | `concept-c-plate.svg`. "WG" in Instrument Serif italic inside a 2-unit frame with hairline cells |
| Wordmark | "Waqas Gul" in Instrument Serif regular |
| Favicon | The italic "WG" in a ruled square |
| Colour | Paper `#F2F3F4`, ink `#0E1013`, cobalt `#1D3FBF` (7.5:1 on paper) for the revision line and links |
| Typography | Instrument Serif for display, Archivo for text, JetBrains Mono for annotations |
| Dark and light | Ink on paper is primary; the dark version inverts to platinum rules on obsidian |

**Logo animation storyboard** (1.4 s)

| Time | Motion |
|---|---|
| 0.00–0.60 s | The frame and cell rules draw, outer frame first |
| 0.50–1.00 s | The initials and name fade up, cell by cell |
| 1.00–1.40 s | The revision line types on |
| Reduced motion | The complete block fades in |

**Rationale.** Timeless, calm, and the best of the three for long reading.

**Why it is not recommended.** Hairlines and a serif italic fail at favicon size. Title-block marks say "architect" more readily than "software". Serif on paper is the well-worn reaction to dark technical sites and is becoming a default of its own. It also gives the 3D hero you asked for nothing to build on.

---

## Comparison

| Criterion | A. Six Strokes | B. Signal | C. Plate |
|---|---|---|---|
| Recognisable at 16 px | Yes | Weak | No |
| Works in one colour | Yes | Yes | Yes |
| Distinct from your clients' and employer's brands | Yes, with marker yellow (measured) | No (MindTune's EEG trace; indigo beside FMECC's blue) | Partly (cobalt is 0.10 from FMECC's blue) |
| Free of template signals | Yes | No (indigo on dark) | Partly |
| Drives the hero, navigation and 404 | Yes | Hero only | No |
| Timeless | High | Medium | High |

**Decision needed:** D-02 (concept) and D-03 (accent).
