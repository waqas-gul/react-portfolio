import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { PERSON } from "~/content/profile";
import { useMotion } from "~/lib/motion";
import { useTheme } from "~/lib/theme";
import { Monogram } from "./Monogram";
import { NAV } from "./nav";

export { NAV };

const loadSheet = () => import("./MenuSheet");
const MenuSheet = lazy(loadSheet);

export function Header() {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const location = useLocation();
  const { reduced, paused } = useMotion();
  const { theme, setTheme } = useTheme();
  const sheetRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
    // Free the page in this same commit, not on the next render: the route announcer (an effect of
    // the parent, so it runs after this one) moves focus to the new heading, and focus cannot
    // enter an inert subtree.
    document.getElementById("main")?.removeAttribute("inert");
    document.querySelector("footer")?.removeAttribute("inert");
  }, [location.pathname, location.hash]);

  // The bar thins and darkens once the page has scrolled.
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Sheet: focus first link, trap Tab, Escape closes, page behind is inert.
  useEffect(() => {
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    if (!open) {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      return;
    }
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    let tries = 0;
    const focusFirst = () => {
      const a = sheetRef.current?.querySelector<HTMLElement>("a");
      if (a) a.focus();
      else if (tries++ < 20) requestAnimationFrame(focusFirst);
    };
    focusFirst();
    const onKey = (e: KeyboardEvent) => {
      const sheet = sheetRef.current;
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
      if (e.key === "Tab" && sheet) {
        const items = [...sheet.querySelectorAll<HTMLElement>("a, button")];
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
    };
  }, [open]);

  const prefetch = () => void loadSheet();

  return (
    <header className="site-header" data-scrolled={scrolled || open}>
      <div className="wrap site-header__in">
        <Link to="/" className="site-header__mark" aria-label="Waqas Gul, home" viewTransition>
          <Monogram className="site-header__logo" />
          <span className="site-header__name">Waqas Gul</span>
        </Link>
        <nav aria-label="Main" className="site-nav">
          <ul>
            {NAV.map((n) => {
              const current = location.pathname.startsWith(n.match);
              return (
                <li key={n.label}>
                  <NavLink
                    to={n.to}
                    viewTransition
                    className={"site-nav__link" + (current ? " is-current" : "")}
                    aria-current={current ? "page" : undefined}
                  >
                    <span className="site-nav__text" data-text={n.label}>
                      {n.label}
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* A sun while the site is dark, a moon while it is light (site.css). */}
        <button
          type="button"
          className="theme-switch"
          aria-label="Light theme"
          aria-pressed={theme === "light"}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setTheme(theme === "light" ? "dark" : "light", {
              x: r.left + r.width / 2,
              y: r.top + r.height / 2,
            });
          }}
        />
        {PERSON.hasCv && (
          <a href={PERSON.cv} className="btn site-header__cv" download data-dir="down">
            CV{" "}
            <span className="arr" aria-hidden>
              ↓
            </span>
          </a>
        )}
        <button
          ref={buttonRef}
          type="button"
          className="btn site-header__menu"
          aria-expanded={open}
          aria-controls="menu-sheet"
          onPointerEnter={prefetch}
          onFocus={prefetch}
          onClick={() => {
            setWanted(true);
            setOpen((o) => !o);
          }}
        >
          <span className="site-header__burger" aria-hidden="true" data-open={open}>
            <i />
            <i />
          </span>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {wanted && (
        <Suspense fallback={null}>
          <MenuSheet ref={sheetRef} open={open} reduced={reduced || paused} />
        </Suspense>
      )}
    </header>
  );
}
