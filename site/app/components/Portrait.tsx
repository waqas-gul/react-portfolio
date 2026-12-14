// The hero portrait. Uses Waqas's own photograph once it has been imported with
// `npm run portrait -- <photo>`; until then a clearly labelled slot holds its place.
// No generated or stand-in face is ever shown.

export interface PortraitManifest {
  alt: string;
  width: number;
  height: number;
  placeholder: string;
  sources: { type: string; srcset: string }[];
  fallback: string;
}

const found = import.meta.glob<PortraitManifest>("../media/portrait.json", {
  eager: true,
  import: "default",
});
export const portrait: PortraitManifest | undefined = Object.values(found)[0];

export function Portrait({ children }: { children?: React.ReactNode }) {
  return (
    <figure className="portrait" data-photo={portrait ? "yes" : "no"}>
      <div className="portrait__frame">
        {portrait ? (
          <picture>
            {portrait.sources.map((s) => (
              <source
                key={s.type}
                type={s.type}
                srcSet={s.srcset}
                sizes="(min-width: 1100px) 34vw, (min-width: 720px) 42vw, 92vw"
              />
            ))}
            <img
              className="portrait__img"
              src={portrait.fallback}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
              fetchPriority="high"
              decoding="async"
              style={{ backgroundImage: `url(${portrait.placeholder})` }}
            />
          </picture>
        ) : (
          <PortraitSlot />
        )}
        <span className="portrait__light" aria-hidden="true" />
        <span className="portrait__scan" aria-hidden="true" />
      </div>
      <figcaption className="portrait__cap t-value">
        <span className="portrait__tick" aria-hidden="true" />
        Waqas Gul · Islamabad
      </figcaption>
      {children}
    </figure>
  );
}

/** Placeholder drawn as a technical drawing of the frame, so it can never be mistaken for a photo. */
function PortraitSlot() {
  return (
    <div
      className="portrait__slot"
      role="img"
      aria-label="Placeholder for Waqas Gul's portrait photograph"
    >
      <svg viewBox="0 0 400 500" aria-hidden="true" className="portrait__slot-art">
        <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <path
            d="M200 112c-38 0-62 30-62 70 0 30 12 56 30 70v22c-62 12-108 44-124 96l-6 130h324l-6-130c-16-52-62-84-124-96v-22c18-14 30-40 30-70 0-40-24-70-62-70z"
            opacity="0.5"
          />
          <path d="M0 160H400M0 330H400M133 0V500M267 0V500" strokeDasharray="2 6" opacity="0.35" />
          <path
            d="M24 24h28M24 24v28M376 24h-28M376 24v28M24 476h28M24 476v-28M376 476h-28M376 476v-28"
            opacity="0.8"
          />
        </g>
      </svg>
      <div className="portrait__slot-text">
        <p className="t-label">Portrait slot</p>
        <p className="t-small">Your photograph goes here.</p>
        <p className="t-value">4:5 · at least 1600 px tall · soft light from the left</p>
        <p className="t-value">
          <code>npm run portrait -- photo.jpg</code>
        </p>
      </div>
    </div>
  );
}
