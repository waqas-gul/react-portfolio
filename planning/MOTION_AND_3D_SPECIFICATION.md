# Motion and 3D Specification

Storyboard frames for the hero: [wireframes/hero-storyboard.html](wireframes/hero-storyboard.html). Motion IDs (M-01 to M-14) are the ones cited in the wireframe notes.

---

## 1. Principles

1. **Content never waits for motion.** Every page is readable at first paint. No preloader, no hidden headline.
2. **One owner per element.** A DOM node is animated by exactly one system.
3. **Motion explains assembly.** Things come together, line up or separate into parts. Nothing spins, floats or pulses for decoration.
4. **Transform and opacity only**, except two deliberate cases: the headline's width axis (M-01) and clip reveals on desktop (M-06).
5. **Short distances.** Reveals move 24 px at most. Durations come from the design-system tokens.
6. **The visitor is in charge.** The system setting for reduced motion is honoured everywhere, and a "Pause motion" control in the footer does the same thing for anyone who wants it.

### Who animates what

| System | Owns | Never touches |
|---|---|---|
| CSS transitions, sticky positioning, scroll snap | Hover and focus states, simple reveals (through one shared IntersectionObserver), section overlaps, mobile carousels | Anything sequenced |
| GSAP with ScrollTrigger, SplitText and `@gsap/react` | Sequenced and scroll-scrubbed timelines: page entrance, logo, line reveals, the layer walk-through, device sequences, the timeline rule. It also drives the progress numbers the 3D scene reads | Component state (menus, filters, buttons) |
| Motion for React | Interface state: menu sheet, filter reflow, press feedback, magnetic buttons, form feedback | Scroll-linked effects, SVG logo, 3D |
| React Three Fiber | Rendering the WebGL hero. It reads progress values; it does not run its own tweens | The DOM |
| View Transitions (React `<ViewTransition>`) | Page-to-page transitions | Anything inside a page |

The 3D scene has one clock. GSAP writes scroll and entrance progress into a plain object; the scene reads it each frame. That keeps GSAP off Three.js objects and keeps R3F free of a second animation library.

---

## 2. The hero object

### 2.1 What it is

**Six thin plates in a row, front to back. Each carries one stroke of the WG monogram.** From the front they line up and the monogram reads. From any other angle they are visibly six separate layers. On scroll they move apart, and each plate shows what its layer is.

| Plate | Stroke | Layer | Engraved on the plate (visible when separated) |
|---|---|---|---|
| 01 | W, first bar | Interface | A page grid |
| 02 | W, second bar | Apps | A phone outline and a desktop window |
| 03 | W, third bar | Services | Request paths between nodes |
| 04 | W, fourth bar | Data | A table with keys |
| 05 | G crossbar (yellow) | Delivery | A pipeline: build, sign, release |
| 06 | G arc | Devices | Radio arcs and two earbud outlines |

The engravings are generic schematic line drawings made for this site. They are not copies of any real system.

**Why this object and not another.** It is the logo, so it is ownable. It states the positioning (many layers, one product) without a caption. It has a reason to respond to the pointer (moving off-axis is how you see the layers) and a reason to respond to scroll (separating is how you read them). It needs no downloaded model: the geometry is generated from the same six shapes as the SVG logo, under 2,000 triangles in total.

### 2.2 Three rendering tiers

| Tier | What renders | Who gets it | Cost |
|---|---|---|---|
| 0. Static | An inline SVG of the stack, slightly off-axis | No JavaScript, reduced motion, "Pause motion" on, data saver on | Under 2 kB, in the HTML |
| 1. CSS 3D | Six HTML plates with SVG strokes, moved with CSS 3D transforms | Everyone else by default, including all phones and tablets | A few kB of script. No WebGL |
| 2. WebGL | The same scene in Three.js through React Three Fiber, with lit, extruded strokes and engraved plates | Desktop only, and only when every check in 2.6 passes | About 255 kB compressed, loaded after the page is interactive |

Tier 1 and Tier 2 use the same camera mathematics, so the swap between them is a 200 ms cross-fade at an identical pose. If the WebGL chunk fails to load or runs slowly, the visitor stays on Tier 1 and loses nothing essential.

### 2.3 Materials and lighting (Tier 2)

| Part | Material |
|---|---|
| Platinum strokes | Extruded 3 units, 0.4-unit bevel. Standard material, satin: roughness 0.45, metalness 0.2, colour `#E9EAED` and `#AEB3BD` alternating as in the logo |
| Yellow stroke | Matte enamel: roughness 0.6, metalness 0, colour `#F5E133`. Checked under the key light so it does not wash out toward white |
| Plates | Graphite sheet at 6 to 10% opacity with a platinum edge line at 35% |
| Engravings | One small alpha texture per plate, 20% opacity, fading in as the plates separate |

