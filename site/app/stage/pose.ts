// Shared pose mathematics. The CSS 3D tier and the WebGL tier both render from computePose(),
// so swapping between them happens at an identical pose.
// Conventions: Three.js axes (x right, y up, z toward the viewer), radians, lengths in monogram units
// except group.x / group.y / group.scale, which are stage pixels (scale = pixels per unit).

export const FOV_DEG = 22;
export const PART_COUNT = 6;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageInputs {
  /** Entrance, 0 (scattered) to 1 (assembled and settled). */
  intro: number;
  /** Hero to "Six layers" travel, 0 to 1. */
  travel: number;
  /** Per-part focus weight, 0 to 1 (damped by the clock). */
  focus: number[];
  /** True once any part is focused, damped 0 to 1. */
  focusAny: number;
  /** Pointer, -1 to 1, damped. */
  px: number;
  py: number;
  /** Small idle drift, radians. */
  drift: number;
}

export interface StageLayout {
  width: number;
  height: number;
  /** Where the assembled mark sits in the hero (stage pixels, top-left origin). */
  from: Rect;
  /** Where the separated stack sits in the "Six layers" band. */
  to: Rect;
  /** Narrow layouts use a gentler swing so the stack stays inside the screen. */
  compact: boolean;
  /**
   * A stage that scrolls with the page (phones) is seen from where the centre of the screen is at
   * each point of the travel: y0 at its start, y1 at its end (stage pixels), d the distance. So the
   * mark looks as it would on a full-screen stage. Absent: the stage's own centre.
   */
  eye?: { x: number; y0: number; y1: number; d: number };
}

export interface PartPose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0 to 1. */
  opacity: number;
  /** 0 = full brightness, 1 = dimmed (another layer is in focus). */
  dim: number;
}

