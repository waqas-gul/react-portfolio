# Technical Architecture

A static-first React site: every page is pre-rendered to HTML at build time, then behaves as a single-page app once loaded. No server, no database, no authentication, no state library.

All versions below were read from the npm registry on 2026-12-11. Nothing has been installed. Compressed sizes are measurements from bundle analysers for the imports this site would use; a real build will differ a little.

You have already shipped this architecture once: the MindTune website uses React Router's pre-rendering with Vite 8, Tailwind 4 and Playwright with axe.

---

## 1. The stack

### 1.1 Foundation (required by the brief)

| Package | Version | Licence | Notes |
|---|---|---|---|
| react, react-dom | 19.3.1 | MIT | Pinned below 19.4 (see 1.4). 19.3 provides `<ViewTransition>` |
| typescript | 6.0.3 | Apache-2.0 | Not 7.x yet (see 1.4) |
| vite | 8.4.2 | MIT | Rolldown bundler. Needs Node 20.19 or 22.12 and later |
| tailwindcss, @tailwindcss/vite | 4.3.5 | MIT | Tokens through `@theme`; default palette removed |

### 1.2 Evaluated and included

| Package | Version | Licence | Compressed size | Why it is needed |
|---|---|---|---|---|
| react-router, @react-router/dev | 8.5.4 | MIT | about 34 kB | Routing and static pre-rendering in one first-party tool (`ssr: false` with `prerender`). Needs Node 22.22 or later |
| three | 0.187.0 | MIT | about 190 kB through R3F | WebGL hero, desktop only, lazy |
| @react-three/fiber | 9.8.2 | MIT | about 60 kB | React renderer for the hero scene |
| @react-three/drei | 10.7.9 | MIT | under 1 kB used | Only `PerformanceMonitor`, imported by file path. Its large helpers (Environment 20 kB, Text 45 kB, useGLTF 24 kB) are not used |
| gsap (core, ScrollTrigger, SplitText) | 3.15.1 | GSAP standard licence | about 49 kB | Sequenced and scroll-scrubbed timelines. Loaded after first paint |
| @gsap/react | 2.1.2 | GSAP standard licence | under 1 kB | `useGSAP`, which handles clean-up |
| motion | 15.0.2 | MIT | about 7 kB first, about 31 kB loaded on idle | Menu sheet, press feedback, magnetic buttons, filter reflow. Used through `LazyMotion` with the small `m` component |
| lucide-react | 1.90.0 | ISC | about 3 kB for ten icons | Interface icons, imported one by one |
| @fontsource-variable/archivo, jetbrains-mono | 5.3.1 | OFL-1.1 | 90 kB and 40 kB font files | Self-hosted fonts |
| vite-imagetools (with sharp 0.35.6) | 12.0.2 | MIT, Apache-2.0 | Build time only | AVIF and WebP at several widths from each source capture |
| @playwright/test | 1.66.0 | Apache-2.0 | Development only | End-to-end tests at three viewport sizes |
| @axe-core/playwright | 4.14.1 | MPL-2.0 | Development only | Automated accessibility checks on every route |
| vitest | 5.1.2 | MIT | Development only | Unit tests |
| eslint, typescript-eslint, eslint-plugin-react-hooks | 10.16.0, 8.75.0, 7.1.1 | MIT | Development only | Linting |
| prettier, prettier-plugin-tailwindcss | 3.10.2, 0.8.1 | MIT | Development only | Formatting. Pin exact versions |

**A note on the GSAP licence.** Since version 3.13 every GSAP plugin is free, including for commercial work, under Webflow's "standard no-charge" licence. It is not an open-source licence: it forbids using GSAP in tools that compete with Webflow's visual animation builder, and it does not grant redistribution rights. A portfolio is plainly a permitted use. It would matter only if you later wanted to publish this site's source under an open-source licence that implies all dependencies are open.

### 1.3 Evaluated and excluded

| Candidate | Decision | Reason |
|---|---|---|
| Lenis 1.3.30 (MIT, 6 kB, maintained) | **Not included** | It moves wheel scrolling onto the main thread, where a heavy frame from the WebGL hero would stall scrolling itself. Scrubbed timelines get their smoothing from ScrollTrigger. Revisit only if the prototype feels wrong on a desktop mouse wheel (D-20) |
| @react-three/postprocessing 3.2.2 (47 kB with bloom) | **Not included** | The look relies on lighting and material. Bloom and glow are exactly what the direction avoids. It would also cap Three.js below r188 |
| Next.js | Not proposed | Excluded by the brief, and nothing here needs a server |
| Astro 7 | Rejected | Excellent for content, but its page-per-document model works against animated transitions between routes in a React app |
| Vike 0.5 | Rejected | Works, but is pre-1.0 and adds a second routing model |
| vite-react-ssg 0.9 | Rejected | Tied to React Router 6; its own README now points to React Router's built-in pre-rendering |
| Redux, Zustand, TanStack Query | Not needed | There is no shared client state and no data fetching. Filter state lives in the URL |
| detect-gpu | Not needed | Its benchmark data stopped updating in December 2025 and it guesses on Apple devices. Measuring real frame rate is more reliable |
| GLB models, Draco, KTX2 | Not needed | The hero's geometry is generated from six shapes in code. There is nothing to download or decompress |
| React Compiler | Deferred | Stable, but it adds a Babel step for a site with very little re-rendering |
| React Three Fiber 10 (beta), WebGPU | Not yet | Still beta; WebGPU is not available in every current browser and the scene does not need it |