| Light | Role |
|---|---|
| Key | Directional, upper left, neutral white. Gives the strokes a soft top highlight |
| Rim | Directional, behind and right, slightly cool. Catches plate edges so the layers separate visually |
| Fill | Low hemisphere light so nothing goes fully black |

No environment map, no shadows, no fog, no post-processing. Three.js is pinned to r187 because r188 changes how ambient and hemisphere light behave; the look is re-checked before any upgrade.

### 2.4 Camera

Perspective, 20° field of view, looking straight at the centre of the mark. Each plate is scaled slightly by its depth so the strokes line up exactly from this position at any screen shape. The canvas occupies only the hero's right-hand columns, so the mark is always centred in its own view.

### 2.5 Timeline

| Phase | Time or trigger | Plates | Camera |
|---|---|---|---|
| A. First paint | 0 s | Tier 0 drawing, or empty plates if scripts are running | — |
| B. Entrance | about 0.3 to 1.6 s | Start spread in depth, slightly rotated, transparent. Glide into line one at a time, 90 ms apart, 1.2 s each, `expo.out`. The yellow bar arrives last | On axis |
| C. Hold | 0.5 s | Aligned. The monogram reads cleanly | On axis |
| D. Rest | then | Still | Eases to 8° left, 5° up, so the layers are visible |
| E. Pointer (desktop) | Pointer over the hero | Still | Orbits toward the pointer, at most 6° horizontally and 4° vertically, damped |
| F. Idle drift | No input | — | A slow 1.5° breath for five seconds, then stops and rendering pauses |
| G. Scroll | Hero scrolling out, progress 0 to 1 | Gap between plates grows from 26 to 120 units. Engravings fade in after 0.3. Layer labels appear after 0.5 (desktop) | Swings from 8° to 42° left and from 5° to 14° up |
| H. Off-screen | Hero less than 1% visible, or tab hidden | — | Rendering stops completely |

The hero is not pinned. The page scrolls normally and the object changes as it leaves.

**Where the object returns.** In the "Six layers" band the separated stack sits in a sticky column on desktop (Tier 1, CSS 3D) and each row brings its plate forward (M-05). In the footer the flat mark reassembles (M-13). On the 404 page the strokes are scattered (M-13).

### 2.6 Checks before loading WebGL

All must pass: viewport at least 1100 px wide; a fine pointer; reduced motion not requested; "Pause motion" not set; data saver not on (where the browser reports it); at least 4 processor threads and 4 GB of memory (where reported); a WebGL 2 context can be created without a performance caveat.

After it starts, frame rate is measured. If it averages under 45 frames per second for two seconds, pixel ratio steps down from 1.75 to 1.25 to 1. If it is still slow, the scene is removed and Tier 1 returns.

### 2.7 Responsive behaviour

| | Desktop | Tablet | Mobile | Reduced motion |
|---|---|---|---|---|
| Tier | 2 if capable, else 1 | 1 | 1 | 0 |
| Position | Right 5 columns | Below the text, up to 560 px | Below the buttons, full width | Same as layout |
| Entrance | 1.3 s | 1.3 s | 0.9 s | None |
| Pointer | Orbit | None | None | None |
| Scroll | Separate and swing | Separate | Tilt up to 8° only | None |

---

## 3. The fourteen animations

### M-01 Initial page entrance

| | |
|---|---|
| Trigger | First page load in a session. Later navigations use M-09 |
| Element | Header, hero supporting text, buttons, facts row, hero object. **Not** the headline, which is visible from first paint |
| Library | GSAP, one timeline |
| Duration and easing | 1.6 s in total. Supporting elements fade and rise 16 px, 600 ms, 80 ms apart, `expo.out`. The headline's width axis settles from 122% to 116% over 700 ms |
| Desktop | As above |
| Mobile | No width animation. Fade and rise only, 1.0 s in total |
| Reduced motion | Everything is in place at first paint |
| Performance | The headline is the largest element and is never hidden, so LCP is not delayed. The width change re-lays one heading for 700 ms; line breaks are fixed so it cannot re-wrap. If scripts fail, a CSS fallback shows everything after 2.5 s |

### M-02 Hero 3D scene

