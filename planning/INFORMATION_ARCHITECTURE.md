# Information Architecture

Wireframes for every page below, at 1440, 820 and 390 px: open [wireframes/index.html](wireframes/index.html).

---

## 1. Site map

```
/                          Home
/work                      Case studies and the full project index
/work/<slug>               One page per project (rich or compact template)
/expertise                 Six layers, each with tools and proof
/experience                Roles, education, certifications, CV
/about                     Who I am and how I work
/contact                   Form and direct links
/waqas-gul-cv.pdf          The CV file
(any other address)        404
```

Every route is pre-rendered to static HTML. There are 7 fixed pages plus one per published project: 26 pages if all 19 projects are included.

| Item in your brief | Where it lives |
|---|---|
| Homepage | `/` |
| Featured work | "Selected work" on `/`, repeated as the first block of `/work` |
| All projects | The filterable index on `/work` |
| Dedicated project case studies | `/work/<slug>`, rich template, 7 flagships |
| Engineering expertise | `/expertise` |
| Professional experience | `/experience` |
| About me | `/about` |
| Education and certifications | `/experience#education` and `/experience#certifications`. They are two and three short entries, which is too little for a page of their own and belongs beside the roles |
| Contact | `/contact`, and a closing block on every page |
| Downloadable CV | `/waqas-gul-cv.pdf`, linked from the header on every page |
| Custom 404 | Catch-all route, served with a real 404 status |

### Project slugs and templates

| Template | Projects |
|---|---|
| Rich case study | `zone`, `zone-eeg-sdk`, `zone-cognitive-assessment`, `fixmate`, `buildora`, `beautypick`, `fmecc` |
| Compact project page | `stockflow`, `mindtune-website`, `movers-and-packers-dubai`, `shadesco`, `local-saver`, `zaroori-zameen`, `soc-dashboard`, `moneybook`, `ai-complaint-management`, `itsolera-website` |
| Held for your decision | `foodlakay` (D-11), `mern-e-commerce` (D-12), and the possible addition `restaurant-management-system` (D-07) |

A compact page can be promoted to the rich template by changing one field in its content file.

---

## 2. Navigation

| Element | Contents | Behaviour |
|---|---|---|
| Header | Monogram (home), Work, Expertise, Experience, About, Contact, and a CV button | Sticky, solid, 72 px (60 px on mobile). The current page is underlined in marker yellow |
| Mobile menu | The same five links at large size, CV, email | Opens as a full-screen sheet from a "Menu" button. No hamburger icon without a word |
| Skip link | "Skip to content" | First focusable element on every page |
| Case-study footer | Previous and next project, "All work" | Order follows the flagship ranking, then the index order |
| Breadcrumb | "Work / Project name" on project pages only | Plain text links above the title |
| Footer | Monogram, site links, GitHub, LinkedIn, email, CV, "Pause motion" | Same on every page |

Five links is the ceiling. There is no dropdown, no search and no command palette in version 1: with 26 pages the index on `/work` does that job.

---

## 3. Page hierarchy

Order is priority. On small screens the order is kept and columns stack.

### Home `/`

| # | Block | Content | Purpose |
|---|---|---|---|
| 1 | Hero | Name and role line, headline, one supporting sentence, "Explore my work", "Download CV", the hero object, three facts (current role, location, where the software has shipped) | Position in five seconds |
| 2 | Selected work | Five chapters covering the seven flagships: Zone (three studies), FixMate, Buildora, BeautyPick, FMECC. Link to all 19 | Show the work before anything else |
| 3 | Six layers | Interface, Apps, Services, Data, Delivery, Devices. One line each, with the projects that prove it | Breadth, tied to evidence |
| 4 | Experience | Three most recent roles, link to the full page | Credibility |
| 5 | About | Portrait, three sentences, link | A person, briefly |
| 6 | Contact | One question, three buttons | Convert |

Removed compared with the current site: the skills logo wall, counters, the team slider, the blog and documentation links, the second "Portfolio" menu item.

### Work `/work`

1. Title and one line.
2. Case studies: five rows with role and status.
3. All projects: filter bar (platform, type, status) and a 19-row index. Each row opens its project page.

