import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { FOV_DEG, perspectivePx } from "../pose";
import { aimCamera } from "./view";

// Stage pixel (top-left origin) where a world point is drawn.
function pixel(cam: PerspectiveCamera, w: number, h: number, p: [number, number, number]) {
  cam.updateMatrixWorld();
  const v = new Vector3(...p).project(cam);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
}

describe("WebGL camera", () => {
  it("draws the screen plane one unit to a pixel, seen from an eye off the stage's centre", () => {
    const cam = new PerspectiveCamera(FOV_DEG, 1, 1, 10);
    const w = 360,
      h = 916;
    const eye = { x: 180, y: 300, d: perspectivePx(708) };
    aimCamera(cam, w, h, eye);
    // World origin at the stage centre, y up.
    const [x, y] = pixel(cam, w, h, [-150, 400, 0]);
    expect(x).toBeCloseTo(30, 6);
    expect(y).toBeCloseTo(58, 6);
    // Anything straight ahead of the eye, near or far, is drawn on the eye's own pixel.
    for (const z of [0, -400, -3000]) {
      const [ex, ey] = pixel(cam, w, h, [eye.x - w / 2, h / 2 - eye.y, z]);
      expect(ex).toBeCloseTo(eye.x, 4);
      expect(ey).toBeCloseTo(eye.y, 4);
    }
  });

  it("is the plain centred camera on a full-screen stage", () => {
    const cam = new PerspectiveCamera(FOV_DEG, 1, 1, 10);
    aimCamera(cam, 1440, 900, { x: 720, y: 450, d: perspectivePx(900) });
    expect(cam.view?.enabled ?? false).toBe(false);
    expect(cam.aspect).toBeCloseTo(1.6, 9);
    expect(cam.position.toArray()).toEqual([0, 0, perspectivePx(900)]);
    const [x, y] = pixel(cam, 1440, 900, [100, -50, 0]);
    expect(x).toBeCloseTo(820, 6);
    expect(y).toBeCloseTo(500, 6);
  });
});
