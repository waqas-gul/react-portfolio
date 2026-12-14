import type { CSSProperties } from "react";
import type { Project } from "~/content/projects";
import { LAYERS } from "~/content/layers";
import { ENGRAVINGS } from "~/stage/engravings";

// A project's layers as a small stack of engraved glass plates: the same plates the hero sculpture
// separates into, so every project visibly maps back to the six layers. Drawn in CSS 3D; flat when
// motion is reduced.

const DELIVERY =
  /docker|terraform|opentofu|github actions|aws|codeartifact|lambda|electron-builder/i;

export function layersOf(p: Project): number[] {
  const out = new Set<number>();
  if (p.platforms.includes("web")) out.add(0);
  if (p.platforms.includes("mobile") || p.platforms.includes("desktop")) out.add(1);
  if (p.platforms.includes("backend")) out.add(2);
  if (p.stack.some((s) => /sql|postgres|mongo|redis|supabase|prisma|drizzle/i.test(s))) out.add(3);
  if (p.stack.some((s) => DELIVERY.test(s))) out.add(4);
  if (p.platforms.includes("devices")) out.add(5);
  return [...out].sort((a, b) => a - b);
}

export function Plates({ p, className = "" }: { p: Project; className?: string }) {
  const ids = layersOf(p);
  return (
    <figure
      className={`plates ${className}`}
      aria-label={`Layers: ${ids.map((i) => LAYERS[i]!.name).join(", ")}`}
    >
      <div className="plates__stack" style={{ "--count": ids.length } as CSSProperties}>
        {ids.map((i, k) => (
          <div
            key={i}
            className="plates__plate"
            style={{ "--k": k, "--z": ids.length - 1 - k } as CSSProperties}
          >
            <svg
              viewBox="0 0 206 96"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: ENGRAVINGS[i]! }}
            />
            <span className="plates__label t-value">
              {LAYERS[i]!.n} <b>{LAYERS[i]!.name}</b>
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}
