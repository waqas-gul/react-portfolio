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
import { Scope } from "~/components/Scope";
import { bySlug } from "~/content/projects";
import { BANDS } from "~/lib/signal";
import type { Route } from "./+types/zone-eeg-sdk";
import "~/styles/cases.css";

const p = bySlug("zone-eeg-sdk")!;

export const meta: Route.MetaFunction = () => [
  { title: "Zone EEG SDK · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: a developer tool. A four-channel synthetic trace, the SDK's public shape as a data
// path with packets moving through it, and the delivery pipeline as a run of checks. No code,
// algorithm or customer detail (company material).

const PATH = [
  { k: "Connect", body: "Finds both earbuds and holds one Bluetooth LE connection to each." },
  {
    k: "Decode",
    body: "Turns the earbuds’ packets into EEG samples, with battery, fit and signal quality.",
  },
  { k: "Measure", body: "Brain Load, Energy, Zone and State, and the share of each EEG band." },
  {
    k: "Stream",
    body: "Hands the data to the developer’s code, or to Lab Streaming Layer for research tools.",
  },
];

const RUNS = [
  { k: "Tests", d: "On every change · 257 test files" },
  { k: "Nightly performance run", d: "Scheduled" },
  { k: "Protected build", d: "Cython-compiled packages for Windows and macOS" },
  { k: "macOS installer", d: "Signed and notarised" },
  { k: "Package publishing", d: "To a private registry for customers" },
];

// From the repository's decision log and history, at a public level: no code, packet
// format, threshold or supplier.
const DECISIONS: Note[] = [
  {
    k: "Compiled, not source",
    v: "Customers receive Cython-compiled packages for Windows and macOS, never readable source, so the code they install does not expose the implementation.",
  },
  {
    k: "Lab Streaming Layer",
    v: "Researchers already record EEG and experiment markers together with Lab Streaming Layer tools, so the SDK streams to it instead of inventing a format of its own.",
  },
  {
    k: "A private registry",
    v: "Only packages that passed CI are published, to a private registry on AWS. Customers install with an activation key and need no AWS account, console or access keys.",
  },
];

const CHALLENGES: Note[] = [
  {
    k: "Testing without earbuds",
    v: "Most of the SDK talks to hardware. A fake Bluetooth radio, synthetic packets built from the device specification and recorded fixtures let the 257 test files run anywhere, including a CI job with no Bluetooth library at all.",
  },
  {
    k: "Shipping to the Mac",
    v: "Signing the macOS installer broke on a certificate chain that was printed but never checked, and signing could not run in CI for this repository. The release is now signed and notarised on a Mac.",
  },
];

export default function ZoneSdk() {
  return (
    <article
      className="case case--sdk"
      style={
        {
          "--room": "#07090B",
          "--room-accent": "#6FD3E6",
          "--room-day": "#EEF4F5",
          "--room-accent-day": "#0E7C8E",
        } as CSSProperties
      }
    >
      <CaseHero p={p} aside={<AlsoFromZone current="zone-eeg-sdk" />}>
        <figure className="sdk-hero" style={{ viewTransitionName: "zone-eeg-sdk-media" }}>
          <div className="sdk-hero__console">
            <div className="sdk-hero__bar t-value" aria-hidden="true">
              <span>stream · 4 channels</span>
              <span className="sdk-hero__rec">● synthetic</span>
            </div>
            <Scope
              seeds={[3, 7, 13, 17]}
              labels={["ch1", "ch2", "ch3", "ch4"]}
              seconds={3}
              colors={["#6FD3E6", "#6FD3E6", "#6FD3E6", "#6FD3E6"]}
              grid="rgba(111,211,230,0.08)"
              className="sdk-hero__scope"
              ariaLabel="Four synthetic EEG channels streaming."
            />
            <BandBars />
          </div>
          <figcaption className="t-value">
            Synthetic signal, generated in your browser. The SDK’s own reference app is not shown
            until MindTune approves a capture.
          </figcaption>
        </figure>
      </CaseHero>

      <section className="band sdk-path" aria-labelledby="path-h">
        <div className="wrap">
          <SectionHead
            label="The SDK’s shape"
            title="Earbud to your code, in four steps."
            id="path-h"
          />
          <ol className="datapath">
            {PATH.map((s, i) => (
              <li
                key={s.k}
                className="datapath__step"
                data-reveal
                style={{ "--delay": `${i * 90}ms` } as CSSProperties}
              >
                <span className="datapath__node" aria-hidden="true" />
                <p className="t-value">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="t-sub">{s.k}</h3>
                <p className="t-small text-2">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="datapath__wire" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="datapath__packet" style={{ "--i": i } as CSSProperties} />
            ))}
          </div>
          <p className="t-small text-2 sdk-path__ref">
            Alongside the library: a desktop reference app with live charts, and a terminal demo, so
            developers can see the SDK working before they write a line.
          </p>
        </div>
      </section>

      <section className="band sdk-ship" aria-labelledby="ship-h">
        <div className="wrap sdk-ship__grid">
          <SectionHead label="Delivery" title="Protected, signed, delivered." id="ship-h">
            <p className="t-body">
              The SDK ships as compiled packages, not source, for Python 3.12 to 3.14 on Windows 10
              and 11 and on Apple Silicon Macs. The macOS installer is signed and notarised by
              Apple, and customers install from a private package registry. Five automated workflows
              keep it that way.
            </p>
          </SectionHead>
          <Runs />
        </div>
      </section>

      <section className="band" aria-labelledby="own-h">
        <div className="wrap">
          <SectionHead label="Ownership" title="Primary author." id="own-h">
            <p className="t-body">
              I wrote most of the SDK and built the pipeline that compiles, tests and delivers it,
              working with AI coding assistants under my direction and review. Colleagues
              contributed fixes, among them the final step of the macOS signing.
            </p>
          </SectionHead>
          <Ownership
            id="sdk"
            mine={[
              "Dual-earbud connection and decoding",
              "Brain metrics and band percentages",
              "Lab Streaming Layer output",
              "The Qt reference app and the terminal demo",
              "Protected Windows and macOS packages and their installers",
              "Customer delivery and CI",
              "Tests that run without earbuds",
            ]}
          />
        </div>
      </section>

      <Notes
        id="dec-h"
        label="Engineering decisions"
        title="Three choices, and why."
        items={DECISIONS}
      />
      <Notes id="chal-h" label="Challenges" title="What was hard." items={CHALLENGES} />

      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}

/** Band shares that drift slowly (synthetic). */
function BandBars() {
  const [v, setV] = useState([0.42, 0.3, 0.78, 0.5, 0.18]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains("motion-ok")) return;
    let id = 0;
    let t = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(id);
      if (e?.isIntersecting)
        id = window.setInterval(() => {
          t += 0.35;
          setV(BANDS.map((_, i) => 0.45 + 0.35 * Math.sin(t * (0.5 + i * 0.17) + i * 1.7)));
        }, 700);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);
  return (
    <div ref={ref} className="bands" aria-hidden="true">
      {BANDS.map((b, i) => (
        <div key={b.id} className="bands__row" data-hi={i === 2}>
          <span className="t-value">{b.name}</span>
          <span className="bands__track">
            <span style={{ transform: `scaleX(${v[i]!.toFixed(3)})` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Five workflows tick through when the list comes into view. */
function Runs() {
  const ref = useRef<HTMLOListElement>(null);
  const [done, setDone] = useState(-1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!document.documentElement.classList.contains("motion-ok")) {
      setDone(RUNS.length);
      return;
    }
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        let i = 0;
        id = window.setInterval(() => {
          setDone(i++);
          if (i > RUNS.length) window.clearInterval(id);
        }, 380);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);
  return (
    <ol ref={ref} className="runs" aria-label="Automated workflows">
      {RUNS.map((r, i) => (
        <li
          key={r.k}
          className="runs__row"
          data-state={i < done ? "done" : i === done ? "run" : "wait"}
        >
          <span className="runs__mark" aria-hidden="true" />
          <span className="runs__k">{r.k}</span>
          <span className="t-value">{r.d}</span>
        </li>
      ))}
    </ol>
  );
}
