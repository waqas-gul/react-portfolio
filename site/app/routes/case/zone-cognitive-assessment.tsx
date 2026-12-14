import { useEffect, useState, type CSSProperties } from "react";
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
import { bySlug } from "~/content/projects";
import { useMotion } from "~/lib/motion";
import { makeChannel, tracePath } from "~/lib/signal";
import type { Route } from "./+types/zone-cognitive-assessment";
import "~/styles/cases.css";

const p = bySlug("zone-cognitive-assessment")!;

export const meta: Route.MetaFunction = () => [
  { title: "Zone Cognitive Assessment · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: a calm paper lab. The session as a timeline over a synthetic trace with event
// markers, then a specimen sheet of the task types (illustrations, not the app's screens), then
// what happens when an earbud drops. No participant data in any form.

const SESSION = [
  "Consent",
  "Details",
  "Check-in",
  "Device check",
  "Stroop",
  "Flanker",
  "N-back",
  "Maths",
  "Reaction",
  "Rest",
  "Questionnaire",
  "Export",
];

// From the code and its history, at a public level: no code, data or study detail.
const DECISIONS: Note[] = [
  {
    k: "Bluetooth in Python",
    v: "The Electron app hands Bluetooth to a Python process built on Bleak, because the Node Bluetooth libraries proved unreliable on Windows.",
  },
  {
    k: "The earbuds keep time",
    v: "EEG timing comes from the earbuds’ own sample counter, which also pairs the left and right ears sample by sample. Task markers carry the computer’s time from the moment the screen changes and are lined up from the start of the session, so every stimulus and response can be placed on the recording.",
  },
  {
    k: "A drop pauses the task",
    v: "If an earbud drops mid-task, the data so far is saved, the task pauses at the next trial and a disconnect marker goes into the recording. The operator reconnects, then resumes the same session or skips the task, so a gap in the signal is never mistaken for a reading.",
  },
  {
    k: "Released like a product",
    v: "The backend runs in Docker on AWS, with its infrastructure written in Terraform, and GitHub Actions releases it to staging and production.",
  },
];

const TRACE = makeChannel(41, [0.6, 0.5, 0.9, 0.5, 0.15]);
const TRACE_D = tracePath(TRACE, { w: 1200, h: 120, seconds: 14, step: 3 });

export default function CognitiveAssessment() {
  return (
    <article
      className="case case--coga paper"
      style={{ "--room": "#F2F3F4", "--room-accent": "#0E1013" } as CSSProperties}
    >
      <CaseHero p={p} aside={<AlsoFromZone current="zone-cognitive-assessment" />}>
        <figure
          className="session"
          style={{ viewTransitionName: "zone-cognitive-assessment-media" }}
        >
          <ol className="session__steps" aria-label="Session order">
            {SESSION.map((s, i) => (
              <li key={s} style={{ "--i": i } as CSSProperties} data-task={i >= 4 && i <= 9}>
                <span className="t-value">{String(i + 1).padStart(2, "0")}</span>
                <span className="session__name">{s}</span>
              </li>
            ))}
          </ol>
          <svg
            className="session__trace"
            viewBox="0 0 1200 150"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d={TRACE_D}
              transform="translate(0 10)"
              fill="none"
              stroke="#0E1013"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              opacity="0.75"
            />
            {SESSION.map((_, i) => (
              <line
                key={i}
                x1={(i / SESSION.length) * 1200}
                x2={(i / SESSION.length) * 1200}
                y1="0"
                y2="150"
                stroke="#0E1013"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                opacity={i >= 4 && i <= 9 ? 0.7 : 0.25}
                strokeDasharray="3 4"
              />
            ))}
          </svg>
          <span className="session__cursor" aria-hidden="true" />
          <figcaption className="t-value">
            Session order from the CV. Synthetic signal; dashed lines mark where the app writes
            event markers.
          </figcaption>
        </figure>
      </CaseHero>

      <section className="band coga-tasks" aria-labelledby="tasks-h">
        <div className="wrap">
          <SectionHead
            label="The task battery"
            title="Six kinds of attention, on a timer."
            id="tasks-h"
          >
            <p className="t-body">
              Each task runs for a set time, with audio cues, while the app records EEG and marks
              every stimulus and response. The drawings below show what each task type asks of a
              participant. They are illustrations made for this page, not the app’s screens.
            </p>
          </SectionHead>
          <Specimens />
        </div>
      </section>

      <section className="band coga-drop" aria-labelledby="drop-h">
        <div className="wrap coga-drop__grid">
          <SectionHead
            label="Live EEG"
            title="When an earbud drops, the session holds."
            id="drop-h"
          >
            <p className="t-body">
              Before a session, the app checks electrode contact and battery in both ears, and the
              brain waves stay on screen throughout. If an earbud drops mid-task, the task pauses
              and the recording is marked; the operator reconnects the earbud, then resumes or skips
              the task.
            </p>
          </SectionHead>
          <DropFigure />
        </div>
      </section>

      <section className="band" aria-labelledby="own-h">
        <div className="wrap">
          <SectionHead label="Ownership" title="Built alone, end to end." id="own-h">
            <p className="t-body">
              Zone’s research team needed clean EEG recordings tied to exactly what a participant
              was doing. I built the desktop app that runs the session, the backend that stores it
              and the deployment behind both, and I have carried it from the first version to the
              one in use now.
            </p>
          </SectionHead>
          <Ownership
            id="coga"
            mine={[
              "The Electron desktop app",
              "The task battery, with audio cues and response markers",
              "Live EEG with contact and battery checks, and a safe pause when an earbud drops",
              "The FastAPI backend and storage",
              "Export for the machine-learning team",
              "Staging and production releases",
            ]}
          />
        </div>
      </section>

      <Notes
        id="dec-h"
        label="Engineering decisions"
        title="Four choices, and why."
        items={DECISIONS}
      />

      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}

const COLORS = [
  ["RED", "#1D4ED8"],
  ["BLUE", "#15803D"],
  ["GREEN", "#B91C1C"],
  ["BLUE", "#1D4ED8"],
] as const;
const FLANKERS = ["<<<<<", "<<><<", ">>>>>", ">><>>"];
const LETTERS = ["K", "R", "K", "T", "T", "M"];
const SUMS = ["17 + 26", "43 − 18", "9 × 7", "64 ÷ 8"];

/** Task-type illustrations that cycle slowly when motion is allowed. */
function Specimens() {
  const { allowed } = useMotion();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!allowed) return;
    const id = window.setInterval(() => setK((x) => x + 1), 1400);
    return () => window.clearInterval(id);
  }, [allowed]);
  const c = COLORS[k % COLORS.length]!;
  return (
    <ol className="specimens">
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__word" style={{ color: c[1] }}>
            {c[0]}
          </span>
        </div>
        <h3 className="t-h4">Stroop</h3>
        <p className="t-small text-2">Name the ink colour, not the word.</p>
      </li>
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__mono">{FLANKERS[k % FLANKERS.length]}</span>
        </div>
        <h3 className="t-h4">Flanker</h3>
        <p className="t-small text-2">Answer for the middle arrow only.</p>
      </li>
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__mono" data-match={LETTERS[k % 6] === LETTERS[(k + 4) % 6]}>
            {LETTERS[k % LETTERS.length]}
          </span>
        </div>
        <h3 className="t-h4">N-back</h3>
        <p className="t-small text-2">Does this letter match the one shown earlier?</p>
      </li>
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__mono">{SUMS[k % SUMS.length]}</span>
        </div>
        <h3 className="t-h4">Mental maths</h3>
        <p className="t-small text-2">Solve it in your head, against the clock.</p>
      </li>
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__dot" data-on={k % 3 === 2} />
        </div>
        <h3 className="t-h4">Reaction time</h3>
        <p className="t-small text-2">Respond the moment the target appears.</p>
      </li>
      <li className="specimen">
        <div className="specimen__stim" aria-hidden="true">
          <span className="specimen__breath" />
        </div>
        <h3 className="t-h4">Rest and relaxation</h3>
        <p className="t-small text-2">Eyes closed, breathing, recorded as a baseline.</p>
      </li>
    </ol>
  );
}

