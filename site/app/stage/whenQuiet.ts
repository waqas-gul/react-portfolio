// Runs `fn` once: after the visitor's first interaction, at the first quiet moment (no scrolling and
// no finger on the screen for QUIET_MS) while `target` is on screen.
//
// Used to start the phone WebGL stage. Creating the WebGL context and compiling its shaders holds the
// page for most of a second on a mid-range phone (Infinix X670 in Chrome 159: about 0.75 s, as it has
// no parallel shader compilation). Started by the first touch, that pause fell in the middle of the
// first scroll, and the mark froze, then jumped. Until WebGL is ready the CSS tier carries the mark,
// at the same pose.

export const QUIET_MS = 500;

const ACTIVITY = ["pointerdown", "touchstart", "touchmove", "scroll", "keydown", "wheel"] as const;

/** Returns a function that cancels the wait. */
export function whenQuiet(
  target: Element | null,
  fn: () => void,
  win: Window = window,
): () => void {
  let interacted = false;
  let touching = false;
  let inView = true;
  let done = false;
  let timer: number | undefined;
  let idle: number | undefined;

  const requestIdle =
    typeof win.requestIdleCallback === "function"
      ? (cb: () => void) => win.requestIdleCallback(cb, { timeout: 1000 })
      : (cb: () => void) => win.setTimeout(cb, 1);
  const cancelIdle =
    typeof win.cancelIdleCallback === "function"
      ? (id: number) => win.cancelIdleCallback(id)
      : (id: number) => win.clearTimeout(id);

  const clear = () => {
    if (timer !== undefined) win.clearTimeout(timer);
    if (idle !== undefined) cancelIdle(idle);
    timer = idle = undefined;
  };
  const settle = () => {
    if (done) return;
    clear();
    if (!interacted || touching || !inView) return;
    timer = win.setTimeout(() => {
      timer = undefined;
      idle = requestIdle(() => {
        idle = undefined;
        if (done || touching || !inView) return;
        stop();
        fn();
      });
    }, QUIET_MS);
  };
  const onActivity = (e: Event) => {
    interacted = true;
    if (e.type === "touchstart") touching = true;
    settle();
  };
  const onTouchEnd = (e: Event) => {
    touching = ((e as TouchEvent).touches?.length ?? 0) > 0;
    settle();
  };
  const io =
    target && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          inView = !!entry?.isIntersecting;
          settle();
        })
      : null;

  for (const type of ACTIVITY) win.addEventListener(type, onActivity, { passive: true });
  win.addEventListener("touchend", onTouchEnd, { passive: true });
  win.addEventListener("touchcancel", onTouchEnd, { passive: true });
  if (io && target) io.observe(target);

  function stop() {
    done = true;
    clear();
    for (const type of ACTIVITY) win.removeEventListener(type, onActivity);
    win.removeEventListener("touchend", onTouchEnd);
    win.removeEventListener("touchcancel", onTouchEnd);
    io?.disconnect();
  }
  return stop;
}