| | |
|---|---|
| Trigger | Entrance after first paint; then pointer and scroll |
| Element | The six-plate stack (section 2) |
| Library | Tier 1: GSAP on CSS 3D transforms. Tier 2: React Three Fiber, reading progress written by GSAP |
| Duration and easing | Entrance 1.3 s, `expo.out`. Pointer orbit damped at 0.08 per frame. Scroll is scrubbed with 0.4 s smoothing |
| Desktop | Tier 2 when capable; orbit and separation |
| Mobile | Tier 1; scroll tilt only |
| Reduced motion | Tier 0 static drawing |
| Performance | WebGL chunk about 255 kB compressed, loaded on idle, never on phones. Renders on demand, pauses off-screen and after five idle seconds. Pixel ratio capped at 1.75 |

### M-03 Text reveals

| | |
|---|---|
| Trigger | A section heading entering the viewport, once |
| Element | Second-level headings and chapter titles, by line |
| Library | GSAP SplitText (lines only) with ScrollTrigger |
| Duration and easing | Each line rises from behind a mask, 700 ms, 90 ms apart, `expo.out` |
| Desktop | As above |
| Mobile | Same, 500 ms |
| Reduced motion | No reveal |
| Performance | Lines, never letters, so few extra nodes. The original text stays as the accessible name and split pieces are hidden from assistive technology. Splitting re-runs after fonts load and on resize. Body text is never split |

### M-04 Section transitions

| | |
|---|---|
| Trigger | Scrolling from a dark band into a paper band or back |
| Element | The band boundary |
| Library | CSS `position: sticky`. No script |
| Duration and easing | Scroll-linked by nature |
| Desktop | The outgoing band holds for the last 30% of a screen while the next slides over it as a flat sheet with a hairline edge |
| Mobile | Plain scroll, no overlap |
| Reduced motion | Plain scroll |
| Performance | Free. No scroll listeners |

### M-05 Scroll-triggered animations

| | |
|---|---|
| Trigger | Elements entering the viewport; and scroll position in the "Six layers" band |
| Element | (a) General content blocks. (b) The separated stack beside the six rows |
| Library | (a) CSS transitions switched by one shared IntersectionObserver. (b) GSAP ScrollTrigger on CSS 3D transforms |
| Duration and easing | (a) Fade and 24 px rise, 600 ms, `ease-out`, once. (b) Scrubbed: the active row's plate moves 40 units forward and brightens |
| Desktop | Both |
| Mobile | (a) only. Each row shows a static glyph |
| Reduced motion | Neither |
| Performance | (a) needs no animation library, so it works before GSAP has loaded. At most six elements animate at once |

### M-06 Project image reveals

| | |
|---|---|
| Trigger | A media frame 25% visible, once |
| Element | The frame and the image inside it |
| Library | CSS via the shared observer; GSAP scrub for the optional inner drift |
| Duration and easing | Frame clip opens from an 8% inset to none while the image scales from 1.06 to 1, 900 ms, `expo.out`. On desktop the image drifts 4% against scroll |
| Desktop | Clip, scale and drift |
| Mobile | Fade and scale only (no clip, no drift) |
| Reduced motion | Image is simply present |
| Performance | Aspect ratio is reserved, so nothing shifts. Images below the first screen load lazily. Recordings load only when near the viewport. They play muted on desktop; on phones, with data saver on or with reduced motion they show a poster and wait for a tap |

### M-07 Project device mockups

| | |
|---|---|
| Trigger | The FixMate trio and other multi-device groups entering the viewport |
| Element | Device frames and the captured screens inside them |
| Library | GSAP timeline with ScrollTrigger |
| Duration and easing | Frames turn in from 6° to flat, 800 ms, `expo.out`, 100 ms apart. Then three steps scrubbed with scroll (request, accept, on the way), each a 300 ms cross-fade of real captures in all three frames at once |
| Desktop | Scrubbed sequence without pinning |
| Mobile | No sequence. A swipeable strip with scroll snap (M-14) |
| Reduced motion | The three states shown as three captioned stills |
| Performance | Only the current and next captures are decoded. Frames are CSS, not images |

### M-08 Project row interactions

("Project card interactions" in the brief. The design uses chapters and index rows instead of cards.)

| | |
|---|---|
| Trigger | Hover, focus, press; changing a filter |
| Element | Chapter titles, media frames, archive rows |
| Library | CSS for hover and focus. Motion for filter reflow and press |
| Duration and easing | Hover: title underline draws in 200 ms, image scales to 1.02 in 320 ms, arrow moves 6 px. Press: scale 0.99, 120 ms. Filter: rows move to their new places in 320 ms `ease-in-out`; leaving rows fade in 120 ms |
| Desktop | All |
| Mobile | No hover. Press feedback and filter reflow only |
| Reduced motion | Instant filter change, no scale |
| Performance | No cursor-following previews. Reflow animates transforms on at most 19 rows. If native view transitions handle the reflow well in the prototype, Motion's layout feature is dropped (saves about 17 kB) |

