import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router";
import { LAYERS } from "~/content/layers";
import { useMotion } from "~/lib/motion";
import { StaticStack } from "~/stage/StaticStack";
import { useStage } from "~/stage/StageContext";
import { RevealHeading } from "./RevealHeading";
import { Tools } from "./Tools";

// "Six layers": the interactive expertise section. Every layer is in the scroll, and the stroke of
// the layer being read comes forward. Wide screens: the separated stack stays in a sticky column on
// the left, beside the heading and the layers on the right; the mark flies down the left, so it
// never crosses the heading. Narrow screens: the stack and the layer buttons stay in a strip under
// the header while the layers scroll under it, and the mark passes behind the heading band on its
// way to the strip. "Skip to the work" is always at the top.

const WIDE = "(min-width: 1100px)";

export function Layers() {
  const { setAnchor, articles, clock, layer, setLayer, tier } = useStage();
  const { allowed } = useMotion();
  const shown = layer < 0 ? 0 : layer;
  const strip = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLOListElement>(null);

  const go = (i: number) => {
    const el = articles.current[i];
    const s = strip.current;
    if (!el || !s) return;
    const behavior = allowed ? "smooth" : "auto";
    if (matchMedia(WIDE).matches) el.scrollIntoView({ behavior, block: "center" });
    else {
      // Narrow: up to the foot of the strip.
      const foot = parseFloat(getComputedStyle(s).top) + s.offsetHeight;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - foot, behavior });
    }
    el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    // Without the stage there are no scroll triggers to follow the reading.
    if (!tier) setLayer(i);
  };

  // Narrow: the button row scrolls sideways. Keep the current button in view, without moving the
  // page.
  useEffect(() => {
    const r = row.current;
    const chip = r?.children[shown]?.firstElementChild;
    if (!r || !chip || r.scrollWidth <= r.clientWidth) return;
    const a = chip.getBoundingClientRect(),
      b = r.getBoundingClientRect();
    r.scrollTo({
      left: r.scrollLeft + a.left - b.left - (b.width - a.width) / 2,
      behavior: allowed ? "smooth" : "auto",
    });
  }, [shown, allowed]);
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

          <div ref={strip} className="layers__sticky" data-sticky>
            <div ref={setAnchor("layers")} className="layers__mark">
              <StaticStack variant="separated" className="static-mark" />
            </div>
            <nav className="layers__index" aria-label="Layers">
              <ol ref={row}>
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
                <Tools items={l.stack} label={`${l.name} tools`} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
