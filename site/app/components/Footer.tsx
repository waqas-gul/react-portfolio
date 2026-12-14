import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { PERSON } from "~/content/profile";
import { useMotion } from "~/lib/motion";
import { REVIEW_BUILD } from "~/lib/review";
import { Monogram } from "./Monogram";
import { NAV } from "./nav";

/** Elsewhere, as icon buttons: the name (shown on hover, and read out) and the address. site.css
 *  draws each icon from the name, so the footer ships no icon code. */
const SOCIAL = (
  [
    ["GitHub", PERSON.github],
    ["LinkedIn", PERSON.linkedin],
    ["Email", `mailto:${PERSON.email}`],
    ["CV (PDF)", PERSON.cv],
  ] satisfies [string, string][]
).filter(([name]) => name !== "CV (PDF)" || PERSON.hasCv);

// A narrow column breaks the address before the @, not inside a word.
const [MAIL_USER, MAIL_HOST] = PERSON.email.split("@");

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
            </div>
          </div>
        )}
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Monogram className="site-footer__mark" />
            <p className="site-footer__name">{PERSON.name}</p>
            <p className="site-footer__title">{PERSON.title}</p>
            <p className="status site-footer__status" data-s="live">
              {PERSON.availability}
            </p>
            <ul className="site-footer__social" aria-label="Elsewhere">
              {SOCIAL.map(([name, href]) => {
                const out = href.startsWith("http");
                return (
                  <li key={name}>
                    <a
                      href={href}
                      className="social"
                      data-i={name}
                      target={out ? "_blank" : undefined}
                      rel={out ? "noreferrer" : undefined}
                      download={name === "CV (PDF)" || undefined}
                    >
                      <span className="social__name">{name}</span>
                      {out && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <nav aria-label="Footer" className="site-footer__col">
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
          <div className="site-footer__col site-footer__contact">
            <p className="t-label">Contact</p>
            <ul>
              <li>
                <a href={`mailto:${PERSON.email}`} className="link-quiet">
                  {MAIL_USER}
                  <wbr />@{MAIL_HOST}
                </a>
              </li>
              <li>{PERSON.location}</li>
              <li>{PERSON.timezone.split(", ").pop()}</li>
            </ul>
          </div>
          <div className="site-footer__col site-footer__pause">
            <p className="t-label">Motion</p>
            <button
              type="button"
              className="btn site-footer__motion"
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              {paused ? "Play motion" : "Pause motion"}
            </button>
            {reduced && (
              <p className="t-small text-3">
                Your system asks for reduced motion, so animation is already off.
              </p>
            )}
          </div>
        </div>
        <div className="site-footer__legal">
          <p className="t-value">
            © 2026 {PERSON.name}
            {REVIEW_BUILD && " · Review build, not published"}
          </p>
          <a href="#main" className="site-footer__up">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
