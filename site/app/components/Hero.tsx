import { Fragment, type CSSProperties } from "react";
import { EMPLOYER, PERSON } from "~/content/profile";
import { StaticStack } from "~/stage/StaticStack";
import { useStage } from "~/stage/StageContext";
import { MagneticLink } from "./Magnetic";
import { Portrait } from "./Portrait";

const WORDS = ["I", "build", "the", "whole", "product."];
/** The word that gets the marker stroke once the headline has landed. */
const MARKED = "whole";

// The entrance is quick on purpose: the headline, the lead and both actions are readable within
// about half a second; only decoration (the marker stroke, the portrait's light) comes later.

export function Hero() {
  const { setAnchor } = useStage();
  return (
    <section ref={setAnchor("heroSection")} className="hero" aria-labelledby="hero-h">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <p className="hero__kicker" data-enter style={{ "--delay": "0ms" } as CSSProperties}>
            <span className="hero__kicker-name">{PERSON.name}</span>
            <span>{PERSON.title}</span>
          </p>
          <h1 id="hero-h" className="t-display hero__title">
            {WORDS.map((w, i) => (
              <Fragment key={w}>
                <span className={w === MARKED ? "word is-marked" : "word"}>
                  <span style={{ "--i": i } as CSSProperties}>{w}</span>
                </span>
                {i < WORDS.length - 1 ? " " : ""}
              </Fragment>
            ))}
          </h1>
          <p
            className="t-lead hero__lead"
            data-enter
            style={{ "--delay": "160ms" } as CSSProperties}
          >
            Mobile, web and desktop apps, the services and cloud behind them, and the Bluetooth
            hardware they talk to. Planned, built and shipped.
          </p>
          <div className="hero__actions" data-enter style={{ "--delay": "240ms" } as CSSProperties}>
            <MagneticLink to="/#work" className="btn btn-primary">
              Explore my work{" "}
              <span className="arr" aria-hidden>
                →
              </span>
            </MagneticLink>
            {PERSON.hasCv && (
              <MagneticLink href={PERSON.cv} download className="btn" data-dir="down">
                Download CV{" "}
                <span className="arr" aria-hidden>
                  ↓
                </span>
              </MagneticLink>
            )}
          </div>
        </div>

        <dl className="hero__facts" data-enter style={{ "--delay": "360ms" } as CSSProperties}>
          <div>
            <dt className="t-label">Now</dt>
            <dd>Full-stack engineer at {EMPLOYER}</dd>
          </div>
          <div>
            <dt className="t-label">Based in</dt>
            <dd>{PERSON.location}</dd>
          </div>
          <div>
            <dt className="t-label">Shipped to</dt>
            <dd>App Store, Google Play, Windows, macOS</dd>
          </div>
        </dl>

        <Portrait>
          {/* Where the assembled mark sits, overlapping the portrait's lower-left corner, well below
              the face. Tier 0 draws it here; tiers 1 and 2 draw it on the stage at this position. */}
          <div ref={setAnchor("hero")} className="hero__mark">
            <StaticStack variant="assembled" className="static-mark" />
          </div>
        </Portrait>
        <a
          href="#layers"
          className="hero__scroll t-value"
          data-enter
          style={{ "--delay": "900ms" } as CSSProperties}
        >
          <span className="hero__scroll-line" aria-hidden="true" />
          Scroll to take it apart
        </a>
      </div>
    </section>
  );
}
