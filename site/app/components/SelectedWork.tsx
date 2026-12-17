import type { PointerEvent, ReactNode } from "react";
import { Link } from "react-router";
import { bySlug, PROJECTS, STATUS_MARK, workPath, type Project } from "~/content/projects";
import { AppWindow, Browser, loadShots, Phone, Sheet, ShotsContext } from "./Devices";
import { FixMateTrio } from "./FixMateTrio";
import { MagneticLink } from "./Magnetic";
import { RevealHeading } from "./RevealHeading";
import { Scope } from "./Scope";

// Selected work: the eight case studies as five chapters, each composed differently, so the work
// reads as products rather than a grid of cards. Real captures where they exist; labelled slots
// where a capture is missing; a synthetic signal for the Zone studies.
//
// Each chapter's picture is a scene: its screens are layers standing at their own depth, turning to
// face the reader as the chapter scrolls in. The poses and the turning are CSS ("Scenes" in
// site.css); the only script is the lean toward a mouse, below.

// Only the captures this page shows (written by scripts/media.mjs), not every project's full list.
const HOME = loadShots(import.meta.glob("../media/home*.json", { eager: true, import: "default" }));
// Client websites: captures of their live sites.
const PAIR_SHOT: Record<string, string> = {
  beautypick: "bp-en-desktop-01",
  fmecc: "fm-desktop-01",
};

const zone = bySlug("zone")!;
const sdk = bySlug("zone-eeg-sdk")!;
const coga = bySlug("zone-cognitive-assessment")!;
const fixmate = bySlug("fixmate")!;
const rms = bySlug("restaurant-management-system")!;
const buildora = bySlug("buildora")!;
const bp = bySlug("beautypick")!;
const fm = bySlug("fmecc")!;

const ZONE_PARTS = [
  { p: zone, part: "The app", role: "One of the app’s engineers" },
  { p: sdk, part: "The SDK", role: "Primary author" },
  { p: coga, part: "The research tool", role: "Sole author" },
];

function Scene({
  name,
  className = "",
  reveal,
  children,
}: {
  name: string;
  className?: string;
  reveal?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`scene ${className}`} data-scene={name} data-reveal={reveal ? "" : undefined}>
      <div className="scene__tilt">{children}</div>
    </div>
  );
}

// The scene under a mouse leans toward it: CSS turns --tx and --ty (-1 to 1) into a small rotation.
let leaning: HTMLElement | null = null;
function lean(e: PointerEvent) {
  const scene =
    e.pointerType === "mouse" ? (e.target as Element).closest<HTMLElement>(".scene") : null;
  if (leaning !== scene) leaning?.removeAttribute("style");
  leaning = scene;
  if (!scene) return;
  const r = scene.getBoundingClientRect();
  scene.style.setProperty("--tx", `${((e.clientX - r.left) / r.width) * 2 - 1}`);
  scene.style.setProperty("--ty", `${((e.clientY - r.top) / r.height) * 2 - 1}`);
}

function Meta({ n, p, label }: { n: string; p: Project; label?: string }) {
  return (
    <div className="chapter__meta" data-reveal>
      <p className="t-value">
        {n} · {label ?? p.label}
      </p>
      <span className="status" data-s={STATUS_MARK[p.status]}>
        {p.statusLabel}
      </span>
    </div>
  );
}

function Title({ p, id }: { p: Project; id: string }) {
  return (
    <h3
      id={id}
      className={"t-chapter chapter__title" + (p.name.length > 14 ? " chapter__title--long" : "")}
    >
      <Link to={workPath(p)} viewTransition>
        <span style={{ viewTransitionName: `${p.slug}-title` }}>{p.name}</span>
      </Link>
    </h3>
  );
}

function Open({ p, label = "Open the case study" }: { p: Project; label?: string }) {
  return (
    <MagneticLink to={workPath(p)} className="btn" viewTransition>
      {label}{" "}
      <span className="arr" aria-hidden>
        →
      </span>
    </MagneticLink>
  );
}

