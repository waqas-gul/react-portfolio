import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUIET_MS, whenQuiet } from "./whenQuiet";

// A stand-in window: events, timers, and no requestIdleCallback (as in Safari).
function fakeWindow() {
  return Object.assign(new EventTarget(), {
    setTimeout: (cb: () => void, ms: number) => setTimeout(cb, ms),
    clearTimeout: (id: number) => clearTimeout(id),
  }) as unknown as Window;
}
const fire = (win: Window, type: string) => win.dispatchEvent(new Event(type));

describe("whenQuiet", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("waits for a first interaction", () => {
    const win = fakeWindow();
    const fn = vi.fn();
    whenQuiet(null, fn, win);
    vi.advanceTimersByTime(10_000);
    expect(fn).not.toHaveBeenCalled();
  });

  it("starts once scrolling has been quiet for a moment, and only once", () => {
    const win = fakeWindow();
    const fn = vi.fn();
    whenQuiet(null, fn, win);
    fire(win, "scroll");
    vi.advanceTimersByTime(QUIET_MS - 100);
    fire(win, "scroll"); // still scrolling: the wait starts again
    vi.advanceTimersByTime(QUIET_MS - 100);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
    fire(win, "scroll");
    vi.advanceTimersByTime(10_000);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("never starts while a finger is on the screen", () => {
    const win = fakeWindow();
    const fn = vi.fn();
    whenQuiet(null, fn, win);
    fire(win, "touchstart");
    vi.advanceTimersByTime(10_000);
    expect(fn).not.toHaveBeenCalled();
    fire(win, "touchend");
    vi.advanceTimersByTime(QUIET_MS + 10);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("can be cancelled", () => {
    const win = fakeWindow();
    const fn = vi.fn();
    const stop = whenQuiet(null, fn, win);
    fire(win, "pointerdown");
    stop();
    vi.advanceTimersByTime(10_000);
    expect(fn).not.toHaveBeenCalled();
  });
});
