import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { REVIEW_BUILD } from "~/lib/review";

// Device frames for real captures. Drawn in CSS (no mock-up image files).
// When a capture is missing, a labelled slot holds its place; nothing is ever drawn to look like a
// screenshot.

export interface Shot {
  id: string;
  alt: string;
  width: number;
  height: number;
  placeholder: string;
  sources: { type: string; srcset: string }[];
  fallback: string;
  note?: string;
}
export type Shots = Record<string, Shot>;

/** Merges the result of an eager `import.meta.glob` over one or more media manifests. */
export function loadShots(found: Record<string, unknown>): Shots {
  return Object.assign({}, ...Object.values(found)) as Shots;
}

/**
 * The captures a page draws from when a frame is given no `shots`. Each page provides only its own
 * manifest, so no page ships another project's list of images.
 */
export const ShotsContext = createContext<Shots>({});

export function ShotImage({
  shot,
  sizes,
  eager,
  className,
}: {
  shot: Shot;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <picture className={className}>
      {shot.sources.map((s) => (
        <source key={s.type} type={s.type} srcSet={s.srcset} sizes={sizes} />
      ))}
      <img
        src={shot.fallback}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={{ backgroundImage: `url(${shot.placeholder})` }}
      />
    </picture>
  );
}

/**
 * A designed blank where a capture is missing or withheld: the layer-plate motif, yellow corner
 * marks and what the image would show. The review build also names the capture file to make.
 */
export function Slot({ id, what, note }: { id: string; what: string; note?: string }) {
  const status = note ?? (REVIEW_BUILD ? "Capture pending" : "Image withheld until approved");
  return (
    <div className="slot" role="img" aria-label={`${what}: ${status.toLowerCase()}`}>
      <span className="slot__glyph" aria-hidden="true" />
      {REVIEW_BUILD && <span className="slot__id t-value">{id}</span>}
      <span className="slot__what t-small">{what}</span>
      <span className="slot__note t-value">{status}</span>
    </div>
  );
}

interface FrameProps {
  shotId: string;
  what: string;
  shots?: Shots;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  eager?: boolean;
  /** Shown in the slot when the capture is withheld rather than missing. */
  pendingNote?: string;
  children?: ReactNode;
}

function Screen({ shotId, what, shots, sizes, eager, pendingNote }: FrameProps) {
  const fromPage = useContext(ShotsContext);
  const shot = (shots ?? fromPage)[shotId];
  return shot ? (
    <ShotImage shot={shot} sizes={sizes ?? "50vw"} eager={eager} />
  ) : (
    <Slot id={shotId} what={what} note={pendingNote} />
  );
}

/** A capture that brings its own frame, such as a store screenshot: no device is drawn around it. */
export function Plain({ className = "", style, ...rest }: FrameProps) {
  return (
    <div className={`device plain ${className}`} style={style}>
      <Screen {...rest} />
    </div>
  );
}

export function Phone({
  className = "",
  style,
  sizes = "(min-width: 1100px) 22vw, 44vw",
  os = "ios",
  ...rest
}: FrameProps & { os?: "ios" | "android" }) {
  return (
    <div className={`device phone phone--${os} ${className}`} style={style}>
      <div className="phone__body">
        <div className="phone__screen">
          <Screen {...rest} sizes={sizes} />
        </div>
        <span className="phone__island" aria-hidden="true" />
      </div>
    </div>
  );
}

export function Browser({
  className = "",
  style,
  url = "localhost · local build, demo data",
  sizes = "(min-width: 1100px) 60vw, 92vw",
  ...rest
}: FrameProps & { url?: string }) {
  return (
    <div className={`device browser ${className}`} style={style}>
      <div className="browser__bar" aria-hidden="true">
        <span className="browser__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="browser__url t-value">{url}</span>
      </div>
      <div className="browser__screen">
        <Screen {...rest} sizes={sizes} />
      </div>
    </div>
  );
}

/** A desktop application window (Windows-style controls), for Electron apps. */
export function AppWindow({
  className = "",
  style,
  title,
  sizes = "(min-width: 1100px) 60vw, 92vw",
  ...rest
}: FrameProps & { title: string }) {
  return (
    <div className={`device appwin ${className}`} style={style}>
      <div className="appwin__bar" aria-hidden="true">
        <span className="appwin__title t-value">{title}</span>
        <span className="appwin__ctl">
          <i className="appwin__min" />
          <i className="appwin__max" />
          <i className="appwin__close" />
        </span>
      </div>
      <div className="appwin__screen">
        <Screen {...rest} sizes={sizes} />
      </div>
    </div>
  );
}

/** A printed page (A4 proportions) for document captures. */
export function Sheet({
  className = "",
  style,
  sizes = "(min-width: 1100px) 30vw, 70vw",
  ...rest
}: FrameProps) {
  return (
    <div className={`device sheet ${className}`} style={style}>
      <div className="sheet__page">
        <Screen {...rest} sizes={sizes} />
      </div>
    </div>
  );
}
