// Every project on the site. Facts trace to planning/PROJECT_INVENTORY.md (verified 2026-12-11), the
// repositories, the CV (eng_waqas.tex) and Waqas's answers of 14 December 2026. Nothing here is an
// outcome metric: statuses are public availability, repository facts, or Waqas's own statement
// where marked "per CV".
//
// `confirm` lists what only Waqas can confirm; the review build shows each item as a visible flag.
// None is open now. Put any new list behind REVIEW_BUILD (app/lib/review.ts), a build-time
// constant, so the questions are compiled out of the publishable build rather than shipped hidden.

export type Ownership = "independent" | "freelance" | "company" | "academic";
export type Platform = "mobile" | "web" | "desktop" | "backend" | "devices";
export type Status = "live" | "use" | "prelaunch" | "rc" | "dev" | "done" | "replaced";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  n: string;
  name: string;
  /** One sentence: what it is. */
  line: string;
  ownership: Ownership;
  /** The ownership label every page opens with (case-study plan, rule 1). */
  label: string;
  /** "My part" in one sentence. */
  role: string;
  /** Year of repository activity until Waqas confirms months (Q-08). */
  year: string;
  status: Status;
  statusLabel: string;
  platforms: Platform[];
  stack: string[];
  features: string[];
  links: ProjectLink[];
  /** Flagships have their own route module; the rest use the compact template. */
  flagship?: boolean;
  /** Short chapter line for the home page and the work index. */
  teaser?: string;
  confirm?: string[];
  /** Publication state of the project's imagery. */
  media?: "yours" | "courtesy" | "client" | "employer" | "none";
}

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  use: "In use",
  prelaunch: "Pre-launch",
  rc: "Release candidate",
  dev: "In development",
  done: "Complete, not deployed",
  replaced: "Since rebuilt by others",
};

/** Status mark shape: filled (live), half (in use), dashed (not yet released). */
export const STATUS_MARK: Record<Status, "live" | "use" | "dev"> = {
  live: "live",
  use: "use",
  prelaunch: "dev",
  rc: "dev",
  dev: "dev",
  done: "dev",
  replaced: "dev",
};

export const OWNERSHIP_LABEL: Record<Ownership, string> = {
  independent: "Independent",
  freelance: "Freelance",
  company: "Company",
  academic: "Academic",
};

export const PLATFORM_LABEL: Record<Platform, string> = {
  mobile: "Mobile",
  web: "Web",
  desktop: "Desktop",
  backend: "Backend",
  devices: "Devices",
};

