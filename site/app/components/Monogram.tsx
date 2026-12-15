// The flat Six Strokes mark (planning/brand/wg-monogram-on-dark.svg), drawn back to front.

interface Props {
  className?: string;
  title?: string;
  /** "dark" ground: platinum strokes, yellow crossbar. "ink": one colour for light grounds. */
  tone?: "dark" | "ink";
}

export function Monogram({ className, title, tone = "dark" }: Props) {
  const a = tone === "ink" ? "#0E1013" : "#E9EAED";
  const b = tone === "ink" ? "#0E1013" : "#AEB3BD";
  const bar = tone === "ink" ? "#0E1013" : "#F5E133";
  return (
    <svg
      viewBox="0 0 224 120"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* The classes let the light theme recolour the dark-ground mark (site.css). */}
      <polygon className="mono-back" points="83,96 99,96 120,24 104,24" fill={b} />
      <polygon className="mono-front" points="62,24 78,24 99,96 83,96" fill={a} />
      <polygon className="mono-back" points="41,96 57,96 78,24 62,24" fill={b} />
      <polygon className="mono-front" points="20,24 36,24 57,96 41,96" fill={a} />
      <path
        className="mono-arc"
        d="M187.8 40.2 A28 28 0 1 0 196 60"
        fill="none"
        stroke={a}
        strokeWidth="16"
      />
      <rect className="mono-bar" x="168" y="52" width="36" height="16" fill={bar} />
    </svg>
  );
}
