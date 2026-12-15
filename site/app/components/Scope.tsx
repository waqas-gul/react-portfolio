import { useEffect, useRef } from "react";
import { useMotion } from "~/lib/motion";
import {
  bandLimit,
  finestHz,
  forEachSample,
  makeChannel,
  valueAt,
  type Channel,
} from "~/lib/signal";
import { useTheme } from "~/lib/theme";

// A canvas oscilloscope for synthetic EEG-like traces. Streams while visible and motion is allowed;
// otherwise draws one still frame. In "scrub" mode the caller drives the time axis (scroll).
// The traces slide rather than redraw: each sample keeps its moment as it moves (forEachSample), and
// waves too fast for the canvas's width are left out (bandLimit). On a phone the card is under 300 px
// wide, and sampled at fixed screen positions its lines changed shape on every frame.

export interface ScopeProps {
  seeds: number[];
  labels?: string[];
  seconds?: number;
  /** Stroke colours per channel. Without them (and the grid), the theme's --scope-* colours. */
  colors?: string[];
  grid?: string;
  className?: string;
  ariaLabel: string;
  /** Scrub mode: return the time offset (seconds) to draw; called every frame while visible. */
  time?: () => number;
  /** Per-channel gain over time (for "noise before pairing" effects). */
  gain?: (t: number, ch: number) => number;
  height?: number;
}

export function Scope({
  seeds,
  labels = [],
  seconds = 4,
  colors,
  grid,
  className = "",
  ariaLabel,
  time,
  gain,
}: ScopeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { allowed } = useMotion();
  const { theme } = useTheme();
  const timeRef = useRef(time);
  const gainRef = useRef(gain);
  timeRef.current = time;
  gainRef.current = gain;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const chans: Channel[] = seeds.map((s) => makeChannel(s));
    // Read once per theme (the effect runs again on a switch), not on every frame.
    const css = getComputedStyle(canvas);
    const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const strokes = colors ?? [token("--scope-1", "#E9EAED"), token("--scope-2", "#A9AEB8")];
    const gridColour = grid ?? token("--scope-grid", "rgba(233,234,237,0.07)");
    const labelColour = token("--scope-label", "rgba(169,174,184,0.9)");
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      visible = false,
      drawn: Channel[] = chans;
    const start = performance.now();

    const size = () => {
      // The screen's own pixels (3 per CSS pixel on many phones): lines are sharp where they are
      // shown, and move by a third of a pixel rather than by whole ones.
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      drawn = chans.map((c) => bandLimit(c, finestHz(w, seconds)));
    };

    const draw = (t0: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Grid: one line per 0.5 s, moving with the traces, and a centre line per channel. The moving
      // lines sit on whole screen pixels, so they stay sharp and keep pace with the traces.
      ctx.strokeStyle = gridColour;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const step = w / (seconds * 2);
      const offset = ((t0 * 2) % 1) * step;
      const odd = Math.round(dpr) % 2 ? 0.5 : 0;
      for (let x = -offset; x < w; x += step) {
        const sx = (Math.round(x * dpr) + odd) / dpr;
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, h);
      }
      const band = h / chans.length;
      chans.forEach((_, i) => {
        const y = Math.round(band * (i + 0.5)) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      });
      ctx.stroke();

      drawn.forEach((c, i) => {
        const mid = band * (i + 0.5);
        ctx.strokeStyle = strokes[i % strokes.length]!;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = "round";
        ctx.beginPath();
        let first = true;
        forEachSample(w, seconds, t0, 1, (x, t) => {
          const g = gainRef.current ? gainRef.current(t, i) : 1;
          const y = mid - valueAt(c, t, g) * band * 0.42;
          if (first) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          first = false;
        });
        ctx.stroke();
        const label = labels[i];
        if (label) {
          ctx.fillStyle = labelColour;
          ctx.font = "500 11px 'JetBrains Mono Variable', ui-monospace, monospace";
          ctx.fillText(label, 8, band * i + 16);
        }
      });
    };

    // Timed by the frame, not by when this callback happens to run: the traces move the same
    // distance every frame.
    const frame = (now: number) => {
      raf = 0;
      const t = timeRef.current ? timeRef.current() : (now - start) / 1000;
      draw(t);
      if (visible && (allowed || timeRef.current)) raf = requestAnimationFrame(frame);
    };

    size();
    draw(timeRef.current ? timeRef.current() : 0);
    const ro = new ResizeObserver(() => {
      size();
      draw(timeRef.current ? timeRef.current() : (performance.now() - start) / 1000);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible && !raf && (allowed || timeRef.current)) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, seeds.join(","), seconds, theme]);

  return <canvas ref={ref} className={`scope ${className}`} role="img" aria-label={ariaLabel} />;
}
