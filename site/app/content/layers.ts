// The six layers of the WG mark, connected to real work. Every line traces to
// planning/PROJECT_INVENTORY.md (verified 2026-12-11), a local capture session of the same week, or
// the repository checks of 2026-12-14.
// "team" marks a contribution to someone else's product; "company" marks an employer's project.

export interface Evidence {
  project: string;
  fact: string;
  href?: string;
  note?: "team" | "company";
}

export interface Layer {
  id: string;
  n: string;
  name: string;
  covers: string;
  line: string;
  /** What I do at this layer (Expertise page). */
  does: string;
  evidence: Evidence[];
  /** Further proof, Expertise page only. */
  more?: Evidence[];
  stack: string[];
}

export const LAYERS: Layer[] = [
  {
    id: "interface",
    n: "01",
    name: "Interface",
    covers: "Web front ends",
    line: "React, Next.js and Tailwind CSS. Motion and 3D where they explain something.",
    does: "Dashboards, product sites and web apps: accessible, pre-rendered where possible, and animated only where the motion carries meaning.",
    evidence: [
      {
        project: "FixMate",
        fact: "Operations dashboard: provider verification, catalogue and pricing, bookings, payments and an audit log.",
        href: "/work/fixmate",
      },
      {
        project: "FMECC",
        fact: "A construction company’s website with a 3D tower that assembles as you scroll, and a lighter mode for older phones.",
        href: "/work/fmecc",
      },
      {
        project: "MindTune website",
        fact: "Pre-rendered company site with automated browser and accessibility tests.",
        href: "/work/mindtune-website",
        note: "company",
      },
    ],
    more: [
      {
        project: "BeautyPick",
        fact: "Bilingual Next.js site in Arabic and English with next-intl.",
        href: "/work/beautypick",
      },
      {
        project: "This site",
        fact: "React Router pre-rendering, a three-tier 3D hero with Three.js and GSAP, automated accessibility checks.",
      },
    ],
    stack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Three.js", "GSAP", "Motion"],
  },
  {
    id: "apps",
    n: "02",
    name: "Apps",
    covers: "Mobile and desktop",
    line: "React Native and Expo on phones. Electron on Windows and macOS, offline first.",
    does: "Phone apps that ship through the stores, and desktop apps that keep working without a connection and print what the office needs.",
    evidence: [
      {
        project: "FixMate",
        fact: "Customer and provider apps: booking, live status, job offers with a countdown, earnings.",
        href: "/work/fixmate",
      },
      {
        project: "Buildora",
        fact: "Offline desktop app for a construction company: site reports, stock, invoices, verified backups.",
        href: "/work/buildora",
      },
      {
        project: "Zone",
        fact: "Features in the team’s React Native app for brain-sensing earbuds.",
        href: "/work/zone",
        note: "team",
      },
    ],
    more: [
      {
        project: "Restaurant Management System",
        fact: "A Windows admin app in Electron and an Android staff app in Expo, against one local server.",
        href: "/work/restaurant-management-system",
      },
      {
        project: "StockFlow",
        fact: "Electron shop system with printed invoices and in-app updates.",
        href: "/work/stockflow",
      },
      {
        project: "Zone Cognitive Assessment",
        fact: "Electron research app running timed tasks with live EEG.",
        href: "/work/zone-cognitive-assessment",
        note: "company",
      },
    ],
    stack: ["React Native", "Expo", "Electron", "TypeScript", "Zustand", "TanStack Query"],
  },
  {
    id: "services",
    n: "03",
    name: "Services",
    covers: "Back ends",
    line: "FastAPI, NestJS and Node.js. Sign-in, payments, real-time updates, AI features.",
    does: "APIs with sign-in, roles and payments, background work and live updates, behind adapters so the whole system runs locally.",
    evidence: [
      {
        project: "FixMate",
        fact: "One FastAPI backend: 153 API operations, matching in timed offer waves, live status over WebSocket, row locks so only one provider wins a job.",
        href: "/work/fixmate",
      },
      {
        project: "Zone Cognitive Assessment",
        fact: "FastAPI and PostgreSQL service behind a research desktop app, with staging and production deploys.",
        href: "/work/zone-cognitive-assessment",
        note: "company",
      },
    ],
    more: [
      {
        project: "Zone",
        fact: "Email and Apple sign-in, Brain Profile and EEG data endpoints, task scheduling and firmware-update endpoints in the team’s Python services.",
        href: "/work/zone",
        note: "team",
      },
      {
        project: "Restaurant Management System",
        fact: "A FastAPI server with idempotent writes and an ordered event stream, and a typed TypeScript SDK both apps share.",
        href: "/work/restaurant-management-system",
      },
    ],
    stack: ["FastAPI", "Python", "SQLAlchemy", "NestJS", "Node.js", "WebSocket"],
  },
  {
    id: "data",
    n: "04",
    name: "Data",
    covers: "Data",
    line: "PostgreSQL, SQLite and Redis. Schema design, migrations, verified backups.",
    does: "Schemas and migrations that survive change, location queries, and backups that are checked before they are trusted.",
    evidence: [
      {
        project: "FixMate",
        fact: "PostgreSQL with PostGIS for indexed radius search, a double-entry ledger the database keeps balanced, 15 Alembic migrations.",
        href: "/work/fixmate",
      },
      {
        project: "Buildora",
        fact: "SQLite with Drizzle ORM, verified backups and an audit log.",
        href: "/work/buildora",
      },
      {
        project: "StockFlow",
        fact: "Offline shop and stock management on SQLite, with statements and verified backups.",
        href: "/work/stockflow",
      },
    ],
    more: [
      {
        project: "Zone Cognitive Assessment",
        fact: "Session EEG, task responses and markers stored together and exported as clean datasets.",
        href: "/work/zone-cognitive-assessment",
        note: "company",
      },
    ],
    stack: ["PostgreSQL", "PostGIS", "SQLite", "Redis", "Drizzle", "Alembic"],
  },
  {
    id: "delivery",
    n: "05",
    name: "Delivery",
    covers: "Cloud and release",
    line: "AWS, Docker, Terraform and GitHub Actions. Signed installers and verified releases.",
    does: "Pipelines that test every change, infrastructure as code, signed installers and updates that check themselves before they install.",
    evidence: [
      {
        project: "Zone EEG SDK",
        fact: "Signed and notarised macOS installer; packages delivered to customers through a private registry.",
        href: "/work/zone-eeg-sdk",
        note: "company",
      },
      {
        project: "FixMate",
        fact: "Container images, a DigitalOcean staging environment defined in OpenTofu, CI on every change.",
        href: "/work/fixmate",
      },
      {
        project: "Zone Cognitive Assessment",
        fact: "AWS infrastructure in Terraform; GitHub Actions build the Docker image and release the backend to staging and production.",
        href: "/work/zone-cognitive-assessment",
        note: "company",
      },
    ],
    more: [
      {
        project: "StockFlow",
        fact: "A release pipeline that verifies each installer, and in-app updates that install only when their SHA-256 hash matches.",
        href: "/work/stockflow",
      },
    ],
    stack: ["AWS", "Docker", "Terraform", "OpenTofu", "GitHub Actions", "CodeArtifact"],
  },
  {
    id: "devices",
    n: "06",
    name: "Devices",
    covers: "Connected devices",
    line: "Bluetooth LE, live EEG streams and a Python SDK for hardware.",
    does: "Software that talks to hardware: pairing, live streams, signal quality and reconnection when a device drops.",
    evidence: [
      {
        project: "Zone EEG SDK",
        fact: "Dual-earbud Bluetooth LE connection, EEG decoding, signal quality and Lab Streaming Layer output.",
        href: "/work/zone-eeg-sdk",
        note: "company",
      },
      {
        project: "Zone Cognitive Assessment",
        fact: "Live EEG during timed cognitive tasks, with contact and battery checks and a safe pause when an earbud drops.",
        href: "/work/zone-cognitive-assessment",
        note: "company",
      },
    ],
    more: [
      {
        project: "Zone",
        fact: "Bluetooth pairing with automatic reconnection, the fit check and the Skia brain-wave view in the team’s app.",
        href: "/work/zone",
        note: "team",
      },
    ],
    stack: ["Bluetooth LE", "Bleak", "NumPy", "SciPy", "PySide6", "Lab Streaming Layer"],
  },
];

/** Beyond the six layers: recurring capabilities, each tied to a project. */
export const ALSO: Evidence[] = [
  {
    project: "Payments",
    fact: "In FixMate, a 10 percent commission fixed on each payment and a double-entry ledger the database keeps balanced; in the restaurant system, money in whole paisa and bills paid in parts.",
  },
  {
    project: "Sign-in and roles",
    fact: "Phone one-time codes and authenticator-app two-step verification for admins in FixMate; Google and phone sign-in in BeautyPick; Apple and passwordless email sign-in in Zone (team); emailed codes in the SOC dashboard.",
  },
  {
    project: "AI features",
    fact: "Features for the Zone AI coach (team); a scikit-learn complaint classifier; a GPT-4o property advisor in a final-year project.",
  },
  {
    project: "Real time",
    fact: "Live booking status and job offers over WebSocket in FixMate, with polling only while the socket is down; live EEG streams in the Zone tools.",
  },
];
