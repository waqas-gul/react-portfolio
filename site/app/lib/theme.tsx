import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

// Light or dark. A first visit follows the device's setting, and keeps following it while the page
// is open; once the switch in the header is used, that choice is kept on this device. THEME_BOOT
// (root.tsx) runs as the head is parsed, before first paint: it sets data-theme on <html>, so a page
// never shows the wrong colours first, and adds the theme-color tag for the browser's own bar. React
// does not render that tag: once its colour had changed, React would not recognise it and would add
// a second one. Without JavaScript the site is dark.

export type Theme = "light" | "dark";

const KEY = "wg-theme";

/** The browser's own colour (a phone's address bar) for each theme: the page ground. */
export const THEME_COLOR: Record<Theme, string> = { dark: "#0A0B0D", light: "#F2F3F4" };

export const THEME_BOOT = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";d.setAttribute("data-theme",t);var m=document.createElement("meta");m.name="theme-color";m.content=t==="light"?"${THEME_COLOR.light}":"${THEME_COLOR.dark}";document.head.appendChild(m)})();`;

const chosen = (): Theme | null => {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
};

const current = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";

function paint(t: Theme) {
  document.documentElement.setAttribute("data-theme", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
}

interface ThemeState {
  theme: Theme;
  /** Switches and remembers. `from` is where the new colours open from (the switch). */
  setTheme: (t: Theme, from?: { x: number; y: number }) => void;
}

const Ctx = createContext<ThemeState>({ theme: "dark", setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setState] = useState<Theme>("dark");

  useEffect(() => {
    setState(current());
    const mq = matchMedia("(prefers-color-scheme: light)");
    const follow = () => {
      if (chosen()) return;
      const t = mq.matches ? "light" : "dark";
      paint(t);
      setState(t);
    };
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, []);

  const setTheme = useCallback((t: Theme, from?: { x: number; y: number }) => {
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* storage unavailable: the switch still works for this page */
    }
    // Synchronous, so the sculpture and every other reader has turned before a snapshot is taken.
    const swap = () => flushSync(() => (paint(t), setState(t)));
    const d = document.documentElement;
    if (!d.classList.contains("motion-ok") || typeof document.startViewTransition !== "function") {
      swap();
      return;
    }
    // The new colours open as a circle from the switch (app.css, "vt-theme").
    const x = from?.x ?? window.innerWidth / 2;
    const y = from?.y ?? 0;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    d.style.setProperty("--vt-x", `${x}px`);
    d.style.setProperty("--vt-y", `${y}px`);
    d.style.setProperty("--vt-r", `${Math.ceil(r)}px`);
    d.classList.add("vt-theme");
    document.startViewTransition(swap).finished.finally(() => {
      d.classList.remove("vt-theme");
      for (const p of ["--vt-x", "--vt-y", "--vt-r"]) d.style.removeProperty(p);
    });
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
