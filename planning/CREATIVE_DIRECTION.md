# Creative Direction

**Recommendation: "Assembly".** Engineering in Motion is read literally: the motion on this site is parts coming together into a working whole. One object carries the idea, the type is large and plain, and colour is nearly absent so that the work supplies it.

See it: [wireframes/index.html](wireframes/index.html) (pages), [wireframes/hero-storyboard.html](wireframes/hero-storyboard.html) (hero), [wireframes/moodboard.html](wireframes/moodboard.html) (references and the three directions side by side).

---

## 1. What the research says

**Method.** Fourteen sites were studied in depth and seventeen more briefly, found through Awwwards, SiteInspire, the GSAP Showcase and Codrops case studies. Their HTML, CSS and scripts were read, their makers' write-ups were read, and the first screen of each of the fourteen was captured in headless Chrome. Godly now redirects to another service and contributed nothing. Limits: no real-device testing, and four WebGL-heavy sites showed only a loading or "enter" screen after seven seconds in software rendering, which is a worst case but a real one.

| Reference | What works | What makes it memorable | Problems | What transfers here |
|---|---|---|---|---|
| Bruno Simon, bruno-simon.com | One palette texture, strong art direction | The portfolio is a game you drive | No headings or landmarks in the HTML, 3.7 MB script before assets, no reduced-motion handling found | A visible quality control; a "behind the scenes" panel; the site as proof of skill |
| Brice Deguigne, bricelab.dev | Baked lighting, strict ink ramp, one accent | A blueprint wireframe that resolves into a lit room | Empty HTML shell, about 5 MB before the room opens | Quality tiers that step down on slow frames; "blueprint first, light second" as an engineering metaphor |
| Carter Ogunsola, carterogunsola.com | Plain rows for work; server-rendered HTML | The site reports its own frame rate and LCP | Project rows leave the site; many side widgets compete with the work | The best fallback discipline seen: effects are skipped cleanly, reduced motion honoured in 51 places; case studies written as notes with numbers and trade-offs |
| Houmahani Kane, houmahani.com | One object, a lot of space | Every project is the same sphere in a new shape | Orientation prompt, percentage preloader | All text is real HTML over the canvas; a full no-script mirror; rebuilding an interaction instead of showing confidential screens |
| Daiki Fujita, daikifujita.com | Calm grid, one refractive shard | Two modes: read it or play it | 2.5 MB script, per-character headline splitting | "One object beats many floating cards", in the author's own words |
| Igloo Inc, igloo.inc | Every project object is unique | Interface text drawn in WebGL | Empty body, text not selectable, accessibility sub-score 6.6 | Distinct treatment per project, not a repeated card |
| iyO, iyo.ai | Materials matched to the real device | A scroll-driven exploded view of an earpiece | Accessibility sub-score 6.0, text sized in viewport units, rotate-device prompt | Three acts (feel, understand, act); cutting particle counts and pixel ratio on phones |
| Rauno Freiberg, rauno.me | A name, a sentence, a grid of dated work | Volume of small dated artefacts | Zoom disabled; works because he is already known | Label every item as production, prototype or write-up |
| Maxime Heckel, maximeheckel.com | One accent, small precise type | Every experiment has two doors: view it, or read how it works | Stale "last updated" text | Video posters for heavy scenes, live version one click away |
| Bartosz Ciechanowski, ciechanow.ski | Prose with inline interactive figures | A mechanism assembled one part per section | Article format, weak landmarks | The best model found for explaining a layered system: sequential assembly, shared vocabulary between text and figure, sliders the reader controls |
| Apple AirPods Pro | One sentence, one image, one footnote per chapter | Claims carry numbered footnotes with test conditions | Very heavy page | Highlights first, depth after; every claim has a source |
| Teenage Engineering | Plain spec text with real units | Deadpan voice | No headings on the home page, zoom limited | Spec blocks; showing one product as part of a system |
| Linear, linear.app | Three-variable colour system, numbered pipeline as page structure | The product itself is the hero | The look is now a widely copied trend | Derive all colour from base, accent and contrast; number the pipeline |
| Anime.js, animejs.com | Code beside the motion it produces | An install line in the hero | No reduced-motion handling on an animation library's site | How to present the Python SDK: shape, install, capability, proof |

