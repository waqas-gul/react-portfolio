import type { CSSProperties } from "react";
import { Link } from "react-router";
import { PRINCIPLES } from "~/content/principles";
import { ROLES } from "~/content/profile";
import { RevealHeading } from "./RevealHeading";

// After the work: where I have worked and how I work, in brief, each leading to its own page.

export function HomeMore() {
  const roles = ROLES.filter((r) => r.kind !== "internship");
  return (
    <section className="paper band home-more" aria-labelledby="more-h">
      <div className="wrap home-more__grid">
        <div className="home-more__col">
          <p className="t-label">Experience</p>
          <RevealHeading id="more-h" className="t-title">
            Building software since 2022.
          </RevealHeading>
          <ol className="home-roles">
            {roles.map((r, i) => (
              <li key={r.id} data-reveal style={{ "--delay": `${i * 60}ms` } as CSSProperties}>
                <span className="t-value">
                  {r.from} – {r.to}
                </span>
                <span className="home-roles__org">{r.org}</span>
                <span className="t-small text-2">{r.title}</span>
              </li>
            ))}
          </ol>
          <Link to="/experience" className="btn" viewTransition>
            Experience and education{" "}
            <span className="arr" aria-hidden>
              →
            </span>
          </Link>
        </div>
        <div className="home-more__col">
          <p className="t-label">How I work</p>
          <h2 className="t-title">Four things I hold to.</h2>
          <ol className="home-principles">
            {PRINCIPLES.map((p, i) => (
              <li key={p.n} data-reveal style={{ "--delay": `${i * 60}ms` } as CSSProperties}>
                <span className="t-value">{p.n}</span>
                <span className="t-sub">{p.title}</span>
              </li>
            ))}
          </ol>
          <Link to="/about" className="btn" viewTransition>
            About me{" "}
            <span className="arr" aria-hidden>
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
