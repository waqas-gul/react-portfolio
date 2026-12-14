// One clock for the hero object. GSAP writes targets (intro, travel); pointer and focus are damped
// here; the active renderer (CSS 3D or WebGL) is called once per frame with the resulting pose.
// When nothing is moving the loop stops, so an idle page costs nothing.

import {
  computePose,
  PART_COUNT,
  restingInputs,
  type Pose,
  type StageInputs,
  type StageLayout,
} from "./pose";

export type Renderer = (pose: Pose, inputs: StageInputs, layout: StageLayout) => void;

const DRIFT_SECONDS = 5;

export class StageClock {
  inputs: StageInputs = restingInputs();
  layout: StageLayout = {
    width: 1,
    height: 1,
    from: { x: 0, y: 0, w: 1, h: 1 },
    to: { x: 0, y: 0, w: 1, h: 1 },
    compact: false,
  };

  /** Targets that the damped inputs chase. */
  target = { travel: 0, px: 0, py: 0, layer: -1 };
  /** Set by GSAP while a tween runs, so the loop keeps going. */
  tweening = false;
  driftEnabled = true;

  private renderers = new Set<Renderer>();
  private raf = 0;
  private last = 0;
  private settledAt = 0;
  private driftStart = -1;
  private visible = true;
  lastPose: Pose | null = null;
  onFrame?: (dt: number) => void;

  add(r: Renderer) {
    this.renderers.add(r);
    this.wake();
    return () => this.renderers.delete(r);
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.wake();
  }

  wake = () => {
    if (this.raf || !this.visible || typeof window === "undefined") return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  };

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Render once without starting the loop (used after layout changes). */
  renderNow() {
    const pose = computePose(this.inputs, this.layout);
    this.lastPose = pose;
    for (const r of this.renderers) r(pose, this.inputs, this.layout);
  }

  private tick = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const s = this.inputs;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);

    let moving = this.tweening;
    const chase = (cur: number, to: number, rate: number) => {
      const next = cur + (to - cur) * k(rate);
      if (Math.abs(to - next) > 1e-4) moving = true;
      return Math.abs(to - next) > 1e-5 ? next : to;
    };

    s.travel = chase(s.travel, this.target.travel, 9);
    s.px = chase(s.px, this.target.px, 4.5);
    s.py = chase(s.py, this.target.py, 4.5);
    for (let i = 0; i < PART_COUNT; i++) {
      s.focus[i] = chase(s.focus[i] ?? 0, this.target.layer === i ? 1 : 0, 7);
    }
    s.focusAny = chase(s.focusAny, this.target.layer >= 0 ? 1 : 0, 7);

    // A slow breath for a few seconds after the entrance, then stillness (and no rendering).
    if (this.driftEnabled && s.intro >= 1 && s.travel < 0.02) {
      if (this.driftStart < 0) this.driftStart = now;
      const t = (now - this.driftStart) / 1000;
      if (t < DRIFT_SECONDS) {
        const env = Math.sin((Math.PI * t) / DRIFT_SECONDS);
        s.drift = Math.sin(t * 1.3) * 0.022 * env;
        moving = true;
      } else s.drift = 0;
    } else if (s.drift !== 0) {
      s.drift = chase(s.drift, 0, 5);
    }

    this.onFrame?.(dt);
    this.renderNow();

    if (moving) this.settledAt = now;
    // Keep rendering briefly after the last change so damping finishes cleanly.
    if (now - this.settledAt < 250) this.raf = requestAnimationFrame(this.tick);
  };

  /** Restart the idle drift (after the pointer leaves, for example). */
  resetDrift() {
    this.driftStart = -1;
  }
}