### Two cliché families to avoid

**Template and AI-generated portfolios.** Indigo or violet glow on a dark hero, bento grids, glass cards, star or particle backgrounds, a floating laptop, a globe, a typewriter headline, skill bars and logo walls, spotlight and aurora effects, monospace labels stamped above every heading, pulsing "live" dots with nothing live behind them. Several of these come straight from templates with thousands of forks, and your current site uses six of them.

**Award-circuit portfolios.** A live local-time clock, a percentage preloader, numbered labels such as "Work (05)", an "enter" gate, pinch-zoom disabled, a prompt to rotate the phone. Near-black with off-white is the default palette of this circuit in 2026, so it cannot be the differentiator on its own.

### What the best references share

- One object with real text around it, or no object at all.
- Work as lists and chapters. Depth comes from writing, figures and evidence.
- Three to five plain navigation links, even on the most experimental sites.
- One canvas that persists while values change, and no full reloads.
- Two neutrals and at most one accent.
- Accessibility is where the showpieces are weakest (Awwwards accessibility sub-scores of 6.0 to 6.6 against animation scores above 8). **An engineer's portfolio that scores well on both is the open position.**

---

## 2. Three directions

All three interpret "Engineering in Motion". They differ in what moves and why.

| | A. Assembly (recommended) | B. Signal | C. Draft |
|---|---|---|---|
| Idea | Motion is parts joining into a product | Motion is data flowing through a system | Motion is a drawing being revised |
| Ground | Obsidian, with light "paper" bands for reading | Obsidian throughout | Light drafting paper |
| Colour | Platinum only, plus one yellow mark | Electric indigo with cyan highlights | Ink with one cobalt blue |
| Type | Archivo, using its width axis; JetBrains Mono for values | Space Grotesk and Geist; JetBrains Mono | Instrument Serif display, grotesque text, mono annotations |
| Hero | Six plates that align into the WG monogram and separate into six product layers | A live waveform line that writes the initials | A title block and a drawing that inks itself in |
| 3D | One sculptural object, three rendering tiers | Shader-driven line field | None |
| Strength | Says "whole product" without words; the logo, hero, navigation glyphs and 404 are one system | Closest to your suggested palette; suits the EEG work | Fastest, most accessible, strongest for long reading |
| Weakness | Needs care so the stack does not look like a stock "layers" component | Indigo on dark is the most-named template signal; waveforms are saturated as brand devices; MindTune's own site already opens with an EEG trace | Under-delivers on the 3D and motion you asked for; cream-and-serif is its own cliché |
| Risk to schedule | Medium | High (custom shaders) | Low |

**Why Assembly.** It is the only direction where the central image is also the argument. A full-stack engineer's claim is that the layers fit together, and here they visibly do. It gives you the distinctive 3D object you asked for, but the object has a job on every page: it is the logo, the hero, the section index and the error state. It also survives without WebGL, because the same six shapes work as flat SVG.

**What makes the stack original, not a stock component.** Exploded layer stacks are common, down to a paid template component. Three things separate this one: the layers are the strokes of your own monogram, so no one else can use it; it aligns from one viewpoint, which is rare on the web (the well-known precedent is the Channel 4 broadcast idents); and each plate is engraved with a different real artefact from your work and links to the projects that prove it.

---

## 3. Where I am challenging the brief

