import { projectStack } from "./project";

// Tier 0: a flat drawing of the 3D stack, computed at build time from the same pose maths.

const FILL: Record<string, { face: string; side: string }> = {
  bright: { face: "#E9EAED", side: "#5C6169" },
  dark: { face: "#AEB3BD", side: "#4A4F57" },
  polished: { face: "#E9EAED", side: "#5C6169" },
  enamel: { face: "#F5E133", side: "#9C8F1E" },
};

interface Props {
  variant: "assembled" | "separated";
  className?: string;
}

const ASSEMBLED = projectStack({ yaw: -15, pitch: 7, gap: 1.6 });
const SEPARATED = projectStack({ yaw: -38, pitch: 17, gap: 30, plates: true });

export function StaticStack({ variant, className }: Props) {
  const d = variant === "assembled" ? ASSEMBLED : SEPARATED;
  return (
    <svg viewBox={d.viewBox} className={className} aria-hidden="true" focusable="false">
      {d.parts.map((p, k) => {
        const plate = d.plates[k];
        const label = d.labels[k];
        const c = FILL[p.finish]!;
        return (
          <g key={p.id}>
            {/* The classes carry the light theme's colours (site.css). */}
            {plate && (
              <path
                className="ss-plate"
                d={plate.d}
                fill="rgba(25,28,33,0.55)"
                stroke="rgba(233,234,237,0.38)"
                strokeWidth="0.8"
              />
            )}
            <path className={`ss-side ss-${p.finish}`} d={p.side} fill={c.side} />
            <path className={`ss-face ss-${p.finish}`} d={p.d} fill={c.face} />
            {label && (
              <text
                className="ss-label"
                x={label.x}
                y={label.y - 3}
                fill="#A9AEB8"
                fontSize="9"
                fontFamily="ui-monospace, monospace"
              >
                {label.n}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
