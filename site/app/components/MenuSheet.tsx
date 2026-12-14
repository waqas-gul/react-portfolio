import { AnimatePresence, domAnimation, LazyMotion, m } from "motion/react";
import { forwardRef } from "react";
import { Link } from "react-router";
import { PERSON } from "~/content/profile";
import { NAV } from "./nav";

// The phone menu. Loaded on demand (the first time the Menu button is pressed or hovered), so Motion
// is not part of the first bundle. Motion owns the enter and exit choreography.

const EASE = [0.16, 1, 0.3, 1] as const;

export const MenuSheet = forwardRef<HTMLDivElement, { open: boolean; reduced: boolean }>(
  function MenuSheet({ open, reduced }, ref) {
    const t = reduced ? { duration: 0 } : undefined;
    return (
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {open && (
            <m.div
              id="menu-sheet"
              ref={ref}
              className="menu-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(0 0 100% 0)" }}
              transition={t ?? { duration: 0.42, ease: EASE }}
            >
              <ul>
                {NAV.map((n, i) => (
                  <m.li
                    key={n.label}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={t ?? { delay: 0.1 + i * 0.05, duration: 0.5, ease: EASE }}
                  >
                    <Link to={n.to} className="menu-sheet__link" viewTransition>
                      <span className="t-value">0{i + 1}</span>
                      <span className="menu-sheet__label">{n.label}</span>
                      <span className="menu-sheet__arr" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </m.li>
                ))}
              </ul>
              <m.div
                className="menu-sheet__foot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={t ?? { delay: 0.4, duration: 0.4 }}
              >
                {PERSON.hasCv && (
                  <a href={PERSON.cv} className="btn btn-primary" download data-dir="down">
                    Download CV{" "}
                    <span className="arr" aria-hidden>
                      ↓
                    </span>
                  </a>
                )}
                <a href={`mailto:${PERSON.email}`} className="link t-small">
                  {PERSON.email}
                </a>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    );
  },
);

export default MenuSheet;
