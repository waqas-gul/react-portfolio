import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AlsoFromZone } from "~/components/AlsoFromZone";
import {
  CaseEnd,
  CaseHero,
  NextProject,
  Notes,
  Ownership,
  SectionHead,
  type Note,
} from "~/components/CaseKit";
import { loadShots, ShotsContext } from "~/components/Devices";
import { RevealHeading } from "~/components/RevealHeading";
import { Scope } from "~/components/Scope";
import { ScreensGallery, type GalleryItem } from "~/components/ScreensGallery";
import { bySlug } from "~/content/projects";
import { useMotion } from "~/lib/motion";
import type { Route } from "./+types/zone";
import "~/styles/cases.css";

const p = bySlug("zone")!;
// The App Store listing's screenshots, published by Zone Intelligence Inc. and shown with
// MindTune's approval (14 December 2026).
const SHOTS = loadShots(
  import.meta.glob("../../media/zone.json", { eager: true, import: "default" }),
);
const STORE: GalleryItem[] = [
  { id: "zone-store-01", kind: "image", surface: "Focus", screen: "Brain state and Brain Energy" },
  { id: "zone-store-02", kind: "image", surface: "Sense", screen: "Brain states through the day" },
  {
    id: "zone-store-03",
    kind: "image",
    surface: "Capture",
    screen: "A spoken note to the AI coach",
  },
  { id: "zone-store-04", kind: "image", surface: "Plan", screen: "Today’s tasks, by energy cost" },
  { id: "zone-store-05", kind: "image", surface: "Flow", screen: "The next task, matched" },
  { id: "zone-store-06", kind: "image", surface: "Adapt", screen: "A warning before overload" },
  { id: "zone-store-07", kind: "image", surface: "Adapt", screen: "Five brain states" },
];