const DROP = makeChannel(57, [0.5, 0.45, 1, 0.42, 0.16]);

function DropFigure() {
  // Signal, a gap where the bud drops, a marker, then signal again.
  const a = tracePath(DROP, { w: 300, h: 90, seconds: 3, step: 3 });
  const b = tracePath(DROP, { w: 260, h: 90, seconds: 2.6, t0: 4.4, step: 3 });
  return (
    <figure className="dropfig">
      <svg
        viewBox="0 0 640 180"
        role="img"
        aria-label="Diagram: a synthetic signal stops when an earbud disconnects; the task pauses and a marker is written, and recording resumes once the operator reconnects the earbud."
      >
        <path d={a} transform="translate(0 40)" fill="none" stroke="#0E1013" strokeWidth="1.3" />
        <path d="M300 85 H380" stroke="#0E1013" strokeWidth="1.3" strokeDasharray="2 5" />
        <rect x="300" y="20" width="80" height="130" fill="#F5E133" opacity="0.55" />
        <text
          x="340"
          y="16"
          textAnchor="middle"
          fontSize="11"
          fill="#0E1013"
          fontFamily="ui-monospace,monospace"
        >
          paused · marked
        </text>
        <path d={b} transform="translate(380 40)" fill="none" stroke="#0E1013" strokeWidth="1.3" />
        <text x="0" y="172" fontSize="11" fill="#4A505A" fontFamily="ui-monospace,monospace">
          connected
        </text>
        <text x="300" y="172" fontSize="11" fill="#4A505A" fontFamily="ui-monospace,monospace">
          bud drops
        </text>
        <text x="390" y="172" fontSize="11" fill="#4A505A" fontFamily="ui-monospace,monospace">
          operator reconnects · resumes
        </text>
      </svg>
      <figcaption className="t-value">Diagram with a synthetic signal.</figcaption>
    </figure>
  );
}
