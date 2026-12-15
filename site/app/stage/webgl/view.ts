import type { PerspectiveCamera } from "three";

/**
 * Aims the camera so WebGL draws what the CSS tier draws: on the screen plane (z = 0, origin at the
 * stage centre, y up) one unit is one pixel, seen from `eye` (stage pixels, top-left origin) at
 * distance `eye.d`. An eye away from the stage's centre (the phone stage, which scrolls with the
 * page) needs an off-centre frustum: the full frame is what the field of view takes in at that
 * distance, centred on the eye, and the stage is a window into it.
 */
export function aimCamera(
  cam: PerspectiveCamera,
  w: number,
  h: number,
  eye: { x: number; y: number; d: number },
) {
  const ex = eye.x - w / 2;
  const ey = h / 2 - eye.y;
  const fullH = 2 * eye.d * Math.tan((cam.fov * Math.PI) / 360);
  // The full frame keeps the canvas's aspect, which React Three Fiber applies again on a resize.
  const fullW = (fullH * w) / h;
  cam.position.set(ex, ey, eye.d);
  cam.near = eye.d * 0.05;
  cam.far = eye.d * 8;
  cam.aspect = w / h;
  if (Math.abs(ex) < 0.01 && Math.abs(ey) < 0.01 && Math.abs(fullH - h) < 0.01)
    cam.clearViewOffset();
  else cam.setViewOffset(fullW, fullH, fullW / 2 - w / 2 - ex, fullH / 2 - h / 2 + ey, w, h);
  cam.updateProjectionMatrix();
}
