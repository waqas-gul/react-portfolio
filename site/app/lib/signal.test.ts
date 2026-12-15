import { describe, expect, it } from "vitest";
import { bandLimit, finestHz, forEachSample } from "./signal";

describe("a moving trace (Scope)", () => {
  // The Zone card's canvas on a 360 px phone: 286 px wide, 4 s across it.
  const w = 286;
  const seconds = 4;

  it("slides its samples from frame to frame and never changes them", () => {
    const frame = (t0: number) => {
      const xAt = new Map<number, number>();
      forEachSample(w, seconds, t0, 1, (x, t) => xAt.set(t, x));
      return xAt;
    };
    const a = frame(12.3456);
    const b = frame(12.3456 + 1 / 60);
    const slide = (1 / 60) * (w / seconds);
    let shared = 0;
    for (const [t, x] of b) {
      const before = a.get(t);
      if (before === undefined) continue;
      shared++;
      expect(before - x).toBeCloseTo(slide, 6);
    }
    // Nearly every sample of the next frame is a sample of this one, moved left.
    expect(shared).toBeGreaterThan(w - 4);
  });

  it("reaches both edges, a sample at least every step", () => {
    const xs: number[] = [];
    forEachSample(w, seconds, 7.77, 1, (x) => xs.push(x));
    expect(xs[0]).toBeLessThanOrEqual(0);
    expect(xs.at(-1)).toBeGreaterThanOrEqual(w);
    for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBeCloseTo(1, 9);
  });

  it("leaves out detail finer than the canvas can draw", () => {
    const c = {
      parts: [
        { f: 10, a: 1, p: 0 },
        { f: 17, a: 1, p: 0.5 },
        { f: 30, a: 1, p: 1 },
      ],
    };
    const d = bandLimit(c, 20);
    // Up to three quarters of the limit: as it was. Then fading out, gone at the limit.
    expect(d.parts).toHaveLength(2);
    expect(d.parts[0]).toEqual({ f: 10, a: 1, p: 0 });
    expect(d.parts[1]!.f).toBe(17);
    expect(d.parts[1]!.a).toBeCloseTo(0.6, 9);
    expect(d.parts[1]!.p).toBe(0.5);
  });

  it("draws waves no narrower than 3 px: phones lose the fast bands, desktops keep them", () => {
    expect(finestHz(286, 4)).toBeCloseTo(23.8, 1);
    expect(finestHz(620, 4)).toBeCloseTo(51.7, 1);
  });
});
