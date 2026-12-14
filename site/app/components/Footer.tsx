import { Pause, Play } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { PERSON } from "~/content/profile";
import { useMotion } from "~/lib/motion";
import { REVIEW_BUILD } from "~/lib/review";
import { Monogram } from "./Monogram";
import { NAV } from "./nav";

export function Footer() {
  const { paused, setPaused, reduced } = useMotion();
  // The contact page already asks the question; the footer does not repeat it there.
  const onContact = useLocation().pathname.replace(/\/$/, "") === "/contact";
  // The caret after the question blinks only while the line is on screen (see site.css).
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = line.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) =>
      el.toggleAttribute("data-blink", !!e?.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onContact]);
  return (
    <footer className="site-footer">
      <div className="wrap">
        {!onContact && (
          <div className="site-footer__top">
            <p ref={line} className="t-display site-footer__line">
              Have a product <br />
              to build?
            </p>
            <div className="site-footer__cta">
              <Link to="/contact" className="btn btn-primary" viewTransition>
                Start a conversation{" "}
                <span className="arr" aria-hidden>
                  →
                </span>
              </Link>
              <a href={`mailto:${PERSON.email}`} className="link site-footer__mail">
                {PERSON.email}
              </a>
            </div>
          </div>
        )}
        <div className="site-footer__grid">
          <nav aria-label="Footer">
            <p className="t-label">Site</p>
            <ul>
              {NAV.map((n) => (
                <li key={n.label}>
                  <Link to={n.to} className="link-quiet" viewTransition>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="t-label">Elsewhere</p>
            <ul>
              <li>
                <a href={PERSON.github} className="link-quiet" target="_blank" rel="noreferrer">
                  GitHub <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={PERSON.linkedin} className="link-quiet" target="_blank" rel="noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              {PERSON.hasCv && (
                <li>
                  <a href={PERSON.cv} className="link-quiet" download>
                    CV (PDF) <span aria-hidden="true">↓</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div>
            <p className="t-label">Motion</p>
            <button
              type="button"
              className="btn site-footer__motion"
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
              {paused ? "Play motion" : "Pause motion"}
            </button>
            {reduced && (
              <p className="t-small text-3" style={{ marginTop: 12 }}>
                Your system asks for reduced motion, so animation is already off.
              </p>
            )}
          </div>
        </div>
        <div className="site-footer__legal">
          <Monogram className="site-footer__mark" />
          <p className="t-value">
            © 2026 Waqas Gul · {PERSON.location}
            {REVIEW_BUILD && " · Review build, not published"}
          </p>
        </div>
      </div>
    </footer>
  );
}
