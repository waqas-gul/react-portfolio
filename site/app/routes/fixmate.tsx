import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { Browser, loadShots, Phone, ShotsContext } from "~/components/Devices";
import { FixMateTrio } from "~/components/FixMateTrio";
import { PhoneVideo } from "~/components/PhoneVideo";
import { RevealHeading } from "~/components/RevealHeading";
import { ScreensGallery, type GalleryItem } from "~/components/ScreensGallery";
import { NextProject, Notes, type Note } from "~/components/CaseKit";
import { bySlug } from "~/content/projects";
import type { Route } from "./+types/fixmate";
import "~/styles/cases.css";

const p = bySlug("fixmate")!;
const FX = loadShots(import.meta.glob("../media/fixmate.json", { eager: true, import: "default" }));

export const meta: Route.MetaFunction = () => [
  { title: "FixMate · Case study · Waqas Gul" },
  {
    name: "description",
    content:
      "A two-sided home-services platform: customer app, provider app, operations dashboard and the backend that matches them.",
  },
];

// Facts trace to planning/PROJECT_INVENTORY.md (P04) and the read-only repository checks of
// 2026-12-11 and 2026-12-14 (main branches of the five repositories). Test files are counted by
// name: test_*.py in the backend, *.test.* and *.spec.* in the clients.
const FACTS = [
  ["Type", "Independent product"],
  ["Status", "Pre-launch. Staging defined in code, not yet provisioned"],
  ["Surfaces", "Customer app · provider app · operations dashboard · backend"],
  ["Apps", "React Native 0.86, Expo 57, Expo Router, NativeWind, TanStack Query"],
  ["Dashboard", "Next.js 16, Tailwind CSS 4"],
  ["Backend", "FastAPI on Python 3.14, SQLAlchemy 2.1, PostgreSQL with PostGIS, Redis"],
  ["API", "153 operations in one OpenAPI contract, plus a WebSocket for live status"],
  ["Delivery", "Docker, OpenTofu for a DigitalOcean staging environment, GitHub Actions"],
  ["Tests", "322 test files across four codebases; 1,461 tests in the backend alone"],
];

const DECISIONS: Note[] = [
  {
    k: "One backend",
    v: "A single FastAPI service with strict module boundaries, not microservices. Bookings and payments change together in one transaction, and there is one thing to deploy. A test reads the code and fails if a module reaches into another’s internals.",
  },
  {
    k: "PostGIS matching",
    v: "A plain distance formula cannot use an index, so radius search runs on PostGIS. Eligible providers are ranked by distance, then by how rarely they withdraw, and offered the job three at a time for 60 seconds each. Ratings are kept out of the ranking on purpose.",
  },
  {
    k: "A contract, not shared code",
    v: "The two apps and the dashboard share the backend’s OpenAPI contract instead of a common package. Each generates its types from the same file, and CI fails if a copy drifts.",
  },
  {
    k: "First accept wins",
    v: "When several providers see one job, PostgreSQL row locks decide: the first accept takes the booking and withdraws the other offers, and the second gets a clear “offer closed” answer. A test sends two accepts at once and expects exactly one winner.",
  },
];

const CHALLENGES: Note[] = [
  {
    k: "The ledger at scale",
    v: "With 100,000 seeded bookings, a provider’s earnings page scanned the whole transactions table. Rewritten as a lateral primary-key lookup, it went from 12.7 ms to 1.15 ms for the busiest provider (median, local benchmark).",
  },
  {
    k: "Retiring plain ID numbers",
    v: "National ID numbers moved to field-level encryption through an expand, backfill, verify and contract migration. Its last step refuses to run on a database that still holds a plain number.",
  },
  {
    k: "Hardening for launch",
    v: "Container scans with Trivy brought high-severity findings from 49 to 40. The rest, with no fix upstream, became exceptions with an expiry date, and the dashboard moved to a smaller Node 22 Alpine image.",
  },
];

const STEPS = [
  {
    n: "01",
    who: "Customer",
    title: "Request",
    body: "Choose a service, drop a pin, book now or schedule. The app shows the estimate before anything is confirmed.",
    shot: { id: "fx-customer-book", what: "Customer app, booking step. Local build, demo data." },
    device: "customer",
  },
  {
    n: "02",
    who: "Provider",
    title: "Accept",
    body: "Nearby verified providers get the job as an offer with a countdown. The first to accept takes it.",
    shot: {
      id: "fx-provider-offer",
      what: "Provider app, job offer with countdown. Local build, demo data.",
    },
    device: "provider",
  },
  {
    n: "03",
    who: "Operations",
    title: "Oversee",
    body: "The dashboard sees the same booking: who took it, where it stands, and what was paid.",
    shot: {
      id: "fx-admin-booking",
      what: "Operations dashboard, booking detail. Local build, demo data.",
    },
    device: "admin",
  },
] as const;

