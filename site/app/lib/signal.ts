// Synthetic EEG-like traces for the Zone pages. Generated from a fixed formula (sums of sines in the
// usual EEG bands plus seeded noise); they depict no person and no real recording, and every place
// they appear is labelled "synthetic signal".

export const BANDS = [
  { id: "delta", name: "Delta", hz: [1, 4] },
  { id: "theta", name: "Theta", hz: [4, 8] },
  { id: "alpha", name: "Alpha", hz: [8, 13] },
  { id: "beta", name: "Beta", hz: [13, 30] },
  { id: "gamma", name: "Gamma", hz: [30, 45] },
] as const;

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export interface Channel {
  /** Component frequencies (Hz), amplitudes and phases. */
  parts: { f: number; a: number; p: number }[];
}

export function makeChannel(seed: number, mix = [0.5, 0.45, 1, 0.42, 0.16]): Channel {
  const r = rng(seed);
  const parts: Channel["parts"] = [];
  BANDS.forEach((b, i) => {
    for (let k = 0; k < 3; k++) {
      const f = b.hz[0] + r() * (b.hz[1] - b.hz[0]);
      parts.push({
        f,
        a: (mix[i] ?? 0.3) * (0.5 + r() * 0.6) * (1 / (1 + f / 22)),
        p: r() * Math.PI * 2,
      });
    }
  });
  return { parts };
}

/** Value at time t (seconds), roughly in -1..1. */
export function valueAt(c: Channel, t: number, gain = 1): number {
  let v = 0;
  for (const q of c.parts) v += q.a * Math.sin(2 * Math.PI * q.f * t + q.p);
  // Slow wander, like electrode drift.
  v += 0.25 * Math.sin(2 * Math.PI * 0.21 * t + 1.3);
  return (v / 1.9) * gain;
}

/**
 * The samples of a moving trace: `seconds` of signal across `w` px from time `t0`, one every `step`
 * px, as fn(x, t). They lie on a fixed grid of the signal's own time, not of the screen, so as `t0`
 * advances each sample keeps its moment (and value) and only slides left: the trace scrolls. Taken
 * at fixed screen positions instead, every frame lands on new moments, and on a narrow canvas the
 * fast waves come out different each time: the line flickers. The first and last samples lie just
 * outside the window, so the line reaches both edges.
 */
export function forEachSample(
  w: number,
  seconds: number,
  t0: number,
  step: number,
  fn: (x: number, t: number) => void,
) {
  if (!(w > 0 && seconds > 0 && step > 0)) return; // not laid out yet
  const pxPerSecond = w / seconds;
  const dt = step / pxPerSecond;
  const last = Math.ceil((t0 + seconds) / dt);
  for (let k = Math.floor(t0 / dt); k <= last; k++) {
    const t = k * dt;
    fn((t - t0) * pxPerSecond, t);
  }
}

/** The fastest wave a trace of `seconds` across `w` px can draw: one wave per 3 px. */
export const finestHz = (w: number, seconds: number) => w / seconds / 3;

/**
 * The channel without its waves faster than `maxHz`: up to three quarters of it as they were, then
 * fading out, gone at the limit.
 */
export function bandLimit(c: Channel, maxHz: number): Channel {
  const parts: Channel["parts"] = [];
  for (const q of c.parts) {
    const k = Math.min(1, (maxHz - q.f) / (0.25 * maxHz));
    if (k > 0) parts.push(k < 1 ? { ...q, a: q.a * k } : q);
  }
  return { parts };
}

/** SVG path for a trace across `w` x `h`, covering `seconds` of signal starting at `t0`. */
export function tracePath(
  c: Channel,
  {
    w,
    h,
    seconds,
    t0 = 0,
    step = 2,
    gain = 1,
  }: {
    w: number;
    h: number;
    seconds: number;
    t0?: number;
    step?: number;
    gain?: number;
  },
): string {
  let d = "";
  for (let x = 0; x <= w; x += step) {
    const t = t0 + (x / w) * seconds;
    const y = h / 2 - valueAt(c, t, gain) * (h / 2) * 0.9;
    d += `${x ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
