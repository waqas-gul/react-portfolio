// Projects the six strokes (and optionally their plates) through the same rotation and perspective
// as the live tiers, producing flat SVG paths. Used for Tier 0: no JavaScript, reduced motion,
// "Pause motion" and data saver all get this drawing, rendered into the HTML at build time.

import { makeParts, PLATE } from "./parts";

const DEG = Math.PI / 180;

export interface StaticDrawing {
  viewBox: string;
  parts: { id: string; d: string; side: string; n: string; label: string; finish: string }[];
  plates: { d: string }[];
  labels: { x: number; y: number; text: string; n: string }[];
}

export function projectStack(opts: {
  yaw: number;
  pitch: number;
  gap: number;
  plates?: boolean;
  depth?: number;
}): StaticDrawing {
  const { yaw, pitch, gap, plates = false, depth = 9 } = opts;
  const parts = makeParts(48);
  const cy = Math.cos(yaw * DEG),
    sy = Math.sin(yaw * DEG);
  const cp = Math.cos(pitch * DEG),
    sp = Math.sin(pitch * DEG);
  const D = 1400;
  const pts: [number, number][] = [];

  const project = (x: number, y: number, z: number): [number, number] => {
    // Ry(yaw) then Rx(pitch), as in the live tiers.
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const k = D / (D - z2);
    const p: [number, number] = [x1 * k, -y2 * k];
    pts.push(p);
    return p;
  };
  const path = (ring: [number, number][]) =>
    ring.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z";

  const mid = (parts.length - 1) / 2;
  const outParts: StaticDrawing["parts"] = [];
  const outPlates: StaticDrawing["plates"] = [];
  const labels: StaticDrawing["labels"] = [];

  // Back to front so nearer strokes overlap farther ones.
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]!;
    const z = (mid - i) * gap;
    if (plates) {
      const w = PLATE.width / 2,
        h = PLATE.height / 2,
        pz = z - depth / 2 - 3.2;
      outPlates.push({
        d: path([project(-w, -h, pz), project(w, -h, pz), project(w, h, pz), project(-w, h, pz)]),
      });
      const [lx, ly] = project(-w, h + 5, pz);
      labels.push({ x: lx, y: ly, text: part.label, n: part.n });
    }
    const back = part.outline.map(([x, y]) => project(x, y, z - depth / 2));
    const front = part.outline.map(([x, y]) => project(x, y, z + depth / 2));
    outParts.push({
      id: part.id,
      d: path(front),
      side: path(back),
      n: part.n,
      label: part.label,
      finish: part.finish,
    });
  }

  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const pad = plates ? 26 : 6;
  const x0 = Math.min(...xs) - pad,
    y0 = Math.min(...ys) - pad;
  const w = Math.max(...xs) - x0 + pad + (plates ? 40 : 0),
    h = Math.max(...ys) - y0 + pad;
  return {
    viewBox: `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`,
    parts: outParts,
    plates: outPlates,
    labels,
  };
}