// Screens not already shown above. Captions follow media-src/fixmate/captures.json.
const GALLERY: GalleryItem[] = [
  {
    id: "fx-customer-home",
    kind: "phone",
    surface: "Customer",
    screen: "Home and service categories",
  },
  { id: "fx-customer-service", kind: "phone", surface: "Customer", screen: "Service detail" },
  {
    id: "fx-customer-booking",
    kind: "phone",
    surface: "Customer",
    screen: "Booking status, provider on the way",
  },
  {
    id: "fx-admin-queue",
    kind: "browser",
    surface: "Operations",
    screen: "Provider verification queue",
  },
  { id: "fx-provider-job", kind: "phone", surface: "Provider", screen: "Active job" },
  {
    id: "fx-provider-earnings",
    kind: "phone",
    surface: "Provider",
    screen: "Earnings and commission owed",
  },
  { id: "fx-admin-bookings", kind: "browser", surface: "Operations", screen: "All bookings" },
];

export default function FixMate() {
  const [step, setStep] = useState(0);
  const stepEls = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepEls.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <ShotsContext value={FX}>
      <article
        className="case"
        style={
          {
            "--room": "#100D0B",
            "--room-accent": "#E8590C",
            "--room-day": "#F7F1EC",
          } as CSSProperties
        }
      >
        <header className="case__hero wrap">
          <p className="case__crumb t-value">
            <Link to="/work" className="link" viewTransition>
              Work
            </Link>{" "}
            / {p.n} · {p.label}
          </p>
          <h1 className="t-display case__title" style={{ viewTransitionName: "fixmate-title" }}>
            FixMate
          </h1>
          <div className="case__intro">
            <p className="t-lead">
              Book a vetted home-service professional, follow them on the way, and pay when the job
              is done.
            </p>
            <p className="mine t-small text-2">
              <strong>My part.</strong> Sole engineer, from product plan to infrastructure: both
              apps, the dashboard, the backend and the code that defines its servers. Built with AI
              coding assistants under my direction and review.
            </p>
          </div>
          <div className="case__media">
            <FixMateTrio eager />
          </div>
        </header>

        <section className="case__flow band" aria-labelledby="flow-h">
          <div className="wrap">
            <RevealHeading id="flow-h" className="t-title case__flow-title">
              One booking, three surfaces.
            </RevealHeading>
            <div className="flow">
              <ol className="flow__steps">
                {STEPS.map((s, i) => (
                  <li
                    key={s.n}
                    ref={(el) => void (stepEls.current[i] = el)}
                    data-i={i}
                    className="flow__step"
                    data-active={step === i}
                  >
                    <p className="t-value">
                      {s.n} · {s.who}
                    </p>
                    <h3 className="t-chapter">{s.title}</h3>
                    <p className="t-body">{s.body}</p>
                    <div className="flow__inline">
                      {s.device === "admin" ? (
                        <Browser shotId={s.shot.id} what={s.shot.what} />
                      ) : (
                        <Phone shotId={s.shot.id} what={s.shot.what} />
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="flow__stage" data-step={step} aria-hidden="true">
                <Browser
                  className="flow__admin"
                  shotId={STEPS[2].shot.id}
                  what={STEPS[2].shot.what}
                />
                <Phone
                  className="flow__customer"
                  shotId={STEPS[0].shot.id}
                  what={STEPS[0].shot.what}
                />
                <Phone
                  className="flow__provider"
                  shotId={STEPS[1].shot.id}
                  what={STEPS[1].shot.what}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="band case__rec" aria-labelledby="rec-h">
          <div className="wrap case__rec-grid">
            <div className="case__rec-text">
              <p className="t-label">Recording</p>
              <RevealHeading id="rec-h" className="t-title">
                Watch a booking go in.
              </RevealHeading>
              <p className="t-body" data-reveal>
                Home, a service, the address, a short description, book. The app then starts looking
                for a provider. This is a screen recording of the customer app&rsquo;s web build
                running against the local backend; the taps and typing were scripted, the data is
                demo data.
              </p>
            </div>
            <PhoneVideo
              className="case__rec-phone"
              src="/media/fixmate/fx-customer-flow.mp4"
              poster="/media/fixmate/fx-customer-flow-poster.webp"
              label="Screen recording: a customer books a fan installation in the FixMate app, from the home screen to finding a provider."
            />
          </div>
        </section>

        <section className="case__screens" aria-labelledby="screens-h">
          <div className="wrap case__screens-head">
            <p className="t-label">Screens</p>
            <RevealHeading id="screens-h" className="t-title">
              Every screen here is a real capture.
            </RevealHeading>
            <p className="t-small text-2" data-reveal>
              Local builds of all four codebases, with demo data created through the real API. The
              apps ran as web builds, so map panels show their web fallback text.
            </p>
          </div>
          <ScreensGallery items={GALLERY} labelledBy="screens-h" />
        </section>

        <section className="paper band" aria-labelledby="arch-h">
          <div className="wrap case__arch">
            <div>
              <p className="t-label">Architecture</p>
              <RevealHeading id="arch-h" className="t-title">
                One backend, three clients.
              </RevealHeading>
              <p className="t-body" data-reveal style={{ marginTop: 24 }}>
                A single FastAPI service owns bookings, matching, payments and notifications.
                PostgreSQL is the record of everything and also the job queue; Redis carries live
                events to a WebSocket, and the apps fall back to polling only while it is down.
                Maps, SMS, push, storage and payments sit behind adapters, so the whole system runs
                locally with stand-ins.
              </p>
            </div>
            <figure className="arch" data-mask>
              <ArchitectureFigure />
              <figcaption className="t-small text-2">
                Redrawn and simplified. Yellow: built by me. Dashed: outside services, replaced by
                local stand-ins in development.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="band" aria-labelledby="facts-h">
          <div className="wrap case__facts">
            <div>
              <p className="t-label">Facts</p>
              <h2 id="facts-h" className="t-title">
                What is verified.
              </h2>
            </div>
            <dl className="spec">
              {FACTS.map(([k, v]) => (
                <div key={k} data-reveal>
                  <dt className="t-label">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Notes
          id="dec-h"
          label="Engineering decisions"
          title="Four choices, and why."
          items={DECISIONS}
        />
        <Notes
          id="chal-h"
          label="Challenges"
          title="What was hard, and what I did."
          intro="From the repositories’ own records: the decision log, the commits and the benchmarks kept beside them."
          items={CHALLENGES}
        />
        <NextProject p={p} />
      </article>
    </ShotsContext>
  );
}

function ArchitectureFigure() {
  const box = (
    x: number,
    y: number,
    w: number,
    label: string,
    sub: string,
    mine = true,
    dashed = false,
  ) => (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={56}
        fill={mine ? "#F5E133" : "none"}
        stroke="#0E1013"
        strokeWidth={mine ? 1.5 : 1}
        strokeDasharray={dashed ? "4 4" : undefined}
      />
      <text x={x + 12} y={y + 24} fontSize="14" fontWeight="600" fill="#0E1013">
        {label}
      </text>
      <text
        x={x + 12}
        y={y + 43}
        fontSize="11.5"
        fill="#4A505A"
        fontFamily="ui-monospace, monospace"
      >
        {sub}
      </text>
    </g>
  );
  const line = (d: string) => (
    <path d={d} fill="none" stroke="#0E1013" strokeWidth="1" markerEnd="url(#arr)" />
  );
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label="FixMate architecture: customer app, provider app and operations dashboard connect to one FastAPI backend, which uses PostgreSQL with PostGIS, Redis, and adapters for maps, SMS, payments and push notifications."
    >
      <defs>
        <marker
          id="arr"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M0 0 8 4 0 8z" fill="#0E1013" />
        </marker>
      </defs>
      {box(16, 16, 186, "Customer app", "Expo · React Native")}
      {box(227, 16, 186, "Provider app", "Expo · React Native")}
      {box(438, 16, 186, "Operations dashboard", "Next.js")}
      {line("M109 72 L240 156")}
      {line("M320 72 L320 156")}
      {line("M531 72 L400 156")}
      {box(176, 160, 288, "Backend API", "FastAPI · REST + WebSocket")}
      {box(176, 236, 288, "Matching and workers", "offers · notifications")}
      {line("M250 292 L160 324")}
      {line("M390 292 L480 324")}
      {box(16, 328, 250, "PostgreSQL + PostGIS", "records · job queue")}
      {box(374, 328, 250, "Redis", "live events · pub/sub")}
      <g opacity="0.9">
        {box(16, 160, 140, "Maps · SMS", "adapters", false, true)}
        {box(484, 160, 140, "Payments · Push", "adapters", false, true)}
      </g>
      {line("M176 188 L158 188")}
      {line("M464 188 L482 188")}
    </svg>
  );
}