export interface Pose {
  group: { x: number; y: number; scale: number; yaw: number; pitch: number };
  parts: PartPose[];
  /** Glass plates, 0 to 1. */
  plates: number;
  /** Engraved schematics on the plates, 0 to 1. */
  engrave: number;
  /** Layer labels, 0 to 1. */
  labels: number;
  /** Studio light rotation, radians (drives the specular sweep during the entrance). */
  light: number;
  /** The vanishing point (stage pixels, top-left origin) and its distance in pixels. */
  eye: { x: number; y: number; d: number };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const DEG = Math.PI / 180;

/** Order in which the strokes arrive: the four W bars, the arc, then the yellow crossbar last. */
export const ARRIVAL = [0, 1, 2, 3, 5, 4] as const;

/** Deterministic scatter for the entrance, per part. */
const SCATTER: { x: number; y: number; z: number; rx: number; ry: number; rz: number }[] = [
  { x: -46, y: 30, z: -260, rx: 0.5, ry: -0.9, rz: 0.22 },
  { x: -22, y: -34, z: -320, rx: -0.42, ry: 0.7, rz: -0.18 },
  { x: 12, y: 36, z: -380, rx: 0.36, ry: -0.6, rz: 0.26 },
  { x: 34, y: -26, z: -440, rx: -0.5, ry: 0.8, rz: -0.2 },
  { x: 96, y: 8, z: -300, rx: 0.2, ry: -1.1, rz: 0.4 },
  { x: 70, y: 40, z: -520, rx: -0.3, ry: 0.9, rz: -0.3 },
];

/** Depth spacing between layers: nearly touching when assembled, wide when separated. */
export const GAP_ASSEMBLED = 1.6;
export const GAP_SEPARATED = 30;

/** Perspective distance in pixels for a stage of this height (CSS `perspective`). */
export function perspectivePx(stageHeight: number) {
  return stageHeight / 2 / Math.tan((FOV_DEG * DEG) / 2);
}

export function computePose(s: StageInputs, l: StageLayout): Pose {
  // Entrance timing per part: staggered, each with an exponential ease.
  const stagger = 0.075;
  const span = 1 - stagger * (PART_COUNT - 1) - 0.18; // the last 18% is the settle
  const arrive: number[] = new Array(PART_COUNT).fill(0);
  ARRIVAL.forEach((partIndex, order) => {
    const t = clamp01((s.intro - order * stagger) / span);
    arrive[partIndex] = easeOutExpo(t);
  });
  const settle = smoothstep(0.62, 1, s.intro);

  // Travel from the hero to the layers band.
  const tv = easeInOutCubic(clamp01(s.travel));
  const separate = smoothstep(0.12, 0.88, s.travel);
  // Wide layouts: the mark drops clear of the hero's buttons, then swings left into its column well
  // before it descends to the section, so it flies down the empty side and never crosses the
  // heading on the right. Narrow layouts fall straight down (they pass behind the heading band).
  const tx = l.compact ? tv : smoothstep(0.05, 0.6, s.travel);

  // Group placement: lerp between the two anchor rectangles, in stage pixels.
  const fromCx = l.from.x + l.from.w / 2;
  const fromCy = l.from.y + l.from.h / 2;
  const toCx = l.to.x + l.to.w / 2;
  const toCy = l.to.y + l.to.h / 2;
  const fromScale = l.from.w / 184; // the mark is 184 units wide
  // Fit the separated stack (about 256 x 144 units on narrow layouts, 256 x 182 on wide ones,
  // labels included) to the slot's width and height, leaving room for the swing.
  const toScale = Math.min(l.to.w / (l.compact ? 268 : 236), l.to.h / (l.compact ? 156 : 190));
  const cx = lerp(fromCx, toCx, tx);
  const cy = lerp(fromCy, toCy, tv);
  const scale = lerp(fromScale, toScale, tv);

  // Orientation: frontal while assembling, then a rest angle, then the separated view.
  const restYaw = -15 * DEG;
  const restPitch = 7 * DEG;
  const sepYaw = (l.compact ? -30 : -38) * DEG;
  const sepPitch = (l.compact ? 14 : 17) * DEG;
  let yaw = lerp(lerp(-4 * DEG, restYaw, settle), sepYaw, tv);
  let pitch = lerp(lerp(0, restPitch, settle), sepPitch, tv);
  yaw += s.px * 7 * DEG * (1 - 0.4 * tv) + s.drift;
  pitch += -s.py * 4.5 * DEG * (1 - 0.4 * tv);

  const gap = lerp(GAP_ASSEMBLED, GAP_SEPARATED, separate);
  const mid = (PART_COUNT - 1) / 2;

  const parts: PartPose[] = [];
  for (let i = 0; i < PART_COUNT; i++) {
    const a = arrive[i]!;
    const sc = SCATTER[i]!;
    const inv = 1 - a;
    const f = s.focus[i] ?? 0;
    parts.push({
      x: sc.x * inv + f * 16,
      y: sc.y * inv,
      z: (mid - i) * gap + sc.z * inv + f * 10,
      rx: sc.rx * inv,
      ry: sc.ry * inv,
      rz: sc.rz * inv,
      opacity: smoothstep(0, 0.35, a),
      dim: clamp01(s.focusAny - f) * 0.62,
    });
  }

  return {
    group: { x: cx - l.width / 2, y: l.height / 2 - cy, scale, yaw, pitch },
    parts,
    plates: separate,
    engrave: smoothstep(0.35, 1, separate),
    labels: smoothstep(0.55, 1, separate),
    light: lerp(-1.5, 0, easeOutExpo(clamp01(s.intro * 1.1))) + s.px * 0.12,
    eye: l.eye
      ? { x: l.eye.x, y: lerp(l.eye.y0, l.eye.y1, clamp01(s.travel)), d: l.eye.d }
      : { x: l.width / 2, y: l.height / 2, d: perspectivePx(l.height) },
  };
}

export function restingInputs(): StageInputs {
  return {
    intro: 0,
    travel: 0,
    focus: new Array(PART_COUNT).fill(0),
    focusAny: 0,
    px: 0,
    py: 0,
    drift: 0,
  };
}