### 1.4 Compatibility pins

| Pin | Because |
|---|---|
| React at 19.3.x | React Three Fiber 9.8.2 requires `react >=19 <19.4` |
| Three.js at 0.187.x | r188 changes ambient and hemisphere lighting; upgrade only with a visual check |
| TypeScript at 6.0.x | typescript-eslint 8.75 supports TypeScript below 6.1 only. TypeScript 7 is the new native compiler and is not yet supported by the linting tools |
| Node 22.22 or later | Required by React Router 8. This machine's default is 22.20; 22.22.2 is already installed and should be selected with an `.nvmrc` file |
| Accessibility lint rules | `eslint-plugin-jsx-a11y` 6.10.2 declares support up to ESLint 9, not 10. To be tested at setup. If it fails under ESLint 10, the same rules run from oxlint, which you already use on the MindTune site. The axe tests are the real gate either way |
| `@gsap/react` on React 19 | Its peer range allows it and the hook uses only stable React APIs, but there is no official statement. Covered by the prototype |

---

## 2. Rendering model

| Stage | What happens |
|---|---|
| Build | React Router renders every route to `build/client/<path>/index.html`. The list of project routes is generated from the content files, so adding a project adds its page |
| First load | The visitor receives complete HTML and CSS. Text and layout are readable before any script runs |
| Hydration | React attaches. From here navigation is client-side with view transitions |
| Browser-only code | The WebGL scene and GSAP live in `.client` modules, which are excluded from the build-time render, and are loaded with dynamic imports |

Illustration of the configuration (not project code):

```ts
// react-router.config.ts
export default {
  ssr: false,
  async prerender() {
    const slugs = (await import("./app/content/projects")).publishedSlugs;
    return ["/", "/work", "/expertise", "/experience", "/about", "/contact",
            ...slugs.map((s) => `/work/${s}`)];
  },
};
```

**404 pages.** React Router has no documented way to emit a static 404 page. The approach is to serve its generated fallback shell with a 404 status for unknown addresses (on Netlify: `/*  /__spa-fallback.html  404`), with a catch-all route that renders the 404 design. This is derived from the documentation, not yet tested, and is the first thing the prototype verifies.

---

## 3. Project structure

```
app/
  root.tsx                    HTML shell, header, footer, view-transition wrapper
  routes.ts                   Route table
  routes/                     home, work, work.$slug, expertise, experience, about, contact, not-found
  components/
    layout/                   Header, MobileMenu, Footer, SkipLink, Band
    ui/                       Button, TextLink, StatusMark, MyPart, MediaFrame, DeviceFrame,
                              Figure, SpecList, FilterBar, ArchiveTable, Timeline, FormField
    work/                     Chapter, PartsList, CaseStudyRich, CaseStudyCompact
      heroes/                 One hero module per flagship (seven files)
    brand/                    Monogram.tsx and monogram.ts (the six shapes, used by logo and hero)
  hero/
    HeroObject.tsx            Chooses the tier
    StackStatic.tsx           Tier 0, inline SVG
    StackCss.tsx              Tier 1, CSS 3D
    StackWebgl.client.tsx     Tier 2, lazy
    camera.ts                 Pose mathematics shared by tiers 1 and 2
    capability.ts             The checks in the motion spec, section 2.6
  motion/
    gsap.client.ts            Registers plugins once
    reveal.ts                 The shared IntersectionObserver
    preference.ts             Reduced motion and the "Pause motion" control
    timelines/                intro, logo, layers, devices, experience
  content/
    schema.ts                 Types and build-time validation
    projects/                 One typed file per project
    assets.ts                 Asset registry with approval state
    experience.ts, education.ts, skills.ts, site.ts
  lib/
    seo.ts                    Titles, descriptions, structured data
    a11y/                     Focus management, route announcements
  styles/app.css              Tailwind import and @theme tokens
media/                        Source captures, processed at build time
public/                       CV, favicon set, robots.txt, _headers, _redirects, form definition
tests/                        unit/, e2e/, a11y/
react-router.config.ts, vite.config.ts, eslint.config.js, tsconfig.json, .nvmrc
.github/workflows/ci.yml
```

### Content is data

Each project is one typed file. Pages are templates that read it. Adding a project means adding one file and its media.

