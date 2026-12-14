import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Motion preference: the system "reduce motion" setting and this site's own "Pause motion" control
// mean the same thing. The class on <html> is set before first paint by MOTION_BOOT (see root.tsx)
// so CSS entrances never flash.

const KEY = "wg-motion";

export const MOTION_BOOT = `(function(){try{var d=document.documentElement;var p=localStorage.getItem("${KEY}")==="paused";var r=matchMedia("(prefers-reduced-motion: reduce)").matches;if(p)d.setAttribute("data-motion","off");if(!p&&!r)d.classList.add("motion-ok");d.classList.add("js");}catch(e){}})();`;

interface MotionState {
  /** True when animation may run. */
  allowed: boolean;
  paused: boolean;
  reduced: boolean;
  setPaused: (p: boolean) => void;
  ready: boolean;
}

const Ctx = createContext<MotionState>({
  allowed: false,
  paused: false,
  reduced: false,
  setPaused: () => {},
  ready: false,
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const [paused, setPausedState] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    try {
      setPausedState(localStorage.getItem(KEY) === "paused");
    } catch {
      /* storage unavailable: default to running */
    }
    setReady(true);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const setPaused = useCallback((p: boolean) => {
    setPausedState(p);
    try {
      if (p) localStorage.setItem(KEY, "paused");
      else localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    const d = document.documentElement;
    if (paused) d.setAttribute("data-motion", "off");
    else d.removeAttribute("data-motion");
    d.classList.toggle("motion-ok", !paused && !reduced);
  }, [paused, reduced, ready]);

  const value = useMemo(
    () => ({ allowed: ready && !paused && !reduced, paused, reduced, setPaused, ready }),
    [paused, reduced, setPaused, ready],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useMotion = () => useContext(Ctx);