export const PROJECTS: Project[] = [
  {
    slug: "zone",
    n: "01",
    name: "Zone",
    line: "Earbuds that read brain activity, and the app that turns it into focus and energy guidance.",
    teaser: "Brain-sensing earbuds: the app, the SDK and a research tool.",
    ownership: "company",
    label: "Company product, team contribution · MindTune Innovations",
    role: "One of the engineers on the React Native app, where the Bluetooth connection, the fit check and much of onboarding are mine; also features in the backend and the customer portal, and work on the wear.zone website.",
    year: "2026",
    status: "live",
    statusLabel: "Live on the App Store and Google Play",
    platforms: ["mobile", "backend", "web", "devices"],
    // What I worked with on Zone, not the whole product's stack.
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Bluetooth LE",
      "Skia",
      "FastAPI",
      "PostgreSQL",
      "React",
    ],
    features: [
      "Bluetooth pairing, automatic reconnection and a fit check",
      "Live brain-wave view",
      "Brain Energy and Brain Load scores",
      "Guided onboarding that builds a Brain Profile",
      "Tasks recorded with EEG, and an AI coach",
    ],
    links: [
      { label: "wear.zone", href: "https://wear.zone/" },
      { label: "App Store", href: "https://apps.apple.com/app/zone-focus-calm/id6771320237" },
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.zonewear.app",
      },
    ],
    flagship: true,
    media: "employer",
  },
  {
    slug: "zone-eeg-sdk",
    n: "02",
    name: "Zone EEG SDK",
    line: "Live brain data from Zone earbuds, for Python developers and researchers.",
    teaser: "A Python SDK for live EEG over Bluetooth, signed and shipped to customers.",
    ownership: "company",
    label: "Company project, primary author · MindTune Innovations",
    role: "Primary author: the Bluetooth connection, decoding, metrics, the reference app and the pipeline that builds and delivers it.",
    year: "2026",
    status: "use",
    statusLabel: "Released privately to customers",
    platforms: ["devices", "desktop"],
    stack: [
      "Python 3.12–3.14",
      "Bleak",
      "NumPy",
      "SciPy",
      "PySide6",
      "pyqtgraph",
      "pylsl",
      "Cython",
      "pytest",
      "AWS Lambda",
      "CodeArtifact",
      "GitHub Actions",
    ],
    features: [
      "Dual-earbud Bluetooth LE connection",
      "EEG decoding, battery, fit and signal quality",
      "Brain Load, Energy, Zone and State metrics",
      "Lab Streaming Layer output",
      "Qt reference app with live charts",
      "Signed and notarised macOS installer",
    ],
    links: [],
    flagship: true,
    media: "employer",
  },
  {
    slug: "zone-cognitive-assessment",
    n: "03",
    name: "Zone Cognitive Assessment",
    line: "A desktop lab that records EEG while a participant works through timed cognitive tasks.",
    teaser: "A research desktop app: timed cognitive tasks with live EEG, start to export.",
    ownership: "company",
    label: "Company project, sole author · MindTune Innovations",
    role: "Designed and built the whole system: the desktop app, the backend and the deployment behind both.",
    year: "2026",
    status: "use",
    statusLabel: "In use by the research team (per CV)",
    platforms: ["desktop", "backend", "devices"],
    stack: [
      "Electron 30",
      "React 18",
      "TypeScript",
      "Vite",
      "Tailwind CSS 4",
      "uPlot",
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL",
      "Bleak",
      "Docker",
      "GitHub Actions",
      "AWS",
      "Terraform",
    ],
    features: [
      "Consent, details and a pre-session check-in",
      "Stroop, Flanker, N-back, mental maths, reaction time, rest",
      "Audio cues and response markers",
      "Live EEG with contact and battery checks",
      "A dropped earbud pauses the task and marks the recording",
      "Cloud storage and clean dataset export",
    ],
    links: [],
    flagship: true,
    media: "employer",
  },
  {
    slug: "fixmate",
    n: "04",
    name: "FixMate",
    line: "Book a vetted home-service professional, follow them on the way, and pay when the job is done.",
    teaser:
      "Home services on demand: two apps, an operations dashboard and the backend between them.",
    ownership: "independent",
    label: "Independent product",
    role: "Sole engineer, from product plan to infrastructure.",
    year: "2026",
    status: "prelaunch",
    statusLabel: "Pre-launch",
    platforms: ["mobile", "web", "backend"],
    stack: [
      "React Native 0.86",
      "Expo 57",
      "Next.js 16",
      "FastAPI",
      "Python 3.14",
      "PostgreSQL + PostGIS",
      "Redis",
      "Docker",
      "OpenTofu",
      "GitHub Actions",
    ],
    features: [
      "Customer app: catalogue, estimate, map pin, ASAP or scheduled booking",
      "Provider app: verification, job offers with countdown, earnings",
      "Operations dashboard: verification queue, pricing, bookings",
      "Matching in timed offer waves, live status over WebSocket",
    ],
    links: [],
    flagship: true,
    media: "yours",
  },
  {
    slug: "restaurant-management-system",
    n: "05",
    name: "Restaurant Management System",
    line: "Run a restaurant floor from one local system: a Windows admin app, an Android staff app and the server between them.",
    teaser: "Windows admin, Android staff app and a local server. Release candidate.",
    ownership: "independent",
    label: "Independent product · release candidate",
    role: "Sole author: product plan, all three codebases and their tests. Built with AI coding assistants under my direction and review.",
    year: "2026",
    status: "rc",
    statusLabel: "Release candidate 0.9.0-rc.1, ready for a supervised pilot",
    platforms: ["desktop", "mobile", "backend"],
    stack: [
      "Electron 45",
      "React 19",
      "Vite 8",
      "Tailwind CSS 4",
      "Expo 58",
      "React Native 0.88",
      "FastAPI",
      "Python",
      "PostgreSQL",
      "WebSocket",
      "TypeScript SDK",
    ],
    features: [
      "Orders from waiters’ phones, the counter, or paper slips entered afterwards",
      "Kitchen tickets routed to each station, with timers and late warnings",
      "A live floor plan by area, with waiter assignments",
      "Bills split by item, discounted or paid in parts: cash, card, bank transfer, JazzCash, Easypaisa",
      "Cash sessions, with every drawer movement reconciled",
      "Menu with Urdu item names, recipes and costing",
      "Reports exported to PDF and Excel, with NTN and STRN tax fields",
      "Staff, attendance and payroll; users and roles; audit log; backups",
    ],
    links: [],
    flagship: true,
    media: "yours",
  },
  {
    slug: "buildora",
    n: "06",
    name: "Buildora",
    line: "One offline desktop app for a construction company’s site reports, materials, sales documents and accounts.",
    teaser:
      "Construction management that runs offline on the office PC and prints on the letterhead.",
    ownership: "freelance",
    label: "Freelance, client project · Dubai",
    role: "Sole engineer, from planning to go-live.",
    year: "2026",
    status: "use",
    statusLabel: "In daily use at the client’s office",
    platforms: ["desktop"],
    stack: [
      "Electron 44",
      "React 19",
      "TypeScript",
      "SQLite",
      "Drizzle ORM",
      "Redux Toolkit",
      "Tailwind CSS 4",
      "React Hook Form",
      "Zod",
      "Recharts",
      "Vitest",
      "Playwright",
    ],
    features: [
      "Daily site reports, attendance and wages",
      "Stock at the main store and every site; supplier bills",
      "Quotations, VAT invoices, receipts, vouchers, post-dated cheques",
      "Letterhead printing with PDF preview, in English and Arabic",
      "Dashboards and a reports centre",
      "Verified backups, PIN lock, audit log",
    ],
    links: [],
    flagship: true,
    media: "yours",
  },
  {
    slug: "beautypick",
    n: "07",
    name: "BeautyPick",
    line: "A platform that connects beauty brands with content creators, in Arabic and English.",
    teaser: "A bilingual creator platform for beauty brands, on web and mobile.",
    ownership: "freelance",
    label: "Freelance, client project · Saudi Arabia",
    // Waqas confirmed on 14 December 2026 that he built it on his own.
    role: "Sole developer, for a client in Saudi Arabia: the bilingual web platform, the mobile app and the API behind them.",
    year: "2026",
    status: "live",
    statusLabel: "Live",
    platforms: ["web", "mobile", "backend"],
    stack: [
      "NestJS 11",
      "PostgreSQL",
      "Prisma 6",
      "Redis",
      "Next.js 16",
      "next-intl",
      "React Native",
      "Expo 54",
      "TanStack Query",
      "Zustand",
      "Firebase",
      "Turborepo",
    ],
    features: [
      "Brand campaigns with staged payouts",
      "Creator wallet and tiers",
      "Product reviews with ingredients; community, magazine and lessons",
      "Admin moderation and analytics",
      "Arabic and English, Google and phone sign-in",
    ],
    links: [{ label: "beautypick.online", href: "https://beautypick.online" }],
    flagship: true,
    media: "client",
  },
  {
    slug: "fmecc",
    n: "08",
    name: "FMECC",
    line: "A construction company’s website, with a tower that assembles as you scroll.",
    teaser: "A construction company’s website with a tower that builds itself as you scroll.",
    ownership: "freelance",
    label: "Freelance, client project",
    role: "Sole engineer: the site, its 3D scenes and the lighter mode for older phones.",
    year: "2026",
    status: "live",
    statusLabel: "Live",
    platforms: ["web"],
    stack: [
      "Next.js 16",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "drei",
      "GSAP",
      "Motion",
      "Tailwind CSS 4",
    ],
    features: [
      "A 3D tower that assembles on scroll",
      "A 3D service showcase and a hero video",
      "Quote form with the service preselected",
      "Static pages with a sitemap",
      "A lighter mode for older phones",
    ],
    links: [
      { label: "Live site", href: "https://fmecc.netlify.app/" },
      { label: "Code", href: "https://github.com/waqas-gul/fmecc-website" },
    ],
    flagship: true,
    media: "client",
  },
  {
    slug: "stockflow",
    n: "09",
    name: "StockFlow",
    line: "Offline shop and stock management for Windows.",
    ownership: "freelance",
    label: "Freelance, client project · Pakistan",
    role: "Sole author, from requirements to releases.",
    year: "2026",
    status: "use",
    statusLabel: "In daily use · v1.1.0",
    platforms: ["desktop"],
    stack: [
      "Electron 39",
      "React 19",
      "TypeScript",
      "SQLite",
      "TanStack Query",
      "Zustand",
      "Tailwind CSS 4",
      "Radix UI",
      "Zod",
      "Vitest",
      "GitHub Actions",
      "Cloudflare Workers",
    ],
    features: [
      "Invoices printed to the shop printer; payments and voids",
      "Product catalogue with automatic codes; stock-in and corrections",
      "Customer and supplier balances with statements",
      "Sales dashboard, expenses, profit and loss",
      "Verified backups; in-app updates checked by SHA-256",
      "122 test files; a release pipeline that verifies each installer",
    ],
    links: [{ label: "Code", href: "https://github.com/waqas-gul/StockFlow" }],
    media: "yours",
  },
  {
    slug: "mindtune-website",
    n: "10",
    name: "MindTune Innovations website",
    line: "The company site for a connected-device engineering firm.",
    ownership: "company",
    label: "Company project, sole author · MindTune Innovations",
    role: "Sole author, from design research to launch.",
    year: "2026",
    status: "live",
    statusLabel: "Live",
    platforms: ["web"],
    stack: [
      "React 19",
      "React Router 8",
      "TypeScript 6",
      "Vite 8",
      "Tailwind CSS 4",
      "Vitest",
      "Playwright",
      "axe",
      "GitHub Actions",
    ],
    features: [
      "A page for each service, and technical articles",
      "Dark and light themes, custom engineering illustrations",
      "Pre-rendered pages, no server",
      "Automated browser and accessibility tests",
    ],
    links: [{ label: "Live site", href: "https://www.mindtuneinnovations.tech/" }],
    media: "none",
  },
  {
    slug: "local-saver",
    n: "11",
    name: "Local Saver",
    line: "Move text, images and files between devices, on the same network or through a secure link.",
    ownership: "independent",
    label: "Independent product",
    role: "Sole author, from plan to tests. The name is a working name.",
    year: "2026",
    status: "prelaunch",
    statusLabel: "Pre-launch: four phases built, not yet deployed",
    platforms: ["web", "backend"],
    stack: [
      "Next.js 16",
      "TypeScript",
      "Supabase",
      "Cloudflare R2",
      "Kysely",
      "TanStack Query",
      "Zustand",
      "shadcn/ui",
      "Tailwind CSS 4",
      "Vitest",
      "Playwright",
    ],
    features: [
      "Same-network discovery",
      "Secure links, QR and short codes, optional passwords",
      "Expiring shares and private rooms",
      "Two-step login, direct uploads for large files",
    ],
    links: [{ label: "Code", href: "https://github.com/waqas-gul/local-saver" }],
    media: "none",
  },
  {
    slug: "movers-and-packers-dubai",
    n: "12",
    name: "Movers and Packers Dubai",
    line: "A bilingual website for a Dubai moving company.",
    ownership: "freelance",
    label: "Freelance, client project · Dubai",
    role: "Sole author, design to launch.",
    year: "2026",
    status: "live",
    statusLabel: "Live",
    platforms: ["web"],
    stack: ["HTML5", "Tailwind CSS", "JavaScript", "Lucide Icons"],
    features: [
      "15 static pages for house, office and villa moves, packing and storage",
      "One-click English and right-to-left Arabic, remembered between visits",
      "Dark mode and a hero slider",
      "WhatsApp and call actions, structured data and a sitemap",
    ],
    links: [
      { label: "Live site", href: "https://movers-and-packers-dubai.netlify.app/" },
      { label: "Code", href: "https://github.com/waqas-gul/Movers-and-Packers-Dubai" },
    ],
    media: "none",
  },
  {
    slug: "shadesco",
    n: "13",
    name: "ShadesCo",
    line: "Website for a cleaning company in the UAE.",
    ownership: "freelance",
    label: "Freelance, client project · UAE",
    role: "Sole author.",
    year: "2025",
    status: "live",
    statusLabel: "Live",
    platforms: ["web"],
    stack: ["HTML5", "CSS3", "SCSS", "Bootstrap", "JavaScript", "jQuery", "Formspree"],
    features: [
      "Home, services, about, portfolio and contact pages",
      "Reviews, team and gallery",
      "Animated counters and a contact form",
    ],
    links: [
      { label: "Live site", href: "https://shadesco.ae/" },
      { label: "Code", href: "https://github.com/waqas-gul/cleaning-company-website" },
    ],
    media: "none",
  },
  {
    slug: "zaroori-zameen",
    n: "14",
    name: "Zaroori Zameen",
    line: "Browse, compare and book property viewings, with an AI advisor for price context.",
    ownership: "academic",
    label: "Final-year project",
    // D-10: the starting point is stated. Compared file by file with the upstream project's last
    // commit before the upload (2026-12-14): 74 files unchanged, 74 changed, 44 added besides
    // uploaded images, 14 removed.
    role: "Adapted from the open-source BuildEstate platform (MIT): Pakistan’s market, user listings with approval, and the user pages.",
    year: "2025",
    status: "done",
    statusLabel: "Complete, not deployed",
    platforms: ["web", "backend"],
    stack: [
      "React",
      "Vite",
      "Tailwind CSS",
      "Redux",
      "Node.js",
      "Express",
      "MongoDB",
      "GPT-4o (Azure AI)",
      "Firecrawl",
      "Chart.js",
    ],
    features: [
      "Listings with filters and favourites",
      "Viewing requests with email confirmation",
      "A GPT-4o advisor comparing properties and area price trends, fed from Zameen.com",
      "User-submitted listings, approved or rejected by an admin",
    ],
    // No Code link for now.
    links: [],
    media: "none",
  },
  {
    slug: "soc-dashboard",
    n: "15",
    name: "SOC Dashboard",
    line: "One dashboard for security alerts, threat intelligence and compliance.",
    ownership: "company",
    label: "Company project · ITSOLERA",
    role: "Built at ITSOLERA on the TailAdmin React template: the Wazuh integration, the security views and the back end.",
    year: "2025",
    status: "use",
    statusLabel: "In use (per CV)",
    platforms: ["web", "backend"],
    stack: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "Tailwind CSS",
      "Chart.js",
      "Node.js",
      "Express",
      "MongoDB",
      "Wazuh API",
    ],
    features: [
      "Wazuh alert views with severity summaries",
      "MITRE ATT&CK, threat hunting and vulnerability views",
      "Compliance tracking",
      "Email one-time-code sign-in",
    ],
    links: [],
    media: "none",
  },
  {
    slug: "moneybook",
    n: "16",
    name: "MoneyBook",
    line: "A private, offline app for recording money given and received.",
    ownership: "independent",
    label: "Independent product · work in progress",
    role: "Sole author: product plan, architecture, database design and mockups.",
    year: "2026",
    status: "dev",
    statusLabel: "In development, foundation phase",
    platforms: ["mobile"],
    stack: [
      "React Native 0.88",
      "Expo 58",
      "TypeScript 6",
      "Expo Router",
      "SQLite",
      "Zustand",
      "i18next",
      "Zod",
    ],
    features: [
      "Quick entry and running balances (designed)",
      "Partial repayments and reminders (designed)",
      "Seven languages, including right-to-left (designed)",
      "App lock and encrypted backups (designed)",
    ],
    links: [],
    media: "none",
  },
  {
    slug: "ai-complaint-management",
    n: "17",
    name: "AI Complaint Management System",
    line: "Classifies customer complaints by topic and routes each to the right department.",
    ownership: "company",
    label: "Company project · ITSOLERA",
    role: "Built at ITSOLERA, model to dashboard.",
    year: "2025",
    status: "done",
    statusLabel: "Complete, not deployed",
    platforms: ["web", "backend"],
    stack: ["Python", "Flask", "scikit-learn", "SQLite", "JavaScript", "Chart.js"],
    features: [
      "Classification into 11 financial categories",
      "Department routing with email alerts",
      "Escalation after 24 hours",
      "Analytics charts",
    ],
    links: [
      {
        label: "Code",
        href: "https://github.com/waqas-gul/Ai-Powered-Complaint-Management-System-main",
      },
    ],
    media: "none",
  },
  {
    slug: "itsolera-website",
    n: "18",
    name: "ITsolera website",
    line: "A company website with course enrolment, intern verification and an admin panel.",
    ownership: "company",
    label: "Company project · ITSOLERA",
    role: "Built at ITSOLERA in 2025, front end, API and admin panel.",
    year: "2025",
    status: "replaced",
    statusLabel: "Since rebuilt by others",
    platforms: ["web", "backend"],
    stack: [
      "React",
      "Vite",
      "Tailwind CSS",
      "Framer Motion",
      "Node.js",
      "Express",
      "MongoDB",
      "JWT",
    ],
    features: [
      "Service, training, product, news and blog pages",
      "Online course registration",
      "Intern verification by reference number",
      "Admin panel with image upload",
    ],
    links: [{ label: "Code", href: "https://github.com/waqas-gul/itsolera" }],
    media: "none",
  },
];

/** Held until Waqas decides (D-11, D-12). Not shown anywhere on the site. */
export const HELD = ["FoodLakay (D-11)", "MERN e-commerce (D-12)"];

export const FLAGSHIPS = PROJECTS.filter((p) => p.flagship);
export const ARCHIVE = PROJECTS.filter((p) => !p.flagship);

export const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Next project, in site order, wrapping to the first. */
export function nextOf(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length]!;
}
export function prevOf(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length]!;
}

export const workPath = (p: Project) => `/work/${p.slug}`;
