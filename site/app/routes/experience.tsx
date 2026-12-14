import type { CSSProperties } from "react";
import { Link } from "react-router";
import { Confirm } from "~/components/Confirm";
import { RevealHeading } from "~/components/RevealHeading";
import { CERTIFICATIONS, EDUCATION, EMPLOYER, PERSON, ROLES } from "~/content/profile";
import type { Route } from "./+types/experience";
import "~/styles/pages.css";

export const meta: Route.MetaFunction = () => [
  { title: "Experience · Waqas Gul" },
  {
    name: "description",
    content:
      "Roles, education and certifications: full-stack software engineer at MindTune Innovations, freelance since 2022, earlier at ITSOLERA and Market Brains.",
  },
];

const KIND: Record<string, string> = {
  employment: "Employment",
  freelance: "Freelance",
  internship: "Internship",
};

export default function Experience() {
  return (
    <div className="exp">
      <header className="wrap exp__hero">
        <p className="t-label">Experience</p>
        <h1 className="t-display">Building software for clients since 2022.</h1>
        <div className="exp__hero-row">
          <p className="t-lead">
            Full-stack software engineer at {EMPLOYER}, and freelance alongside it for clients in
            Pakistan, the UAE, Saudi Arabia and the US. Before that, ITSOLERA and Market Brains.
          </p>
          {PERSON.hasCv && (
            <a href={PERSON.cv} className="btn btn-primary" download data-dir="down">
              Download CV{" "}
              <span className="arr" aria-hidden>
                ↓
              </span>
            </a>
          )}
        </div>
      </header>

      <section className="wrap timeline" aria-label="Roles">
        <span className="timeline__line" aria-hidden="true">
          <span className="timeline__fill" />
        </span>
        <ol>
          {ROLES.map((r, i) => (
            <li
              key={r.id}
              className="role"
              data-reveal
              style={{ "--delay": `${i * 40}ms` } as CSSProperties}
            >
              <div className="role__when">
                <span className="role__dot" aria-hidden="true" />
                <p className="t-value">
                  {r.from} – {r.to}
                </p>
                <p className="t-label">{KIND[r.kind]}</p>
              </div>
              <div className="role__body">
                <h2 className="t-sub role__org">{r.org}</h2>
                <p className="role__title">
                  {r.title} <span className="text-3">· {r.place}</span>
                </p>
                <ul className="role__points">
                  {r.points.map((pt) => (
                    <li key={pt} className="t-body">
                      {pt}
                    </li>
                  ))}
                </ul>
                {r.projects && (
                  <p className="role__projects">
                    {r.projects.map((p) =>
                      p.slug ? (
                        <Link
                          key={p.name}
                          to={`/work/${p.slug}`}
                          className="chip chip--link"
                          viewTransition
                        >
                          {p.name} <span aria-hidden="true">→</span>
                        </Link>
                      ) : (
                        <span key={p.name} className="chip">
                          {p.name}
                        </span>
                      ),
                    )}
                  </p>
                )}
                <Confirm items={r.confirm} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="education" className="paper band" aria-labelledby="edu-h">
        <div className="wrap edu">
          <div>
            <p className="t-label">Education</p>
            <RevealHeading id="edu-h" className="t-title">
              Software engineering, by degree.
            </RevealHeading>
          </div>
          <ol className="edu__list">
            {EDUCATION.map((e) => (
              <li key={e.school} data-reveal>
                <p className="t-value">{e.years}</p>
                <h3 className="t-sub">{e.course}</h3>
                <p className="text-2">
                  {e.school} · {e.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
        <div id="certifications" className="wrap edu edu--certs">
          <div>
            <p className="t-label">Certifications</p>
            <h2 className="t-title">Courses completed.</h2>
          </div>
          <ol className="edu__list">
            {CERTIFICATIONS.map((c) => (
              <li key={c.name} data-reveal>
                <p className="t-value">{c.year}</p>
                <h3 className="t-sub">{c.name}</h3>
                <p className="text-2">{c.issuer}</p>
                {c.confirm && <Confirm items={[c.confirm]} />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {PERSON.hasCv && (
        <section className="band exp__cv" aria-labelledby="cv-h">
          <div className="wrap exp__cv-in">
            <h2 id="cv-h" className="t-title">
              The full CV, in one document.
            </h2>
            <div className="exp__cv-actions">
              <a href={PERSON.cv} className="btn btn-primary" download data-dir="down">
                Download CV (PDF){" "}
                <span className="arr" aria-hidden>
                  ↓
                </span>
              </a>
              <Link to="/contact" className="btn" viewTransition>
                Start a conversation
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