| Your suggestion | Problem | Stronger alternative |
|---|---|---|
| Electric indigo accent, cyan highlights | Indigo and violet on a dark ground are the most frequently cited marks of template and AI-generated sites, and your current site is sky-to-violet. None of the award-listed references uses indigo as its accent. It would also sit near FMECC's blue | **No accent colour in the interface at all.** Platinum does the work. One colour, "Marker" yellow, is used as an engineer's highlighter: it marks the stroke that completes the monogram and it marks your part in every case study. I first proposed red; it failed the collision check below. All three are switchable on the wireframe board (D-03) |
| Space Grotesk, Geist | Space Grotesk is trend-worn. Geist is the default face of one framework ecosystem. Both are named in lists of sameness | **Archivo**, a variable grotesque with a width axis from condensed to extended. Width becomes a design tool: wide on desktop headlines, narrower on phones, and it can move. JetBrains Mono stays, for values only (D-04) |
| A 3D hero as the centrepiece | Sites that depend on WebGL show nothing on weak devices | Three tiers of the same object: SVG, CSS 3D, WebGL. Most visitors get the CSS version, which costs almost nothing |
| Seven separate flagships, three of them Zone | Three of seven depend on one employer's permission | Present Zone as one engagement with three case studies, and keep two reserve flagships ready (inventory, section 2) |
| Lenis smooth scrolling | It moves scrolling onto the main thread, where a busy WebGL frame can stall it | Native scrolling with scrubbed timelines. Revisit only if the prototype feels wrong (D-20) |
| Post-processing | Adds 47 kB and a full-screen pass for bloom the design does not need | None. Lighting and material carry the look |
| "Project card interactions" | Cards in a grid are the convention you want to escape | Editorial chapters and a table-like archive. The interaction spec applies to rows |
| Counters such as "20+ projects" | Unverifiable, and every template has them | Three checkable facts under the hero: current role, location, where your software has shipped |

**Collision check.** Your portfolio will be seen beside your clients' sites in every case study, so I sampled the main brand colour from each live site in your CV and measured the distance to each accent option in OKLab units (about 0.02 is the smallest visible difference; under 0.10 reads as the same family). Red was 0.03 from Zone's orange; indigo was 0.06 from FMECC's blue; marker yellow's nearest is 0.16 (Movers & Packers' amber), with Zone 0.34 away. Five of the seven client and employer sites also open on a dark ground, so dark alone is not a differentiator. Details and the side-by-side capture: [wireframes/moodboard.html](wireframes/moodboard.html), section 3.

Two things from your direction I am keeping as given: obsidian and graphite grounds with platinum type, and generous whitespace with strong typography. They are right for this content; the differentiation comes from the object, the typeface and the evidence.

---

## 4. Rules that keep it original

1. **One object.** No second 3D scene, no background particles, no decorative canvases.
2. **The one colour means one thing.** Marker yellow marks what you made. It is never a button colour, an error, a gradient or a glow.
3. **Every claim has a source.** A status, a count or a role appears only if the inventory can back it. Team work is labelled as team work.
4. **Mono is for values.** Dates, versions, counts, IDs and code. No monospace labels above headings.
5. **Text is text.** Headings and body are in the HTML and readable before any script runs.
6. **No gates.** No preloader, no "enter" screen, no orientation prompt, no sound.
7. **Rows before cards.** Work is presented as chapters and an index.
8. **Nothing is borrowed.** No reference's object, palette pairing or layout is reproduced. The list of things not to copy is on the moodboard.

---

## 5. Positioning and voice

**Position:** Full-stack software engineer and product builder.

**Headline options (D-06).**

| | Headline | Note |
|---|---|---|
| A (recommended) | **I build the whole product.** | A claim the hero object demonstrates |
| B | From Bluetooth packet to app store. | Specific to your rarest skill; narrower |
| C | Full-stack engineer. Product builder. | Safest; forgettable |

**Supporting line:** "Mobile, web and desktop apps, the services and cloud behind them, and the Bluetooth hardware they talk to. Planned, built and shipped."

**Voice.** First person. Short sentences. Verbs such as built, shipped, fixed. State the role exactly ("primary author", "one of four on the mobile app"). Numbers only where they can be checked. No "passionate", no "cutting-edge", no "senior", no "Engr." prefix. The eight capabilities in your brief (web, mobile, desktop, backend, AI, Bluetooth and EEG, SDK, AWS and DevOps) are all covered by the six layers on the homepage and the expertise page, each tied to named projects.
