import { describe, expect, it } from "vitest";
import { makeParts, svgPath } from "./parts";
import { computePose, perspectivePx, restingInputs, type StageLayout } from "./pose";
import { chooseTier, type Capabilities } from "./tier";

const layout: StageLayout = {
  width: 1440,
  height: 900,
  from: { x: 800, y: 500, w: 368, h: 144 },
  to: { x: 120, y: 300, w: 472, h: 300 },
  compact: false,
};

describe("parts", () => {
  it("has six strokes whose footprint matches the 184 x 72 mark", () => {
    const parts = makeParts();
    expect(parts.map((p) => p.id)).toEqual([
      "interface",
      "apps",
      "services",
      "data",
      "delivery",
      "devices",
    ]);
    const xs = parts.flatMap((p) => p.outline.map(([x]) => x));
    const ys = parts.flatMap((p) => p.outline.map(([, y]) => y));
    expect(Math.min(...xs)).toBeCloseTo(-92, 5);
    expect(Math.max(...xs)).toBeCloseTo(92, 5);
    expect(Math.min(...ys)).toBeCloseTo(-36, 5);
    expect(Math.max(...ys)).toBeCloseTo(36, 5);
  });

  it("round-trips to the original SVG coordinates", () => {
    const first = makeParts()[0]!;
    expect(svgPath(first).startsWith("M41.00 96.00")).toBe(true);
  });
});

describe("pose", () => {
  it("starts scattered and invisible, ends assembled at the hero anchor", () => {
    const start = computePose(restingInputs(), layout);
    expect(start.parts.every((p) => p.opacity === 0)).toBe(true);

    const done = computePose({ ...restingInputs(), intro: 1 }, layout);
    expect(done.parts.every((p) => p.opacity === 1)).toBe(true);
    expect(done.parts.every((p) => Math.abs(p.x) < 1e-9 && Math.abs(p.rx) < 1e-9)).toBe(true);
    // Centred on the hero anchor (stage centre origin, y up).
    expect(done.group.x).toBeCloseTo(800 + 184 - 720, 5);
    expect(done.group.y).toBeCloseTo(450 - (500 + 72), 5);
    expect(done.group.scale).toBeCloseTo(2, 5);
    expect(done.plates).toBe(0);
  });

  it("separates the layers by the end of the travel", () => {
    const sep = computePose({ ...restingInputs(), intro: 1, travel: 1 }, layout);
    expect(sep.plates).toBe(1);
    expect(sep.labels).toBe(1);
    const zs = sep.parts.map((p) => p.z);
    expect(zs[0]! - zs[5]!).toBeCloseTo(150, 5); // five gaps of 30 units
  });

  it("on wide layouts drops first, then swings into its column well before it descends", () => {
    const at = (travel: number) =>
      computePose({ ...restingInputs(), intro: 1, travel }, layout).group;
    const from = at(0),
      to = at(1);
    const across = (t: number) => (at(t).x - from.x) / (to.x - from.x);
    const down = (t: number) => (at(t).y - from.y) / (to.y - from.y);
    expect(across(0.1)).toBeLessThan(0.05); // clear of the hero's buttons
    expect(across(0.6)).toBeGreaterThan(0.99); // in its column...
    expect(down(0.6)).toBeLessThan(0.75); // ...while still on its way down
  });

  it("fits the separated stack to a short slot as well as a narrow one", () => {
    const strip = { ...layout, compact: true, to: { x: 33, y: 72, w: 754, h: 283 } };
    const sep = computePose({ ...restingInputs(), intro: 1, travel: 1 }, strip);
    expect(sep.group.scale).toBeCloseTo(283 / 156, 5);
    const phone = { ...strip, to: { x: 20, y: 72, w: 350, h: 240 } };
    expect(computePose({ ...restingInputs(), intro: 1, travel: 1 }, phone).group.scale).toBeCloseTo(
      350 / 268,
      5,
    );
  });

  it("dims every layer except the focused one", () => {
    const focus = [0, 0, 1, 0, 0, 0];
    const p = computePose({ ...restingInputs(), intro: 1, travel: 1, focus, focusAny: 1 }, layout);
    expect(p.parts[2]!.dim).toBe(0);
    expect(p.parts[0]!.dim).toBeGreaterThan(0.5);
  });

  it("matches CSS perspective to the WebGL field of view", () => {
    // 22 degree vertical field of view on a 900 px stage.
    expect(perspectivePx(900)).toBeCloseTo(450 / Math.tan((11 * Math.PI) / 180), 6);
  });

  it("looks from the centre of a full-screen stage", () => {
    const p = computePose({ ...restingInputs(), intro: 1, travel: 0.4 }, layout);
    expect(p.eye).toEqual({ x: 720, y: 450, d: perspectivePx(900) });
  });

  it("on a stage that scrolls with the page, looks from the screen's centre for that travel", () => {
    const phone: StageLayout = {
      ...layout,
      width: 360,
      height: 916,
      compact: true,
      eye: { x: 180, y0: 254, y1: 1680, d: perspectivePx(708) },
    };
    const eye = (travel: number) =>
      computePose({ ...restingInputs(), intro: 1, travel }, phone).eye;
    expect(eye(0)).toEqual({ x: 180, y: 254, d: perspectivePx(708) });
    expect(eye(0.5).y).toBeCloseTo(967, 6);
    expect(eye(1.3).y).toBe(1680);
  });
});

const desktop: Capabilities = {
  reducedMotion: false,
  paused: false,
  saveData: false,
  width: 1440,
  finePointer: true,
  cores: 8,
  memory: 8,
  webgl2: true,
  perfCaveat: false,
};

describe("tier", () => {
  it("gives capable desktops the full WebGL scene", () => {
    expect(chooseTier(desktop)).toMatchObject({ tier: 2, quality: "high" });
  });
  it("falls back to CSS 3D without WebGL 2 or with software rendering", () => {
    expect(chooseTier({ ...desktop, webgl2: false }).tier).toBe(1);
    expect(chooseTier({ ...desktop, perfCaveat: true }).tier).toBe(1);
  });
  it("uses the static drawing for reduced motion, pause and data saver", () => {
    expect(chooseTier({ ...desktop, reducedMotion: true }).tier).toBe(0);
    expect(chooseTier({ ...desktop, paused: true }).tier).toBe(0);
    expect(chooseTier({ ...desktop, saveData: true }).tier).toBe(0);
  });
  it("gives capable phones a lite WebGL scene, loaded after the first interaction", () => {
    const phone = { ...desktop, width: 390, finePointer: false, cores: 8, memory: 8 };
    expect(chooseTier(phone)).toMatchObject({
      tier: 2,
      quality: "lite",
      deferUntilInteraction: true,
    });
    expect(chooseTier({ ...phone, cores: 4 }).tier).toBe(1);
  });
  it("honours the review override", () => {
    expect(chooseTier({ ...desktop, reducedMotion: true }, "2").tier).toBe(2);
  });
});
