import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  CaseEnd,
  CaseHero,
  FeatureList,
  NextProject,
  Notes,
  Ownership,
  SectionHead,
  type Note,
} from "~/components/CaseKit";
import { AppWindow, loadShots, Phone } from "~/components/Devices";
import { bySlug } from "~/content/projects";
import { useMotion } from "~/lib/motion";
import type { Route } from "./+types/rms";
import "~/styles/cases.css";

const p = bySlug("restaurant-management-system")!;
const SHOTS = loadShots(
  import.meta.glob("../../media/rms.json", { eager: true, import: "default" }),
);

export const meta: Route.MetaFunction = () => [
  { title: "Restaurant Management System · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: a relay. One real order (0015, table T4) followed across the two apps, with the
// server between them drawn as a live wire. Then the counter PC's other screens as a wall, and the
// system's shape. Every screen is a capture of a local build with a fictional demo restaurant.

type Dir = "idle" | "out" | "in";
const STEPS: {
  k: string;
  title: string;
  body: string;
  phone: string;
  win: string;
  dir: Dir;
  focus: "phone" | "win";
}[] = [
  {
    k: "Table",
    title: "Table T4, three guests.",
    body: "A waiter starts the order on an Android phone and picks the table.",
    phone: "rms-staff-03",
    win: "rms-admin-07",
    dir: "idle",
    focus: "phone",
  },
  {
    k: "Order",
    title: "Extra cheese, noted.",
    body: "Item options and add-ons are chosen on the phone, line by line.",
    phone: "rms-staff-04",
    win: "rms-admin-07",
    dir: "idle",
    focus: "phone",
  },
  {
    k: "Send",
    title: "Sent to the kitchen.",
    body: "The order goes over the restaurant’s own network to the server PC, which routes it to the kitchen stations and lists it on the counter’s orders monitor.",
    phone: "rms-staff-06",
    win: "rms-admin-02",
    dir: "out",
    focus: "win",
  },
  {
    k: "Ready",
    title: "Ready, and the waiter knows.",
    body: "When the kitchen marks it ready, the order appears on the waiter’s phone under Ready to serve.",
    phone: "rms-staff-07",
    win: "rms-admin-02",
    dir: "in",
    focus: "phone",
  },
  {
    k: "Bill",
    title: "Settled at the counter.",
    body: "The bill joins the counter’s queue, where it can be split, discounted or paid in parts: cash, card, bank transfer, JazzCash or Easypaisa.",
    phone: "rms-staff-08",
    win: "rms-admin-05",
    dir: "idle",
    focus: "win",
  },
];
// From the repository's own planning documents, decision register and final report.
const DECISIONS: Note[] = [
  {
    k: "PostgreSQL, not SQLite",
    v: "SQLite would have made installation simpler, but tills and phones write at the same time. PostgreSQL gives row-level locking for concurrent writers and continuous backup of its write-ahead log.",
  },
  {
    k: "Events in order",
    v: "Every change is written to an outbox in the same transaction and pushed over a WebSocket with a gap-free sequence number. A device that reconnects replays what it missed, or reloads when the gap is too old.",
  },
  {
    k: "No silent offline mode",
    v: "Phones do not take orders offline to merge them later: there is no multi-master sync, by decision. If the restaurant’s Wi-Fi drops, the staff app says so and pauses payments and changes until it is back.",
  },
];

const CHALLENGES: Note[] = [
  {
    k: "A lost connection",
    v: "The restaurant simulation found that when the database connection dropped mid-order, the server returned an error and the order was lost. It now answers “try again” instead, and the retry carries the same idempotency key, so the order lands exactly once.",
  },
  {
    k: "Migrations left to chance",
    v: "Each feature kept its own migration branch. After one merge, fresh databases failed to build, in an order that changed with Python’s hash seed. A test now checks the migration graph on every run.",
  },
  {
    k: "Android builds on Windows",
    v: "Windows’ 260-character path limit broke the Android NDK build, and the release APK carried file paths from the build machine. Both are fixed, the second by a build plugin that strips the paths.",
  },
];

const PHONES = [...new Set(STEPS.map((s) => s.phone))];
const WINS = [...new Set(STEPS.map((s) => s.win))];
const TITLES: Record<string, string> = {
  "rms-admin-07": "Tables & areas",
  "rms-admin-02": "Orders monitor",
  "rms-admin-05": "Bills & payments",
};

// The dashboard is already the hero; the kitchen board capture is left out until the app's header
// fits at 1440 px (its station labels overlap there).
const WALL = [
  {
    id: "rms-admin-08",
    title: "Reports",
    what: "A catalogue of sales, kitchen, stock, staff and finance reports, each exportable to PDF and Excel.",
  },
  {
    id: "rms-admin-04",
    title: "Counter orders",
    what: "Dine-in, takeaway or delivery taken at the counter, with the floor plan to pick a table.",
  },
  {
    id: "rms-admin-09",
    title: "Cash sessions",
    what: "Each drawer opened, counted and closed against its movements.",
  },
];

export default function Rms() {
  return (
    <article
      className="case case--rms"
      style={
        {
          "--room": "#0E0C0A",
          "--room-accent": "#F5E133",
          "--room-day": "#F6F3EA",
          "--room-accent-day": "#8C7D00",
        } as CSSProperties
      }
    >
      <CaseHero p={p}>
        <div
          className="rms-hero"
          style={{ viewTransitionName: "restaurant-management-system-media" }}
        >
          <AppWindow
            className="rms-hero__win"
            shotId="rms-admin-01"
            what="Admin app dashboard. Local build, demo restaurant."
            shots={SHOTS}
            title="RMS · Dashboard"
            sizes="(min-width: 1100px) 70vw, 92vw"
            eager
          />
          <Phone
            os="android"
            className="rms-hero__phone"
            shotId="rms-staff-07"
            what="Staff app. Local build, demo restaurant."
            shots={SHOTS}
            sizes="(min-width: 1100px) 16vw, 30vw"
          />
        </div>
        <p className="t-value case__note">
          Real captures of local builds with a fictional demo restaurant. The staff app was rendered
          from its own code in a browser at phone size, not on an Android device.
        </p>
      </CaseHero>

      <Relay />

      <section className="band rms-wall" aria-labelledby="wall-h">
        <div className="wrap">
          <SectionHead
            label="The counter PC"
            title="Everything else runs from one window."
            id="wall-h"
          >
            <p className="t-body">
              Menu and recipes, stock and purchasing, staff, payroll and attendance, reports, the
              business day and backups: the Windows admin app holds the rest of the restaurant.
            </p>
          </SectionHead>
          <ul className="wall">
            {WALL.map((w, i) => (
              <li
                key={w.id}
                className="wall__item"
                data-reveal
                style={{ "--delay": `${i * 70}ms` } as CSSProperties}
              >
                <AppWindow
                  shotId={w.id}
                  what={w.what}
                  shots={SHOTS}
                  title={`RMS · ${w.title}`}
                  sizes={
                    i === 0 ? "(min-width: 1100px) 62vw, 92vw" : "(min-width: 1100px) 31vw, 92vw"
                  }
                />
                <p className="wall__cap t-small text-2">
                  <b>{w.title}.</b> {w.what}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band rms-arch" aria-labelledby="arch-h">
        <div className="wrap rms-arch__grid">
          <SectionHead
            label="How it is built"
            title="Local first. The internet is optional."
            id="arch-h"
          >
            <p className="t-body">
              Power cuts and unreliable internet are common where it is meant to run. So one Windows
              PC in the restaurant runs the server and the database, and the admin app and the staff
              phones talk to it over the local network through one shared SDK. A dropped internet
              line does not stop the floor.
            </p>
          </SectionHead>
          <figure className="topo" aria-labelledby="topo-cap">
            <div className="topo__row">
              <div className="topo__box">
                <p className="t-label">Counter · Windows</p>
                <p className="topo__name">Admin app</p>
                <p className="t-value">Electron · React</p>
              </div>
              <span className="topo__link" aria-hidden="true">
                <i />
              </span>
              <div className="topo__box topo__box--core">
                <p className="t-label">Server PC · Windows</p>
                <p className="topo__name">Server</p>
                <p className="t-value">FastAPI · PostgreSQL</p>
              </div>
              <span className="topo__link" aria-hidden="true">
                <i />
              </span>
              <div className="topo__box">
                <p className="t-label">Floor · Android</p>
                <p className="topo__name">Staff app</p>
                <p className="t-value">Expo · React Native</p>
              </div>
            </div>
            <figcaption id="topo-cap" className="t-value">
              Both apps reach the server through the same TypeScript SDK, over REST and WebSocket.
            </figcaption>
          </figure>
          <dl className="spec rms-arch__spec">
            <div data-reveal>
              <dt className="t-label">Pairing</dt>
              <dd>
                A phone joins by scanning a one-time code on the admin app, valid for ten minutes.
                It pins the server’s certificate and trades the code for its own device credential;
                staff then sign in on it.
              </dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Retries</dt>
              <dd>
                Every write carries an idempotency key, claimed inside the same transaction, so an
                order sent twice over a bad connection is recorded once.
              </dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Money</dt>
              <dd>Amounts are whole paisa in 64-bit integers, never floating point.</dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Tests</dt>
              <dd>
                452 test files across the server, the admin app and the staff app, from unit tests
                to end-to-end runs of the desktop app.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="band" aria-labelledby="feat-h">
        <div className="wrap bd-feat">
          <div>
            <p className="t-label">Features</p>
            <h2 id="feat-h" className="t-title">
              Built for a working floor.
            </h2>
          </div>
          <FeatureList items={p.features} />
        </div>
      </section>

      <section className="band" aria-labelledby="own-h">
        <div className="wrap">
          <SectionHead label="Ownership" title="Built alone, all three apps." id="own-h" />
          <Ownership
            id="rms"
            mine={[
              "Product plan",
              "Windows admin app",
              "Android staff app",
              "Server and SDK",
              "Tests and release tooling",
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
      <Notes
        id="chal-h"
        label="Challenges"
        title="What broke, and what I did."
        intro="Release candidate 0.9.0-rc.1 is ready for a supervised pilot. Before general release come code signing, the final product name, tests on real phones and printers, and faster answers under thirty simultaneous orders."
        items={CHALLENGES}
      />
      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}

/** Order 0015 followed across both apps. Wide screens: a pinned stage driven by scroll. */
function Relay() {
  const { allowed } = useMotion();
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const wide = matchMedia("(min-width: 1100px)");
    let raf = 0;
    const read = () => {
      raf = 0;
      if (!wide.matches) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const prog = total > 0 ? Math.min(0.999, Math.max(0, -r.top / total)) : 0;
      setStep(Math.floor(prog * STEPS.length));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    wide.addEventListener("change", read);
    return () => {
      window.removeEventListener("scroll", onScroll);
      wide.removeEventListener("change", read);
      cancelAnimationFrame(raf);
    };
  }, []);

  const s = STEPS[step]!;
  return (
    <section
      ref={section}
      className="relay"
      data-motion={allowed ? "on" : "off"}
      style={{ "--steps": STEPS.length } as CSSProperties}
      aria-labelledby="relay-h"
    >
      <div className="relay__sticky">
        <div className="wrap relay__head">
          <p className="t-label">One order, two apps</p>
          <h2 id="relay-h" className="t-title">
            Follow order 0015.
          </h2>
        </div>

        <div className="wrap relay__stage" data-dir={s.dir} aria-hidden="true">
          <div className="relay__dev relay__dev--phone" data-focus={s.focus === "phone"}>
            {PHONES.map((id) => (
              <Phone
                key={id}
                os="android"
                shotId={id}
                what="Staff app"
                shots={SHOTS}
                className="relay__screen"
                style={{ opacity: id === s.phone ? 1 : 0 } as CSSProperties}
                sizes="18vw"
              />
            ))}
            <p className="relay__tag t-value">Waiter’s phone · Android</p>
          </div>
          <div className="relay__wire">
            <span className="relay__line" />
            <span className="relay__node">
              <b>Server PC</b>
              <span className="t-value">on the local network</span>
            </span>
            <span className="relay__packet" />
          </div>
          <div className="relay__dev relay__dev--win" data-focus={s.focus === "win"}>
            {WINS.map((id) => (
              <AppWindow
                key={id}
                shotId={id}
                what="Admin app"
                shots={SHOTS}
                title={`RMS · ${TITLES[id]}`}
                className="relay__screen"
                style={{ opacity: id === s.win ? 1 : 0 } as CSSProperties}
                sizes="52vw"
              />
            ))}
            <p className="relay__tag t-value">Counter PC · Windows</p>
          </div>
        </div>

        <ol
          className="wrap relay__steps"
          style={{ "--fill": `${((step + 1) / STEPS.length) * 100}%` } as CSSProperties}
        >
          {STEPS.map((x, i) => {
            const shot = x.focus === "phone" ? x.phone : x.win;
            return (
              <li key={x.k} className="relay__step" data-on={i === step} data-past={i < step}>
                <p className="t-value">
                  {String(i + 1).padStart(2, "0")} · {x.k}
                </p>
                <h3 className="t-sub">{x.title}</h3>
                <p className="t-small text-2">{x.body}</p>
                <div className={`relay__inline relay__inline--${x.focus}`}>
                  {x.focus === "phone" ? (
                    <Phone os="android" shotId={shot} what={x.title} shots={SHOTS} />
                  ) : (
                    <AppWindow
                      shotId={shot}
                      what={x.title}
                      shots={SHOTS}
                      title={`RMS · ${TITLES[shot]}`}
                      sizes="92vw"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
