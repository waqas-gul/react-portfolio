import type { CSSProperties } from "react";
import { Link } from "react-router";
import { Portrait } from "~/components/Portrait";
import { RevealHeading } from "~/components/RevealHeading";
import { PRINCIPLES } from "~/content/principles";
import { EMPLOYER, PERSON } from "~/content/profile";
import type { Route } from "./+types/about";
import "~/styles/pages.css";

export const meta: Route.MetaFunction = () => [
  { title: "About · Waqas Gul" },
  {
    name: "description",
    content:
      "Waqas Gul, a full-stack software engineer in Islamabad: who I am, how I work, and what I build.",
  },
];

export default function About() {
  return (
    <div className="about">
      <section className="wrap about__hero" aria-labelledby="about-h">
        <div className="about__text">
          <p className="t-label">About</p>
          <h1 id="about-h" className="t-display about__title">
            Hello. I’m Waqas.
          </h1>
          <div className="about__story">
            <p className="t-lead">
              I’m a full-stack software engineer in Islamabad. I like to own a product from the
              first plan to the release: the app people hold, the services and data behind it, the
              cloud it runs on and, lately, the Bluetooth hardware it talks to.
            </p>
            <p className="t-body">
              At {EMPLOYER} I work on Zone, earbuds that measure brain activity. I’m one of the
              engineers on its mobile app, I wrote most of its Python SDK, and I built the desktop
              app its research team uses to record EEG during cognitive tests.
            </p>
            <p className="t-body">
              Since 2022 I have also built software for clients: an offline office system for a
              construction company in Dubai, a sales and stock system for a shop in Pakistan, a
              bilingual creator platform in Saudi Arabia and company websites in the UAE. Alongside
              that I build products of my own, among them FixMate, a home-services marketplace, and
              a restaurant management system now at release candidate.
            </p>
            <p className="t-body">
              I graduated in software engineering from the University of Malakand in 2025. Away from
              the screen: cricket, and video games.
            </p>
          </div>
        </div>
        <div className="about__portrait">
          <Portrait />
        </div>
      </section>

      <section className="paper band" aria-labelledby="how-h">
        <div className="wrap principles">
          <div className="principles__head">
            <p className="t-label">How I work</p>
            <RevealHeading id="how-h" className="t-title">
              Four things I hold to.
            </RevealHeading>
          </div>
          <ol className="principles__list">
            {PRINCIPLES.map((p, i) => (
              <li key={p.n} data-reveal style={{ "--delay": `${i * 70}ms` } as CSSProperties}>
                <span className="t-value">{p.n}</span>
                <h3 className="t-sub">{p.title}</h3>
                <p className="t-body">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band" aria-labelledby="facts-h">
        <div className="wrap about__facts">
          <div>
            <p className="t-label">In short</p>
            <h2 id="facts-h" className="t-title">
              The facts.
            </h2>
          </div>
          <dl className="spec">
            <div data-reveal>
              <dt className="t-label">Now</dt>
              <dd>Full-stack software engineer, {EMPLOYER} (since August 2025)</dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Also</dt>
              <dd>Freelance full-stack developer (since November 2022)</dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Based in</dt>
              <dd>
                {PERSON.location} · {PERSON.timezone}
              </dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Studied</dt>
              <dd>Bachelor of Software Engineering, University of Malakand, 2025</dd>
            </div>
            <div data-reveal>
              <dt className="t-label">Shipped to</dt>
              <dd>App Store, Google Play, Windows and macOS installers, the web</dd>
            </div>
          </dl>
        </div>
        <div className="wrap xp__cta">
          <Link to="/work" className="btn btn-primary" viewTransition>
            See my work{" "}
            <span className="arr" aria-hidden>
              →
            </span>
          </Link>
          <Link to="/contact" className="btn" viewTransition>
            Start a conversation
          </Link>
        </div>
      </section>
    </div>
  );
}
