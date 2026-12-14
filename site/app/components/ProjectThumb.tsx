import type { Project } from "~/content/projects";
import { loadShots, ShotImage } from "./Devices";
import { Plates } from "./Plates";
import { SignalArt } from "./SignalArt";

// One image per project for previews (work index hover, home chapters). Real captures where they
// exist (app/media/teasers*.json are written by scripts/media.mjs; the courtesy list stays out of
// the repository); otherwise the project's layer plates, or for the Zone studies a synthetic
// signal figure. Never a drawn screenshot.

export const TEASERS = loadShots(
  import.meta.glob("../media/teasers*.json", { eager: true, import: "default" }),
);

export function hasThumb(p: Project) {
  return Boolean(TEASERS[p.slug]);
}

export function ProjectThumb({
  p,
  sizes = "40vw",
  className = "",
}: {
  p: Project;
  sizes?: string;
  className?: string;
}) {
  const shot = TEASERS[p.slug];
  if (shot) return <ShotImage shot={shot} sizes={sizes} className={`thumb ${className}`} />;
  if (p.slug.startsWith("zone"))
    return (
      <div className={`thumb thumb--art ${className}`}>
        <SignalArt variant={p.slug} />
      </div>
    );
  return (
    <div className={`thumb thumb--plates ${className}`}>
      <Plates p={p} />
    </div>
  );
}
