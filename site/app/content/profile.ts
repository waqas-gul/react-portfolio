// Waqas's own facts, from his CV and his answers of 14 December 2026, checked against the
// repositories. A role can carry a `confirm` note for anything still to be checked (review build
// only; put it behind REVIEW_BUILD from app/lib/review.ts). None is open now.

/** The employer's name as the company writes it on its own website. */
export const EMPLOYER = "MindTune Innovations";

export const PERSON = {
  name: "Waqas Gul",
  title: "Full-stack software engineer and product builder",
  location: "Islamabad, Pakistan",
  timezone: "Pakistan Standard Time, UTC+5",
  availability: "Open to full-time roles and freelance projects.",
  // The address on his CV.
  email: "engrwaqasgul@gmail.com",
  github: "https://github.com/waqas-gul",
  linkedin: "https://www.linkedin.com/in/waqas-gul-b7580826b/",
  cv: "/waqas-gul-cv.pdf",
  /** False in builds without the PDF (npm run cv makes it, without the phone number). */
  hasCv: __CV_PDF__,
};

export interface Role {
  id: string;
  org: string;
  place: string;
  title: string;
  from: string;
  to: string;
  kind: "employment" | "freelance" | "internship";
  points: string[];
  projects?: { name: string; slug?: string }[];
  confirm?: string[];
}

export const ROLES: Role[] = [
  {
    id: "mindtune",
    org: EMPLOYER,
    place: "Wah Cantt, Pakistan",
    title: "Full-stack software engineer",
    from: "Aug 2025",
    to: "Present",
    kind: "employment",
    points: [
      "The Zone mobile app in React Native and TypeScript, as one of its engineers: Bluetooth pairing and automatic reconnection, the fit check, the live brain-wave view in Skia, onboarding and the Brain Profile.",
      "Backend features in FastAPI and PostgreSQL: email and Apple sign-in, Brain Profile and EEG endpoints, task scheduling, firmware-update endpoints and the AI coach.",
      "The Zone EEG SDK as primary author, delivered to customers as compiled packages with a signed macOS installer.",
      "The Zone Cognitive Assessment research app, built end to end, with its backend on AWS through Terraform, Docker and GitHub Actions.",
      "On the web: work on the product website, wear.zone; Google and Apple sign-in, email verification and notifications in the customer portal; the company website, rebuilt.",
    ],
    projects: [
      { name: "Zone", slug: "zone" },
      { name: "Zone EEG SDK", slug: "zone-eeg-sdk" },
      { name: "Zone Cognitive Assessment", slug: "zone-cognitive-assessment" },
      { name: "MindTune website", slug: "mindtune-website" },
    ],
  },
  {
    id: "freelance",
    org: "Freelance",
    place: "Remote · clients in Pakistan, the UAE, Saudi Arabia and the US",
    title: "Full-stack developer",
    from: "Nov 2022",
    to: "Present",
    kind: "freelance",
    points: [
      "Client websites and web, mobile and desktop apps, from requirements to launch.",
      "Offline Windows apps for a construction company in Dubai and a shop in Pakistan, both in daily use, with verified backups and printed documents.",
      "A bilingual Arabic and English creator platform, on the web and mobile, for a client in Saudi Arabia.",
      "Company websites in the Middle East, among them a scroll-driven 3D site and a bilingual site with right-to-left Arabic.",
      "Requirements, timelines and feedback handled directly with clients across time zones.",
    ],
    projects: [
      { name: "Buildora", slug: "buildora" },
      { name: "StockFlow", slug: "stockflow" },
      { name: "BeautyPick", slug: "beautypick" },
      { name: "FMECC", slug: "fmecc" },
      { name: "Movers and Packers Dubai", slug: "movers-and-packers-dubai" },
      { name: "ShadesCo", slug: "shadesco" },
    ],
  },
  {
    id: "itsolera",
    org: "ITSOLERA Pvt Ltd",
    place: "Islamabad, Pakistan",
    title: "Full-stack developer",
    from: "Nov 2024",
    to: "Aug 2025",
    kind: "employment",
    points: [
      "MERN applications with TypeScript, Tailwind CSS and shadcn/ui.",
      "A security operations dashboard that brings Wazuh alerts, threat intelligence and compliance tracking into one place.",
      "A Flask application that classifies customer complaints with machine learning and routes them to the right department.",
      "REST APIs with Express and FastAPI on MongoDB and PostgreSQL; Docker deployments to AWS and VPS servers.",
    ],
    projects: [
      { name: "SOC Dashboard", slug: "soc-dashboard" },
      { name: "AI Complaint Management System", slug: "ai-complaint-management" },
      { name: "ITsolera website", slug: "itsolera-website" },
    ],
  },
  {
    id: "itsolera-intern",
    org: "ITSOLERA Pvt Ltd",
    place: "Islamabad, Pakistan",
    title: "MERN stack intern",
    from: "May 2024",
    to: "Nov 2024",
    kind: "internship",
    points: [
      "Helped build web applications with React, Node.js and MongoDB.",
      "Responsive components with Tailwind CSS; front ends connected to back-end APIs.",
      "Code reviews and agile sprints with the development team.",
    ],
  },
  {
    id: "market-brains",
    org: "Market Brains",
    place: "Pakistan",
    title: "Full-stack developer intern",
    from: "Aug 2023",
    to: "Jan 2024",
    kind: "internship",
    points: [
      "Client websites and web apps, front end and back end.",
      "Interfaces with React, Next.js, Tailwind CSS and Bootstrap; REST APIs with Laravel, Express and Flask.",
    ],
  },
];

export const EDUCATION = [
  {
    school: "University of Malakand",
    course: "Bachelor of Software Engineering",
    detail: "CGPA 3.74 / 4.00",
    years: "2021 – 2025",
  },
  {
    school: "Gullabad Degree College, Dir Lower",
    course: "Pre-Engineering",
    detail: "908 / 1100",
    years: "2019 – 2021",
  },
];

export const CERTIFICATIONS: { name: string; issuer: string; year: string; confirm?: string }[] = [
  { name: "Full Stack Web Development", issuer: "ITSOLERA", year: "2024" },
  { name: "MERN Stack Development", issuer: "Online course", year: "2023" },
  { name: "Diploma in Information Technology, one year", issuer: "Classroom course", year: "2022" },
];