export const meta: Route.MetaFunction = () => [
  { title: "Zone · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: a recording, annotated by scroll. A synthetic two-ear trace runs across the screen
// and the app's four moments are markers on its timeline; the store listing's own screenshots
// follow the ownership split.

const MOMENTS = [
  {
    t: 2,
    k: "Pair",
    title: "Two earbuds, one connection.",
    body: "The app finds both earbuds over Bluetooth, connects to each, and reconnects on its own later.",
  },
  {
    t: 6,
    k: "Fit",
    title: "A fit check before anything is measured.",
    body: "Contact is checked in each ear, so a poor fit is fixed before it becomes poor data.",
  },
  {
    t: 10,
    k: "Live",
    title: "Brain waves, live.",
    body: "Once the signal is clean, the app shows it as it arrives.",
  },
  {
    t: 14,
    k: "Scores",
    title: "Readings become guidance.",
    body: "Brain Energy and Brain Load scores, and a Brain Profile built during onboarding.",
  },
];
const SPAN = 18;

// From my code, design notes and fixes in the app's history, at a public level: no code, packet
// format, threshold or supplier.
const DECISIONS: Note[] = [
  {
    k: "Skia for the live view",
    v: "The first brain-wave view rebuilt about a thousand SVG strings a frame, sixty times a second, and the phone parsed every one; the UI thread stalled. On phones the view is now drawn with Skia; the web build keeps SVG.",
  },
  {
    k: "Reconnect without asking",
    v: "At sign-in and whenever the app comes back to the foreground, it reconnects on its own: saved earbuds first, checked before use, then a fresh scan, and only one attempt at a time.",
  },
  {
    k: "EEG waits for the server",
    v: "A task’s EEG stays on the phone until the server has it, so a weak connection delays the upload instead of losing it.",
  },
];

const CHALLENGES: Note[] = [
  {
    k: "No earbuds with Location off",
    v: "On Android, scans were silently paused while Location was off, so the app found no earbuds and gave no reason. I traced the cause and fixed it.",
  },
  {
    k: "One wrong constant",
    v: "A single wrong constant made every Android connection ask for low-power mode. I found it and corrected it.",
  },
  {
    k: "A tap lost to a reconnect",
    v: "A tap on Connect could be swallowed by the background reconnect. The tap now takes that attempt over.",
  },
  {
    k: "A drop mid-activity",
    v: "When an earbud dropped during an activity, the app now recovers, including the data that used to be rejected after the reconnect.",
  },
];

export default function Zone() {
  return (
    <article
      className="case case--zone"
      style={
        {
          "--room": "#0D0C0B",
          "--room-accent": "#E9EAED",
          "--room-day": "#F4F2EF",
          "--room-accent-day": "#0E1013",
        } as CSSProperties
      }
    >
      <CaseHero p={p} aside={<AlsoFromZone current="zone" />}>
        <figure className="zone-hero" style={{ viewTransitionName: "zone-media" }}>
          <Scope
            seeds={[11, 29]}
            labels={["L", "R"]}
            seconds={4}
            className="zone-hero__scope"
            ariaLabel="Two synthetic brain-wave traces, one per earbud, streaming left to right."
          />
          <figcaption className="t-value">
            Synthetic signal, generated in your browser. Not a recording, and not the Zone app.
          </figcaption>
        </figure>
        <div className="zone-stores">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} className="btn" target="_blank" rel="noreferrer">
              {l.label}{" "}
              <span className="arr" aria-hidden="true">
                ↗
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      </CaseHero>

      <Recording />

      <section className="band zone-own" aria-labelledby="own-h">
        <div className="wrap">
          <SectionHead label="Ownership" title="A team product. This is my part of it." id="own-h">
            <p className="t-body">
              Zone is built by a team at MindTune Innovations and published by Zone Intelligence
              Inc. I’m one of the engineers on the mobile app: most of its Bluetooth connection code
              and the fit check are mine, and onboarding is my largest area. I also built features
              in the backend and the customer portal, and worked on the product’s website,
              wear.zone.
            </p>
          </SectionHead>
          <Ownership
            id="zone"
            mine={[
              "Bluetooth pairing, automatic reconnection and the fit check",
              "The live brain-wave view, drawn with Skia",
              "Guided onboarding that builds the Brain Profile",
              "Brain Energy and Brain Load charts, tasks, and features for the AI coach",
              "Backend: email and Apple sign-in, Brain Profile and EEG endpoints, task scheduling, firmware-update endpoints",
              "Customer portal: Google and Apple sign-in, email verification, notifications",
              "Work on the product website, wear.zone",
            ]}
            theirs={[
              "Hardware and firmware",
              "Signal-processing models",
              "Keeping the stream alive in the Android background",
              "Most backend services",
              "Checkout, billing and shipping",
              "Admin tooling",
            ]}
          />
        </div>
      </section>

      <ShotsContext value={SHOTS}>
        <section className="case__screens zone-store" aria-labelledby="img-h">
          <div className="wrap case__screens-head">
            <p className="t-label">In the stores</p>
            <RevealHeading id="img-h" className="t-title">
              Zone, as its App Store listing shows it.
            </RevealHeading>
            <p className="t-small text-2" data-reveal>
              The listing’s own screenshots, published by Zone Intelligence Inc. The design and the
              images are the company’s; my parts of the app are listed above.
            </p>
          </div>
          <ScreensGallery items={STORE} labelledBy="img-h" />
        </section>
      </ShotsContext>

      <Notes
        id="dec-h"
        label="Engineering decisions"
        title="Three choices, and why."
        items={DECISIONS}
      />
      <Notes
        id="chal-h"
        label="Challenges"
        title="Bluetooth bugs I tracked down."
        items={CHALLENGES}
      />

      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}

/** The four moments of the app as markers on a scrolling synthetic recording. */
function Recording() {
  const { allowed } = useMotion();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [moment, setMoment] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      progress.current = p;
      const t = p * SPAN;
      let m = 0;
      MOMENTS.forEach((x, i) => t >= x.t - 1.6 && (m = i));
      setMoment(m);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Before pairing: near-flat noise; after the fit check, the full signal.
  const gain = (t: number) => (t < MOMENTS[0]!.t ? 0.08 : t < MOMENTS[1]!.t ? 0.4 : 1);

  return (
    <section
      ref={section}
      className="zone-rec"
      data-motion={allowed ? "on" : "off"}
      aria-labelledby="rec-h"
    >
      <div className="zone-rec__sticky">
        <div className="wrap zone-rec__head">
          <p className="t-label">What the app does</p>
          <h2 id="rec-h" className="t-title">
            Four moments, one recording.
          </h2>
        </div>
        <div className="zone-rec__scope">
          <Scope
            seeds={[11, 29]}
            labels={["L", "R"]}
            seconds={6}
            time={allowed ? () => progress.current * SPAN - 3 : undefined}
            gain={allowed ? gain : undefined}
            ariaLabel="A synthetic recording that starts flat, then shows two clean brain-wave traces."
          />
          <span className="zone-rec__playhead" aria-hidden="true" />
        </div>
        <ol className="wrap zone-rec__moments">
          {MOMENTS.map((m, i) => (
            <li key={m.k} data-on={!allowed || moment === i} data-past={allowed && i < moment}>
              <p className="t-value">
                {String(i + 1).padStart(2, "0")} · {m.k}
              </p>
              <h3 className="t-sub">{m.title}</h3>
              <p className="t-small text-2">{m.body}</p>
            </li>
          ))}
        </ol>
        <p className="wrap t-value zone-rec__note">
          Synthetic signal. The four moments are described from the app’s code and its store
          listings.
        </p>
      </div>
    </section>
  );
}