### M-09 Page-to-page transitions

| | |
|---|---|
| Trigger | Any internal navigation |
| Element | The main region; the project title as a shared element between an index row and its case study; the navigation underline |
| Library | The browser's View Transitions API through React's `<ViewTransition>` |
| Duration and easing | Old page fades in 200 ms; new page fades and rises 12 px in 320 ms. The shared title morphs in 450 ms `ease-in-out` |
| Desktop | All |
| Mobile | Cross-fade only |
| Reduced motion | Instant navigation |
| Performance | No library. Browsers without the feature navigate instantly, which is acceptable. After every navigation focus moves to the new page's main heading and the title is announced |

### M-10 Navigation interactions

| | |
|---|---|
| Trigger | Hover, focus, opening the mobile menu |
| Element | Header links, the yellow current-page underline, the mobile menu sheet |
| Library | CSS for links. Motion for the sheet |
| Duration and easing | Underline grows from the left in 200 ms. The yellow underline glides to the new item as part of M-09. Sheet opens top-down in 320 ms `ease-out`; links follow 40 ms apart |
| Desktop | Link states only |
| Mobile | Sheet |
| Reduced motion | Sheet appears and disappears without movement |
| Performance | Header stays put: it does not hide on scroll. While the sheet is open the page behind is inert and does not scroll; Escape closes it and focus returns to the Menu button |

### M-11 Experience timeline

| | |
|---|---|
| Trigger | Scrolling the experience list |
| Element | A vertical hairline, a square marker per role, the role rows |
| Library | GSAP ScrollTrigger |
| Duration and easing | The line grows with scroll (scrubbed). As it reaches a role, the marker fills and the row fades in over 600 ms, date first |
| Desktop | Scrubbed line |
| Mobile | Rows reveal as in M-05(a); the line is static |
| Reduced motion | Static |
| Performance | One scaled element |

### M-12 Magnetic buttons

| | |
|---|---|
| Trigger | Pointer within 48 px of a primary button |
| Element | Primary buttons only: "Explore my work", "Start a conversation", "Send message" |
| Library | Motion (spring) |
| Duration and easing | Button follows the pointer by at most 6 px, label by 3 px. Spring: stiffness 300, damping 20 |
| Desktop | Fine pointers only |
| Mobile | None |
| Reduced motion | None. Keyboard focus never moves a button |
| Performance | Listener on the button's own wrapper, not the window. Transform only |

### M-13 Logo animation

| | |
|---|---|
| Trigger | First load (once per session); hover on the header mark; footer entering; the 404 page |
| Element | The six SVG strokes |
| Library | GSAP timeline |
| Duration and easing | First load: 1.5 s sequence from the brand storyboard. Hover: strokes part 3 px and return, 180 and 240 ms. Footer: strokes travel 12 px into place, 900 ms. 404: scattered strokes snap together when the Home button is hovered or focused, 600 ms, and drift apart again |
| Desktop | All |
| Mobile | First load and footer only |
| Reduced motion | The complete mark fades in over 200 ms; the 404 mark is shown scattered and still |
| Performance | Six polygons. On the homepage the hero entrance is the logo animation, so the header mark stays still there |

### M-14 Mobile touch interactions

| | |
|---|---|
| Trigger | Touch |
| Element | Media strips, buttons, rows, the hero object |
| Library | CSS scroll snap for strips; CSS active state or Motion for press |
| Duration and easing | Press: scale 0.98, 120 ms. Strips: native momentum with snap points |
| Desktop | Not applicable |
| Mobile | Screenshot and device strips swipe horizontally and also have previous and next buttons. The hero object responds to scroll position only |
| Reduced motion | Strips still swipe (user-driven). No press scale |
| Performance | No custom drag physics, no gesture library, no device-orientation permission prompt. Every swipe has a button alternative. Touch targets are at least 44 px |

---

## 4. Reduced motion and user control

| Layer | Behaviour |
|---|---|
| System setting | Read in CSS and in script, and re-read if it changes while the page is open |
| "Pause motion" in the footer | Stores the choice and applies the same rules as the system setting, for visitors who have not set it system-wide |
| Automatic motion | Nothing moves on its own for more than five seconds. The hero's idle drift stops after five seconds; recordings show a pause control |
| Flashing | None anywhere |

## 5. Clean-up

Every GSAP animation is created inside `useGSAP`, which reverts its tweens, ScrollTriggers and text splits when the component unmounts. Animations created in event handlers are wrapped so they are reverted too. The WebGL scene disposes its geometries, materials and textures on unmount and releases the context. Observers are disconnected. This is covered by a test that mounts and unmounts each animated component and checks nothing is left running.
