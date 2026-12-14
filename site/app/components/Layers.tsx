import type { CSSProperties } from "react";
import { Link } from "react-router";
import { LAYERS } from "~/content/layers";
import { useMotion } from "~/lib/motion";
import { StaticStack } from "~/stage/StaticStack";
import { useStage } from "~/stage/StageContext";
import { RevealHeading } from "./RevealHeading";

// "Six layers": the interactive expertise section, kept short so the work is never far away.
// Wide screens: the separated stack stays in a sticky column on the left, beside the heading and
// the layers on the right, and a short scroll pulls each stroke out in turn; the mark flies down the
// left, so it never crosses the heading. Narrow screens: the layer buttons switch one panel in place
// (no long scroll), and the mark passes behind the heading band on its way to the strip.

const WIDE = "(min-width: 1100px)";

export function Layers() {
  const { setAnchor, articles, clock, layer, setLayer } = useStage();
  const { allowed } = useMotion();
  const shown = layer < 0 ? 0 : layer;

  const go = (i: number) => {
    if (matchMedia(WIDE).matches) {
      const el = articles.current[i];
      if (!el) return;
      el.scrollIntoView({ behavior: allowed ? "smooth" : "auto", block: "center" });
      el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    } else {
      setLayer(i);
      clock.target.layer = i;
      clock.wake();
    }
  };
  const preview = (i: number | null) => {
    if (!matchMedia(WIDE).matches) return;
    clock.target.layer = i ?? layer;
    clock.wake();
  };

  return (
    <section
      id="layers"
      ref={setAnchor("layersSection")}
      className="layers"
      aria-labelledby="layers-h"
    >
      <div className="wrap">
        <div className="layers__body">
          <header className="layers__head">
            <p className="t-label">Expertise</p>
            <RevealHeading as="h2" id="layers-h" className="t-title">
              Six layers. One engineer.
            </RevealHeading>
            <p className="t-lead" data-reveal>
              Each stroke of the mark is a layer of a product I have shipped. Pick one, or go
              straight to the work.
            </p>
            <p className="layers__skip" data-reveal>
              <a href="#work" className="btn btn-quiet" data-dir="down">
                Skip to the work{" "}
                <span className="arr" aria-hidden="true">
                  ↓
                </span>
              </a>
              <Link to="/expertise" className="link" viewTransition>
                All six layers in detail
              </Link>
            </p>
          </header>

          <div className="layers__sticky" data-sticky>
            <div ref={setAnchor("layers")} className="layers__mark">
              <StaticStack variant="separated" className="static-mark" />
            </div>
            <nav className="layers__index" aria-label="Layers">
              <ol>
                {LAYERS.map((l, i) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      className="layers__chip"
                      aria-current={shown === i ? "step" : undefined}
                      aria-controls={`layer-${l.id}`}
                      onClick={() => go(i)}
                      onPointerEnter={() => preview(i)}
                      onPointerLeave={() => preview(null)}
                      onFocus={() => preview(i)}
                      onBlur={() => preview(null)}
                    >
                      <span className="t-value">{l.n}</span>
                      <span>{l.name}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <ol className="layers__list">
            {LAYERS.map((l, i) => (
              <li
                key={l.id}
                ref={(el) => void (articles.current[i] = el)}
                id={`layer-${l.id}`}
                className="layer"
                data-active={layer === i}
                data-shown={shown === i}
                style={{ "--i": i } as CSSProperties}
              >
                <p className="layer__n t-value">
                  {l.n} <span>{l.covers}</span>
                </p>
                <h3 className="t-chapter layer__name" tabIndex={-1}>
                  {l.name}
                </h3>
                <p className="t-lead layer__line">{l.line}</p>
                <ul className="layer__proof">
                  {l.evidence.slice(0, 2).map((e) => (
                    <li key={e.project + e.fact}>
                      <span className="layer__project">
                        {e.href ? (
                          <Link to={e.href} className="link" viewTransition>
                            {e.project}
                          </Link>
                        ) : (
                          e.project
                        )}
                        {e.note === "team" && <span className="tag t-value">team product</span>}
                        {e.note === "company" && (
                          <span className="tag t-value">company project</span>
                        )}
                      </span>
                      <span className="layer__fact">{e.fact}</span>
                    </li>
                  ))}
                </ul>
                <p className="layer__stack t-value">{l.stack.join(" · ")}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
