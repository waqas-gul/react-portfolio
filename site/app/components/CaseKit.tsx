import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import {
  OWNERSHIP_LABEL,
  STATUS_MARK,
  nextOf,
  prevOf,
  workPath,
  type Project,
} from "~/content/projects";
import { Confirm } from "./Confirm";

// Shared pieces of every project page: the opening (whose work it is, first), the closing facts,
// and the way on to the next project. What sits between them is each project's own presentation.

export function CaseHero({
  p,
  children,
  aside,
  className = "",
}: {
  p: Project;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`case__hero wrap ${className}`}>
      <p className="case__crumb t-value">
        <Link to="/work" className="link" viewTransition>
          Work
        </Link>{" "}
        / {p.n} · {p.label}
      </p>
      <h1 className="t-display case__title" style={{ viewTransitionName: `${p.slug}-title` }}>
        {p.name}
      </h1>
      <div className="case__intro">
        <p className="t-lead">{p.line}</p>
        <div className="case__intro-side">
          <p className="mine t-small text-2">
            <strong>My part.</strong> {p.role}
          </p>
          {aside}
        </div>
      </div>
      <dl className="case__meta">
        <div>
          <dt className="t-label">Type</dt>
          <dd>{OWNERSHIP_LABEL[p.ownership]}</dd>
        </div>
        <div>
          <dt className="t-label">Year</dt>
          <dd>{p.year}</dd>
        </div>
        <div>
          <dt className="t-label">Status</dt>
          <dd>
            <span className="status" data-s={STATUS_MARK[p.status]}>
              {p.statusLabel}
            </span>
          </dd>
        </div>
        <div>
          <dt className="t-label">Surfaces</dt>
          <dd>{p.platforms.map((x) => x[0]!.toUpperCase() + x.slice(1)).join(" · ")}</dd>
        </div>
      </dl>
      {children}
    </header>
  );
}

export function SectionHead({
  label,
  title,
  id,
  children,
  className = "",
}: {
  label: string;
  title: ReactNode;
  id: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`section-head ${className}`}>
      <p className="t-label">{label}</p>
      <h2 id={id} className="t-title" data-reveal>
        {title}
      </h2>
      {children}
    </div>
  );
}

export function FeatureList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ol className={`features ${className}`}>
      {items.map((f, i) => (
        <li key={f} data-reveal style={{ "--delay": `${i * 50}ms` } as CSSProperties}>
          <span className="t-value">{String(i + 1).padStart(2, "0")}</span>
          <span>{f}</span>
        </li>
      ))}
    </ol>
  );
}

export function CaseEnd({ p, extra }: { p: Project; extra?: ReactNode }) {
  return (
    <section className="case__end band" aria-labelledby={`${p.slug}-end`}>
      <div className="wrap case__end-grid">
        <div>
          <p className="t-label">Built with</p>
          <h2 id={`${p.slug}-end`} className="sr-only">
            Stack, status and links
          </h2>
          <ul className="chips" aria-label="Technologies">
            {p.stack.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="case__end-side">
          <div>
            <p className="t-label">Status</p>
            <p className="case__end-status">
              <span className="status" data-s={STATUS_MARK[p.status]}>
                {p.statusLabel}
              </span>
            </p>
          </div>
          <div>
            <p className="t-label">Public links</p>
            {p.links.length ? (
              <ul className="case__links">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="link-out" target="_blank" rel="noreferrer">
                      {l.label}
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="t-small text-2">
                {p.ownership === "company"
                  ? "None: company project."
                  : p.ownership === "freelance"
                    ? "None: client software."
                    : "None yet."}
              </p>
            )}
          </div>
          {extra}
        </div>
      </div>
      <div className="wrap">
        <Confirm items={p.confirm} />
      </div>
    </section>
  );
}

export function NextProject({ p }: { p: Project }) {
  const next = nextOf(p.slug);
  const prev = prevOf(p.slug);
  return (
    <nav className="case__next" aria-label="More projects">
      <div className="wrap">
        <p className="t-label">Next project</p>
        <Link to={workPath(next)} className="case__next-link" viewTransition>
          <span className="t-value">{next.n}</span>
          <span className="case__next-name t-chapter">
            <span style={{ viewTransitionName: `${next.slug}-title` }}>{next.name}</span>{" "}
            <span className="case__next-arr" aria-hidden="true">
              →
            </span>
          </span>
          <span className="case__next-line t-small text-2">{next.teaser ?? next.line}</span>
        </Link>
        <p className="case__next-more">
          <Link to={workPath(prev)} className="link" viewTransition>
            ← {prev.name}
          </Link>
          <Link to="/work" className="link" viewTransition>
            All work
          </Link>
        </p>
      </div>
    </nav>
  );
}

export interface Note {
  k: string;
  v: ReactNode;
}

/**
 * Engineering decisions, or challenges and what was done about them (rich template, sections 7
 * and 9): short labelled notes beside their heading. Written from the repositories' own code,
 * documents and history, never from guesswork.
 */
export function Notes({
  id,
  label,
  title,
  intro,
  items,
}: {
  id: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  items: Note[];
}) {
  return (
    <section className="band" aria-labelledby={id}>
      <div className="wrap case__facts">
        <div className="section-head">
          <p className="t-label">{label}</p>
          <h2 id={id} className="t-title" data-reveal>
            {title}
          </h2>
          {intro && <p className="t-body">{intro}</p>}
        </div>
        <dl className="spec">
          {items.map((n) => (
            <div key={n.k} data-reveal>
              <dt className="t-label">{n.k}</dt>
              <dd>{n.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Two-list ownership block for team projects: what I built, and what the wider team built. */
export function Ownership({ mine, theirs, id }: { mine: string[]; theirs?: string[]; id: string }) {
  return (
    <div className={theirs ? "own" : "own own--solo"}>
      <div className="own__col own__col--mine">
        <p className="t-label" id={`${id}-mine`}>
          My part
        </p>
        <ul aria-labelledby={`${id}-mine`}>
          {mine.map((m) => (
            <li key={m} data-reveal>
              {m}
            </li>
          ))}
        </ul>
      </div>
      {theirs && (
        <div className="own__col">
          <p className="t-label" id={`${id}-theirs`}>
            The wider product
          </p>
          <ul aria-labelledby={`${id}-theirs`}>
            {theirs.map((m) => (
              <li key={m} data-reveal>
                {m}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