### Rich case study `/work/<slug>`

The fourteen sections you listed, in this order: product hero, summary, problem and solution, my responsibilities, screenshots, feature highlights, engineering decisions, architecture diagram, challenges and solutions, technology stack, verified outcomes, status, public links, next project. Detail per project: [CASE_STUDY_CONTENT_PLAN.md](CASE_STUDY_CONTENT_PLAN.md).

### Compact project page

Title and one line, facts list (type, role, period, status), one or two media frames, feature list, stack, links, previous and next.

### Expertise `/expertise`

Six sections, one per layer. Each has: what I do at this layer, the tools, and named projects as proof. Then a short plain list for AI-assisted development, payments and tooling. No bars, percentages or logo grid.

### Experience `/experience`

Five roles from the CV, newest first, with trimmed bullets. Education (two entries). Certifications (three). CV download.

### About `/about`

Portrait, a short first-person account built from CV facts, three statements on how I work, links onward.

### Contact `/contact`

Form (name, email, what you need, message) beside direct links: email, LinkedIn, GitHub, location and time zone, CV. No phone number (D-17).

### 404

The monogram's strokes scattered, one sentence, links to Home and Work.

---

## 4. User journeys

| Visitor | Arrives from | Has | Path | The site must give them |
|---|---|---|---|---|
| Recruiter | The CV link or LinkedIn, often on a phone | 90 seconds | Hero → facts → chapter titles → CV | Role, location, stack and the CV within two taps |
| Engineering manager or CTO | A recruiter's shortlist, on a desktop | 10 minutes | Home → Zone chapter → EEG SDK case study → next project → Expertise → GitHub | Exact ownership, an architecture figure, tests and CI evidence, links to code |
| Founder or freelance client | A referral | 5 minutes | Home → FixMate or Buildora → Contact | Proof that complete products were delivered and are in use, and an easy way to write |
| Anyone with a shared link | A case-study URL opened directly | Unknown | Case study → next project or Contact | A page that stands alone: header, breadcrumb, next project, contact block |
| Keyboard or screen-reader user | Any | Any | Skip link → main content | Everything reachable without the canvas, and a control to pause motion |

---

## 5. Calls to action

| Page | Primary | Secondary |
|---|---|---|
| Home hero | Explore my work | Download CV |
| Home, end | Start a conversation | Email me, Download CV |
| Work | Open a case study | Filter the index |
| Case study | Next project | Start a conversation, public links |
| Expertise | See the project that proves it | Start a conversation |
| Experience | Download CV | Start a conversation |
| About | See my work | Start a conversation |
| Contact | Send message | Email, LinkedIn |
| 404 | Home | Work |

Wording is fixed across the site: "Explore my work", "Download CV", "Start a conversation". One primary button per view.

---

## 6. Responsive behaviour

| Element | Desktop (from 1100 px) | Tablet (720 to 1099 px) | Mobile (below 720 px) |
|---|---|---|---|
| Header | Full navigation and CV button | Same | Monogram and Menu button |
| Hero | Text 7 columns, object 5 columns | Text, then object below at up to 560 px | Text, buttons full width, then object |
| Hero object | WebGL on capable devices, otherwise CSS 3D | CSS 3D | CSS 3D with tilt on scroll only; static when motion is reduced |
| Headline width | 116% | 108% | 96% |
| Chapters | Alternating split layouts | Single column, media after text | Single column |
| FixMate trio | Two phones and a desktop frame in one row | Same, narrower | Two phones side by side, desktop frame below |
| Six layers | Four columns: glyph, name, description, proof | Three columns, proof below | Two columns: glyph and stacked text |
| Archive | Five-column table | Four columns (surfaces hidden) | Stacked rows: name, line, status |
| Filters | One row | Wraps to two rows | Wraps; each group on its own line |
| Timeline | Dates in a left column | Same | Dates above each entry |
| Contact | Form 7 columns, links 5 | Stacked | Stacked, buttons full width |

No page scrolls sideways at any width from 320 px. The wireframes were checked for this at all three sizes.
