import { BANDS, makeChannel, tracePath } from "~/lib/signal";

// Static synthetic figures for the three Zone studies (used where an image is needed and no
// approved imagery exists). Computed at build time; labelled as synthetic where shown at size.

const L = makeChannel(11);
const R = makeChannel(29);
const CH = [3, 7, 13, 17].map((s) => makeChannel(s));

const TASKS = [
  "Consent",
  "Check-in",
  "Device",
  "Stroop",
  "Flanker",
  "N-back",
  "Maths",
  "Reaction",
  "Rest",
  "Export",
];

export function SignalArt({ variant }: { variant: string }) {
  if (variant === "zone-eeg-sdk") {
    return (
      <svg
        viewBox="0 0 640 400"
        className="signal-art"
        role="img"
        aria-label="Synthetic EEG traces on four channels, with band power bars"
      >
        <rect width="640" height="400" fill="#0b0d10" />
        {CH.map((c, i) => (
          <g key={i} transform={`translate(24 ${36 + i * 72})`}>
            <text x="0" y="-8" fill="#7f8591" fontSize="11" fontFamily="ui-monospace,monospace">
              ch{i + 1}
            </text>
            <path
              d={tracePath(c, { w: 440, h: 56, seconds: 2.4, t0: i * 0.7 })}
              fill="none"
              stroke="#6fd3e6"
              strokeWidth="1.2"
              opacity={0.95 - i * 0.12}
            />
          </g>
        ))}
        {BANDS.map((b, i) => {
          const v = [0.42, 0.3, 0.78, 0.5, 0.18][i]!;
          return (
            <g key={b.id} transform={`translate(498 ${46 + i * 64})`}>
              <text x="0" y="0" fill="#a9aeb8" fontSize="11" fontFamily="ui-monospace,monospace">
                {b.name}
              </text>
              <rect x="0" y="10" width="118" height="10" fill="#191c21" />
              <rect
                x="0"
                y="10"
                width={118 * v}
                height="10"
                fill={i === 2 ? "#f5e133" : "#e9eaed"}
              />
            </g>
          );
        })}
        <text x="24" y="384" fill="#7f8591" fontSize="11" fontFamily="ui-monospace,monospace">
          synthetic signal · generated for this site
        </text>
      </svg>
    );
  }
  if (variant === "zone-cognitive-assessment") {
    return (
      <svg
        viewBox="0 0 640 400"
        className="signal-art"
        role="img"
        aria-label="A session timeline from consent to export, over a synthetic EEG trace"
      >
        <rect width="640" height="400" fill="#f2f3f4" />
        <path
          d={tracePath(L, { w: 592, h: 90, seconds: 6 })}
          transform="translate(24 236)"
          fill="none"
          stroke="#0e1013"
          strokeWidth="1"
          opacity="0.7"
        />
        {TASKS.map((t, i) => (
          <g key={t} transform={`translate(${24 + i * 59.2} 96)`}>
            <rect
              width="54"
              height="96"
              fill={i === 3 ? "#f5e133" : "#e6e8eb"}
              stroke="#0e1013"
              strokeWidth={i === 3 ? 1.4 : 0.6}
            />
            <text x="6" y="16" fill="#4a505a" fontSize="9" fontFamily="ui-monospace,monospace">
              {String(i + 1).padStart(2, "0")}
            </text>
            <text x="6" y="86" fill="#0e1013" fontSize="9.5" fontWeight="600">
              {t}
            </text>
          </g>
        ))}
        <path d="M24 214 H616" stroke="#0e1013" strokeWidth="0.6" strokeDasharray="2 4" />
        <text x="24" y="372" fill="#4a505a" fontSize="11" fontFamily="ui-monospace,monospace">
          session timeline · synthetic signal
        </text>
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 640 400"
      className="signal-art"
      role="img"
      aria-label="Two synthetic brain-wave traces, left and right earbud, with two score rings"
    >
      <rect width="640" height="400" fill="#100d0b" />
      {[L, R].map((c, i) => (
        <g key={i} transform={`translate(24 ${92 + i * 110})`}>
          <text x="0" y="-12" fill="#a9aeb8" fontSize="11" fontFamily="ui-monospace,monospace">
            {i ? "right" : "left"}
          </text>
          <path
            d={tracePath(c, { w: 380, h: 80, seconds: 3, t0: i * 1.1 })}
            fill="none"
            stroke="#e9eaed"
            strokeWidth="1.3"
          />
        </g>
      ))}
      {[
        { x: 500, y: 128, v: 0.72, label: "energy" },
        { x: 500, y: 262, v: 0.46, label: "load" },
      ].map((s) => {
        const r = 46;
        const c = 2 * Math.PI * r;
        return (
          <g key={s.label} transform={`translate(${s.x} ${s.y})`}>
            <circle r={r} fill="none" stroke="#272b33" strokeWidth="8" />
            <circle
              r={r}
              fill="none"
              stroke="#f5e133"
              strokeWidth="8"
              strokeDasharray={`${c * s.v} ${c}`}
              transform="rotate(-90)"
            />
            <text
              y="5"
              textAnchor="middle"
              fill="#e9eaed"
              fontSize="13"
              fontFamily="ui-monospace,monospace"
            >
              {s.label}
            </text>
          </g>
        );
      })}
      <text x="24" y="384" fill="#7f8591" fontSize="11" fontFamily="ui-monospace,monospace">
        synthetic signal · not a capture of the Zone app
      </text>
    </svg>
  );
}
