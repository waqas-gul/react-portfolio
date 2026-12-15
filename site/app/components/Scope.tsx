import { useEffect, useRef } from "react";
import { useMotion } from "~/lib/motion";
import { makeChannel, valueAt, type Channel } from "~/lib/signal";
import { useTheme } from "~/lib/theme";

// A canvas oscilloscope for synthetic EEG-like traces. Streams while visible and motion is allowed;
// otherwise draws one still frame. In "scrub" mode the caller drives the time axis (scroll).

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
      visible = false;
    const start = performance.now();

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const draw = (t0: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Grid: one line per 0.5 s, and a centre line per channel.
      ctx.strokeStyle = gridColour;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const step = w / (seconds * 2);
      const offset = ((t0 * 2) % 1) * step;
      for (let x = -offset; x < w; x += step) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
      }
      const band = h / chans.length;
      chans.forEach((_, i) => {
        const y = Math.round(band * (i + 0.5)) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      });
      ctx.stroke();

      chans.forEach((c, i) => {
        const mid = band * (i + 0.5);
        ctx.strokeStyle = strokes[i % strokes.length]!;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const t = t0 + (x / w) * seconds;
          const g = gainRef.current ? gainRef.current(t, i) : 1;
          const y = mid - valueAt(c, t, g) * band * 0.42;
          if (x) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
        const label = labels[i];
        if (label) {
          ctx.fillStyle = labelColour;
          ctx.font = "500 11px 'JetBrains Mono Variable', ui-monospace, monospace";
          ctx.fillText(label, 8, band * i + 16);
        }
      });
    };

    const frame = () => {
      raf = 0;
      const t = timeRef.current ? timeRef.current() : (performance.now() - start) / 1000;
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