```ts
// app/content/schema.ts (shape only)
type Project = {
  slug: string;
  title: string;
  oneLiner: string;
  ownership: "independent" | "freelance" | "company-team" | "company-author" | "academic";
  role: string;                       // the "My part" sentence
  period: string;
  status: "live" | "in-use" | "pre-launch" | "in-development" | "not-live";
  platforms: ("mobile" | "web" | "desktop" | "backend" | "hardware")[];
  stack: Record<string, string[]>;
  template: "rich" | "compact";
  hero?: string;                      // which hero module
  roomTone?: { ground: string; frame: string };
  links: { label: string; href: string }[];
  media: AssetRef[];                  // IDs from assets.ts
  sections?: CaseStudySections;       // the fourteen sections
  published: boolean;
};
```

**Approval is enforced by the build.** Every asset in `assets.ts` carries an approval state. A production build fails if a published page references an asset that is not marked approved. Company and client material therefore cannot reach the live site by accident.

---

## 4. Loading and code splitting

| Chunk | Contents | Compressed | When |
|---|---|---|---|
| Entry | React, router runtime, layout, the current route | about 115 kB | Immediately |
| Styles | Tailwind output | about 15 kB | Immediately |
| Fonts | Archivo (preloaded), JetBrains Mono | 90 kB, 40 kB | Archivo with the page; mono when first used |
| Motion features | Motion's animation features | about 31 kB | On idle |
| GSAP | Core, ScrollTrigger, SplitText, timelines | about 49 kB | After first paint |
| Hero WebGL | Three.js, React Three Fiber, the scene | about 255 kB | Desktop only, on idle, after the capability checks |
| Each route | Its own components and content | small | On navigation, prefetched on link hover |

A phone never downloads Three.js. A visitor who leaves within two seconds has downloaded the entry chunk, styles and one font.

---

## 5. Search and sharing

| Item | Approach |
|---|---|
| Title and description | Per route, rendered into the static HTML with React 19's built-in `<title>` and `<meta>` |
| Canonical URL | Per route, on the final domain (D-15) |
| Link previews | Open Graph and Twitter tags; one 1200 × 630 image per page generated at build time |
| Structured data | `Person` on home and about; `CreativeWork` or `SoftwareApplication` and `BreadcrumbList` on project pages |
| `sitemap.xml`, `robots.txt` | Generated from the route list at build time |
| Old addresses | Redirect the Netlify site and take the 2024 GitHub Pages portfolio offline |

---

## 6. Contact form

The requirement: no secret in front-end code, no custom backend unless justified.

| Option | Secrets in the browser | Backend | Free allowance | Verdict |
|---|---|---|---|---|
| **Netlify Forms** | None (form name only) | None | Included on current plans | **Recommended if hosting on Netlify.** Spam filtering is built in; add a honeypot field |
| Web3Forms | A public access key | None | 250 submissions a month | Fallback for any host |
| Formspree | A public form ID | None | 50 submissions a month | Works; smaller allowance |
| Function with Turnstile and Resend | None | One small function | Generous | The most control, but it is a backend. Only with your approval |
| EmailJS (current site) | Service and template IDs | None | — | Not carried forward |

With Netlify Forms the form is declared in a static HTML file so Netlify detects it at deploy, and the React form posts to it with `fetch`. The page always shows a plain email link as well, so contact works with scripts disabled and if the form service is down. States: idle, sending, sent, failed (with the email link offered).

---

## 7. Hosting and deployment

| | Netlify (recommended) | Cloudflare (alternative) |
|---|---|---|
| Why | You already deploy there; forms are built in; preview deployments for every change; custom 404 through a redirect rule | Static requests are free and unlimited |
| Caveat | Accounts created after September 2025 are on a credit plan: 300 credits a month, and each production deployment costs 15. That is about 20 production deployments a month | The form needs a function, which is a small backend |
| Headers | `_headers` file | `_headers` file |

Decision D-16. Either way: hashed assets cached for a year, HTML revalidated on every request, a Content-Security-Policy without inline scripts (the one small inline script that marks scripts as available is allowed by hash), HSTS, and `X-Content-Type-Options`.

**Continuous integration** (GitHub Actions, one workflow): install, lint, type-check, unit tests, build with pre-rendering, end-to-end and accessibility tests against the built site, then a Lighthouse run with the budgets from [PERFORMANCE_AND_ACCESSIBILITY.md](PERFORMANCE_AND_ACCESSIBILITY.md). The host builds previews; nothing is pushed or deployed in this phase.

---

## 8. Tests

| Kind | Tool | Covers |
|---|---|---|
| Unit | Vitest | Content validation (every project satisfies the schema; no published page uses an unapproved asset; every link in content is well-formed), capability checks, camera mathematics, motion preference |
| End to end | Playwright at 390, 820 and 1440 px | Every route renders with one `h1`; navigation and mobile menu; filters and their URL state; contact form states against a mocked endpoint; unknown address returns the 404 page with a 404 status; no horizontal overflow; pages are readable with JavaScript disabled; reduced-motion mode shows the static hero |
| Accessibility | axe through Playwright | Every route, in default and reduced-motion modes, with zero violations as the bar |
| Clean-up | Vitest with a DOM | Mounting and unmounting each animated component leaves no running tweens, triggers or observers |
| Performance | Lighthouse in CI | The budgets in the performance document |
