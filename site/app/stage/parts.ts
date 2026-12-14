// The six strokes of the WG monogram, in monogram units.
// Source of truth: planning/brand/wg-monogram-on-dark.svg (viewBox 224 x 120).
// Here the origin is the centre of that viewBox and y points up (Three.js convention).

export type PartId = "interface" | "apps" | "services" | "data" | "delivery" | "devices";

export interface Part {
  id: PartId;
  /** Display number, 01 to 06, front to back in the separated stack. */
  n: string;
  label: string;
  /** Closed outline, counter-clockwise, y up. */
  outline: [number, number][];
  /** Rotation origin for the part's own entrance motion. */
  centroid: [number, number];
  /** Brushing direction in radians (along the stroke). */
  grain: number;
  finish: "bright" | "dark" | "polished" | "enamel";
}

const svg = (x: number, y: number): [number, number] => [x - 112, 60 - y];

const ARC = { cx: 56, cy: 0, outer: 36, inner: 20, from: Math.PI / 4, to: Math.PI * 2 };

function arcOutline(segments: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = ARC.from + ((ARC.to - ARC.from) * i) / segments;
    pts.push([ARC.cx + ARC.outer * Math.cos(t), ARC.cy + ARC.outer * Math.sin(t)]);
  }
  for (let i = segments; i >= 0; i--) {
    const t = ARC.from + ((ARC.to - ARC.from) * i) / segments;
    pts.push([ARC.cx + ARC.inner * Math.cos(t), ARC.cy + ARC.inner * Math.sin(t)]);
  }
  return pts;
}

function centroidOf(pts: [number, number][]): [number, number] {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}

const barGrain = Math.atan2(72, 21); // the W bars lean about 16 degrees from vertical

function bar(
  id: PartId,
  n: string,
  label: string,
  pts: [number, number][],
  lean: 1 | -1,
  finish: Part["finish"],
): Part {
  return {
    id,
    n,
    label,
    outline: pts,
    centroid: centroidOf(pts),
    grain: lean > 0 ? barGrain : Math.PI - barGrain,
    finish,
  };
}

export function makeParts(arcSegments = 72): Part[] {
  const arc = arcOutline(arcSegments);
  const cross: [number, number][] = [svg(168, 68), svg(204, 68), svg(204, 52), svg(168, 52)];
  return [
    bar(
      "interface",
      "01",
      "Interface",
      [svg(41, 96), svg(57, 96), svg(36, 24), svg(20, 24)],
      -1,
      "bright",
    ),
    bar("apps", "02", "Apps", [svg(41, 96), svg(57, 96), svg(78, 24), svg(62, 24)], 1, "dark"),
    bar(
      "services",
      "03",
      "Services",
      [svg(83, 96), svg(99, 96), svg(78, 24), svg(62, 24)],
      -1,
      "bright",
    ),
    bar("data", "04", "Data", [svg(83, 96), svg(99, 96), svg(120, 24), svg(104, 24)], 1, "dark"),
    {
      id: "delivery",
      n: "05",
      label: "Delivery",
      outline: cross,
      centroid: centroidOf(cross),
      grain: 0,
      finish: "enamel",
    },
    {
      id: "devices",
      n: "06",
      label: "Devices",
      outline: arc,
      centroid: centroidOf(arc),
      grain: 0,
      finish: "polished",
    },
  ];
}

/** Same outlines as SVG path data in the original 224 x 120 viewBox, for the CSS and static tiers. */
export function svgPath(part: Part): string {
  return (
    part.outline
      .map(([x, y], i) => `${i ? "L" : "M"}${(x + 112).toFixed(2)} ${(60 - y).toFixed(2)}`)
      .join("") + "Z"
  );
}

/** Monogram footprint in units. */
export const MARK = { width: 184, height: 72 };
/** Plate (glass layer) size in units. */
export const PLATE = { width: 206, height: 96 };
