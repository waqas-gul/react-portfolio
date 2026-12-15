import type { CSSProperties } from "react";
import { makeParts, svgPath } from "~/stage/parts";

// The monogram's six strokes, scattered: used by the 404 page, where there is nothing to assemble.

const PARTS = makeParts(48);
const SCATTER = [
  { x: -46, y: -28, r: -24 },
  { x: -8, y: 34, r: 38 },
  { x: 30, y: -38, r: -52 },
  { x: 58, y: 26, r: 18 },
  { x: 76, y: -12, r: 64 },
  { x: -70, y: 30, r: -12 },
];
const FILL: Record<string, string> = {
  bright: "#E9EAED",
  dark: "#AEB3BD",
  polished: "#D5D8DD",
  enamel: "#F5E133",
};

export function ScatteredMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-60 -50 344 220" className={className} aria-hidden="true" focusable="false">
      {PARTS.map((p, i) => {
        const s = SCATTER[i]!;
        const [cx, cy] = p.centroid;
        return (
          <g
            key={p.id}
            className="scatter__part"
            style={
              {
                "--i": i,
                "--x": `${s.x}px`,
                "--y": `${s.y}px`,
                "--r": `${s.r}deg`,
                transformOrigin: `${cx + 112}px ${60 - cy}px`,
              } as CSSProperties
            }
          >
            <path className={`sm-${p.finish}`} d={svgPath(p)} fill={FILL[p.finish]} />
          </g>
        );
      })}
    </svg>
  );
}
