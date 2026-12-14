import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { RevealHeading } from "~/components/RevealHeading";
import { ALSO, LAYERS, type Evidence } from "~/content/layers";
import { ENGRAVINGS } from "~/stage/engravings";
import type { Route } from "./+types/expertise";
import "~/styles/pages.css";

export const meta: Route.MetaFunction = () => [
  { title: "Expertise · Waqas Gul" },
  {
    name: "description",
    content:
      "Six layers of a product, from the interface to the hardware, each with the tools I use and the projects that prove it.",
  },
];

export default function Expertise() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="xp">
      <header className="wrap xp__hero">
        <p className="t-label">Expertise</p>
        <h1 className="t-display">Six layers. One engineer.</h1>
        <p className="t-lead">
          Every product I build passes through the same six layers, from the screen to the hardware.
          Each layer below names the tools and the projects that prove it. No percentages, no logo
          wall.
        </p>
        <nav className="xp__jump" aria-label="Layers">
          {LAYERS.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="xp__jump-link">
              <span className="t-value">{l.n}</span> {l.name}
            </a>
          ))}
        </nav>
      </header>

      <section className="wrap xp__body" aria-label="The six layers">
        <div className="xp__rail" aria-hidden="true">
          <div className="xp__stack" data-active={active}>
            {LAYERS.map((l, i) => (
              <div
                key={l.id}
                className="xp__plate"
                data-on={active === i}
                style={{ "--k": i } as CSSProperties}
              >
                <svg viewBox="0 0 206 96" dangerouslySetInnerHTML={{ __html: ENGRAVINGS[i]! }} />
                <span className="t-value">
                  {l.n} <b>{l.name}</b>
                </span>
              </div>
            ))}
          </div>
        </div>

        <ol className="xp__list">
          {LAYERS.map((l, i) => (
            <li
              key={l.id}
              id={l.id}
              ref={(el) => void (refs.current[i] = el)}
              data-i={i}
              className="xp__layer"
              data-on={active === i}
            >
              <svg
                className="xp__inline-plate"
                viewBox="0 0 206 96"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: ENGRAVINGS[i]! }}
              />
              <p className="t-value xp__n">
                {l.n} · {l.covers}
              </p>
              <h2 className="t-chapter">{l.name}</h2>
              <p className="t-lead">{l.does}</p>
              <ul className="xp__proof">
                {[...l.evidence, ...(l.more ?? [])].map((e) => (
                  <Proof key={e.project + e.fact} e={e} />
                ))}
              </ul>
              <ul className="chips" aria-label={`${l.name} tools`}>
                {l.stack.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="band" aria-labelledby="also-h">
        <div className="wrap also">
          <div>
            <p className="t-label">Across the layers</p>
            <RevealHeading id="also-h" className="t-title">
              Also in the work.
            </RevealHeading>
          </div>
          <dl className="spec">
            {ALSO.map((a) => (
              <div key={a.project} data-reveal>
                <dt className="t-label">{a.project}</dt>
                <dd>{a.fact}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="wrap xp__cta">
          <Link to="/work" className="btn btn-primary" viewTransition>
            See the work that proves it{" "}
            <span className="arr" aria-hidden>
              →
            </span>
          </Link>
          <Link to="/about" className="btn" viewTransition>
            How I work
          </Link>
        </div>
      </section>
    </div>
  );
}

function Proof({ e }: { e: Evidence }) {
  return (
    <li>
      <span className="xp__proj">
        {e.href ? (
          <Link to={e.href} className="link" viewTransition>
            {e.project}
          </Link>
        ) : (
          e.project
        )}
        {e.note === "team" && <span className="tag t-value">team product</span>}
        {e.note === "company" && <span className="tag t-value">company project</span>}
      </span>
      <span className="xp__fact">{e.fact}</span>
    </li>
  );
}