export function SelectedWork() {
  return (
    <section
      id="work"
      className="work band"
      aria-labelledby="work-h"
      onPointerMove={lean}
      onPointerLeave={lean}
    >
      <div className="wrap">
        <header className="work__head">
          <p className="t-label">Selected work</p>
          <RevealHeading id="work-h" className="t-title">
            Products, end to end.
          </RevealHeading>
          <p className="t-lead" data-reveal>
            Eight case studies: my own products, software for clients, and my part of a company’s
            product. Each one says whose work it is.
          </p>
        </header>

        {/* 01–03 · Zone: one engagement, three roles. */}
        <article className="chapter chapter--zone" aria-labelledby="ch-zone">
          <Meta n="01–03" p={zone} label="Company product · MindTune Innovations" />
          <div className="chapter__grid">
            <div className="chapter__text">
              <Title p={zone} id="ch-zone" />
              <p className="t-lead" data-reveal>
                Earbuds that read brain activity. I worked on three parts of the product, in three
                different roles.
              </p>
            </div>
            <Scene name="zone" className="chapter__media" reveal>
              <div className="zone-card scene__layer">
                <figure className="zone-card__scope">
                  <Scope
                    seeds={[11, 29]}
                    labels={["L", "R"]}
                    seconds={4}
                    ariaLabel="Two synthetic brain-wave traces, one per earbud."
                  />
                  <figcaption className="t-value">
                    Synthetic signal, generated in your browser. Not a recording.
                  </figcaption>
                </figure>
                <ol className="zone-card__parts">
                  {ZONE_PARTS.map(({ p, part, role }) => (
                    <li key={p.slug} className="scene__layer">
                      <Link to={workPath(p)} className="zone-card__link" viewTransition>
                        <span className="t-value">{p.n}</span>
                        <span className="zone-card__name">
                          <span
                            style={
                              p.slug === "zone"
                                ? undefined
                                : { viewTransitionName: `${p.slug}-title` }
                            }
                          >
                            {p.name}
                          </span>
                          <span className="zone-card__part t-small">{part}</span>
                        </span>
                        <span className="zone-card__role t-value">{role}</span>
                        <span className="zone-card__arr" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </Scene>
          </div>
        </article>

        {/* 04 · FixMate: the dashboard behind, the two apps floating in front of it. */}
        <article className="chapter chapter--fixmate" aria-labelledby="ch-fx">
          <Meta n={fixmate.n} p={fixmate} />
          <div className="chapter__grid">
            <div className="chapter__text">
              <Title p={fixmate} id="ch-fx" />
              <p className="t-lead" data-reveal>
                Home services on demand. Two apps, an operations dashboard and the backend that
                matches them.
              </p>
              <p className="mine t-small text-2" data-reveal>
                <strong>My part.</strong> {fixmate.role}
              </p>
              <Open p={fixmate} />
            </div>
            <Scene name="fixmate" className="chapter__media">
              <ShotsContext value={HOME}>
                <FixMateTrio depth />
              </ShotsContext>
            </Scene>
          </div>
        </article>

        {/* 05 · RMS: the admin window leaning back, the staff phone floating in front of it. */}
        <article className="chapter chapter--rms" aria-labelledby="ch-rms">
          <Meta n={rms.n} p={rms} />
          <div className="chapter__grid chapter__grid--flip">
            <div className="chapter__text">
              <Title p={rms} id="ch-rms" />
              <p className="t-lead" data-reveal>
                {rms.line}
              </p>
              <p className="mine t-small text-2" data-reveal>
                <strong>My part.</strong> {rms.role}
              </p>
              <Open p={rms} />
            </div>
            <Scene name="rms" className="chapter__media" reveal>
              <div className="rms-duo">
                <AppWindow
                  className="rms-duo__win scene__layer"
                  shotId="rms-admin-02"
                  what="Admin app. Local build, demo restaurant."
                  shots={HOME}
                  title="RMS · Orders monitor"
                  sizes="(min-width: 1100px) 46vw, 92vw"
                />
                <Phone
                  os="android"
                  className="rms-duo__phone scene__layer"
                  shotId="rms-staff-07"
                  what="Staff app. Local build, demo restaurant."
                  shots={HOME}
                  sizes="(min-width: 1100px) 12vw, 30vw"
                />
              </div>
            </Scene>
          </div>
        </article>

        {/* 06 · Buildora: on paper, like the documents it prints; the quotation lifts off the window. */}
        <article className="chapter chapter--buildora" aria-labelledby="ch-bd">
          <Meta n={buildora.n} p={buildora} />
          <div className="bd-card paper">
            <div className="chapter__grid">
              <div className="chapter__text">
                <Title p={buildora} id="ch-bd" />
                <p className="t-lead" data-reveal>
                  {buildora.line}
                </p>
                <p className="mine t-small text-2" data-reveal>
                  <strong>My part.</strong> {buildora.role}
                </p>
                <Open p={buildora} />
              </div>
              <Scene name="buildora" className="chapter__media" reveal>
                <div className="bd-card__media">
                  <AppWindow
                    className="bd-card__win scene__layer"
                    shotId="bd-dashboard"
                    what="Dashboard. Local build, fictional demo company."
                    shots={HOME}
                    title="Buildora · Dashboard"
                    sizes="(min-width: 1100px) 44vw, 88vw"
                  />
                  <Sheet
                    className="bd-card__sheet scene__layer"
                    shotId="bd-quotation"
                    what="Quotation, printed"
                    shots={HOME}
                    sizes="(min-width: 1100px) 16vw, 40vw"
                  />
                </div>
              </Scene>
            </div>
            <p className="t-value bd-card__note">
              Local build with a fictional company. No client data.
            </p>
          </div>
        </article>

        {/* 07, 08 · Two client websites, leaning toward each other like an open book. */}
        <div className="chapter-pair">
          {[bp, fm].map((p) => (
            <article
              key={p.slug}
              className="pair-card"
              aria-labelledby={`ch-${p.slug}`}
              data-reveal
            >
              <Link
                to={workPath(p)}
                className="pair-card__media scene"
                data-scene={p.slug}
                viewTransition
                tabIndex={-1}
                aria-hidden="true"
              >
                <span className="scene__tilt">
                  <Browser
                    className="scene__layer"
                    shotId={PAIR_SHOT[p.slug]!}
                    what={`${p.name}, home page`}
                    shots={HOME}
                    url={p.slug === "fmecc" ? "fmecc.netlify.app" : "beautypick.online"}
                    sizes="(min-width: 1100px) 44vw, 92vw"
                  />
                </span>
              </Link>
              <div className="chapter__meta">
                <p className="t-value">
                  {p.n} · {p.label}
                </p>
                <span className="status" data-s={STATUS_MARK[p.status]}>
                  {p.statusLabel}
                </span>
              </div>
              <h3 id={`ch-${p.slug}`} className="t-title pair-card__title">
                <Link to={workPath(p)} viewTransition>
                  <span style={{ viewTransitionName: `${p.slug}-title` }}>{p.name}</span>{" "}
                  <span className="pair-card__arr" aria-hidden="true">
                    →
                  </span>
                </Link>
              </h3>
              <p className="t-small text-2">{p.line}</p>
            </article>
          ))}
        </div>

        <div className="work__more" data-reveal>
          <p className="t-sub">
            {PROJECTS.length - 8} more projects, from shop software to company websites.
          </p>
          <MagneticLink to="/work" className="btn btn-primary" viewTransition>
            All {PROJECTS.length} projects{" "}
            <span className="arr" aria-hidden>
              →
            </span>
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}
