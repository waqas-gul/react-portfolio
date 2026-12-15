import type { CSSProperties } from "react";
import {
  CaseEnd,
  CaseHero,
  FeatureList,
  NextProject,
  Notes,
  SectionHead,
  type Note,
} from "~/components/CaseKit";
import { Browser, loadShots, Phone } from "~/components/Devices";
import { ScrubVideo } from "~/components/ScrubVideo";
import { bySlug } from "~/content/projects";
import type { Route } from "./+types/fmecc";
import "~/styles/cases.css";

const p = bySlug("fmecc")!;
// Captures of the client's live site, published with approval (14 December 2026).
const SHOTS = loadShots(
  import.meta.glob("../../media/fmecc.json", { eager: true, import: "default" }),
);
const VIDEO = SHOTS["fm-tower-poster"] ? "/media/fmecc/fm-tower.mp4" : null;

export const meta: Route.MetaFunction = () => [
  { title: "FMECC · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: scroll cinema. A recording of the site's tower sequence, scrubbed by this page's own
// scroll, so the reader builds the tower the way a visitor to the live site does.

// From the site's source: the scene driver, the device-tier check and the lite mode.
const DECISIONS: Note[] = [
  {
    k: "Scroll drives the scene",
    v: "GSAP ScrollTrigger turns the reader’s scroll into a progress value, and the 3D tower reads that value, smoothed, on every frame. Nothing plays by itself: stop scrolling and the build stops.",
  },
  {
    k: "Know the device first",
    v: "Before any 3D loads, the site sorts the device into a tier. Data saver, a 2G connection, four cores or fewer, or 4 GB of memory or less counts as low. The server-rendered page assumes low, so nothing heavy arrives before the check.",
  },
  {
    k: "A real lite mode",
    v: "On a low-tier device, without WebGL, or when the visitor asks for less motion, three.js is never downloaded. Each scene becomes a still poster with a text description; on the home page, a poster assembled in CSS.",
  },
  {
    k: "Cheaper in the middle",
    v: "Mid-tier devices get the same scenes for less work: a pixel ratio of 1.25 instead of 1.5, shadow maps at 1,024 pixels instead of 2,048, and lighter geometry.",
  },
];

export default function Fmecc() {
  const desktop = Object.keys(SHOTS)
    .filter((k) => /^fm-desktop-\d+$/.test(k))
    .sort();
  const mobile = Object.keys(SHOTS)
    .filter((k) => /^fm-mobile-\d+$/.test(k))
    .sort();
  return (
    <article
      className="case case--fmecc"
      style={
        {
          "--room": "#070B12",
          "--room-accent": "#3B82F6",
          "--room-day": "#EEF2F9",
        } as CSSProperties
      }
    >
      <CaseHero p={p}>
        <div className="fm-hero" style={{ viewTransitionName: "fmecc-media" }}>
          <Browser
            shotId={desktop[0] ?? "fm-desktop-01"}
            what="FMECC home page, first screen"
            shots={SHOTS}
            url="fmecc.netlify.app"
            className="fm-hero__browser"
            eager
          />
          <Phone
            shotId={mobile[0] ?? "fm-mobile-01"}
            what="FMECC on a phone"
            shots={SHOTS}
            className="fm-hero__phone"
          />
        </div>
      </CaseHero>

      {VIDEO ? (
        <ScrubVideo
          src={VIDEO}
          poster={SHOTS["fm-tower-poster"]!.fallback}
          label="Screen recording of the FMECC telecom tower page: a 3D tower assembles as the page scrolls."
          caption="Recorded frame by frame while scrolling the live site’s telecom tower page. Scroll here to build the tower."
        />
      ) : null}

      <section className="band" aria-labelledby="how-h">
        <div className="wrap">
          <SectionHead label="The site" title="Scroll as the construction schedule." id="how-h">
            <p className="t-body">
              The client works in building construction, telecom tower rollout, security systems and
              hydraulic parking bollards. The site shows that work as 3D scenes driven by scrolling,
              and switches to a lighter version on older phones. Each showcase scene is labelled on
              the site as an illustrative model, not a completed project.
            </p>
          </SectionHead>
          {desktop.length > 1 && (
            <ol className="fm-strip">
              {desktop.slice(1).map((id, i) => (
                <li key={id} data-reveal style={{ "--delay": `${i * 80}ms` } as CSSProperties}>
                  <Browser
                    shotId={id}
                    what="FMECC page section"
                    shots={SHOTS}
                    url="fmecc.netlify.app"
                  />
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {mobile.length > 1 && (
        <section className="band fm-mobile" aria-labelledby="mob-h">
          <div className="wrap">
            <SectionHead label="On a phone" title="The same build, lighter." id="mob-h" />
            <div className="fm-phones">
              {mobile.slice(1).map((id) => (
                <Phone key={id} shotId={id} what="FMECC on a phone" shots={SHOTS} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="band" aria-labelledby="feat-h">
        <div className="wrap bd-feat">
          <div>
            <p className="t-label">Features</p>
            <h2 id="feat-h" className="t-title">
              What the site does.
            </h2>
          </div>
          <FeatureList items={p.features} />
        </div>
      </section>

      <Notes
        id="dec-h"
        label="Engineering decisions"
        title="Heavy where it can be, light where it must be."
        items={DECISIONS}
      />

      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}
