import { useEffect, useMemo, useRef } from "react";
import { ENGRAVINGS } from "./engravings";
import { makeParts, PLATE, svgPath } from "./parts";
import type { Pose, StageInputs, StageLayout } from "./pose";
import type { StageClock } from "./clock";
import { styleWriter } from "./styleWriter";

// Tier 1: six layered SVG strokes moved with CSS 3D transforms, from the same pose as WebGL.
// Elements are sized at the largest scale they reach and only ever scaled down, so they stay crisp.

const DEPTH = 9;
const SLICES = [-0.5, -0.25, 0, 0.25, 0.5];
const PLATE_OFFSET = DEPTH / 2 + 3.2;

const FACE: Record<string, [string, string, string]> = {
  // [front gradient light, front gradient dark, side]
  bright: ["#F4F5F7", "#B9BEC6", "#5E636B"],
  dark: ["#C4C8CF", "#868C96", "#474C54"],
  polished: ["#FFFFFF", "#A9AEB8", "#5E636B"],
  enamel: ["#F8E64F", "#E8D21F", "#8F831A"],
};

interface Props {
  clock: StageClock;
  visible: boolean;
}

export function CssStage({ clock, visible }: Props) {
  const parts = useMemo(() => makeParts(64), []);
  const root = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const partEls = useRef<(HTMLDivElement | null)[]>([]);
  const plateEls = useRef<(HTMLDivElement | null)[]>([]);
  const base = useRef(0);

  useEffect(() => {
    const deg = 180 / Math.PI;
    let lastB = 0;
    // The opacities below are inherited by every slice and engraving inside a part or plate, so
    // each is written only when it changes (styleWriter.ts).
    const style = styleWriter();
    const render = (pose: Pose, inputs: StageInputs, l: StageLayout) => {
      const r = root.current,
        g = group.current;
      if (!r || !g) return;
      const B = Math.max(l.from.w / 184, l.to.w / 236, 0.5);
      if (Math.abs(B - lastB) > 0.001) {
        lastB = B;
        base.current = B;
        r.style.setProperty("--B", String(B));
      }
      // The eye moves with the travel on the phone stage (pose.ts).
      style.set(r, "perspective", `${pose.eye.d.toFixed(1)}px`);
      style.set(r, "perspective-origin", `${pose.eye.x.toFixed(1)}px ${pose.eye.y.toFixed(1)}px`);
      const k = pose.group.scale / B;
      style.set(
        g,
        "transform",
        `translate3d(${pose.group.x}px, ${-pose.group.y}px, 0) ` +
          `rotateX(${-pose.group.pitch * deg}deg) rotateY(${pose.group.yaw * deg}deg) scale3d(${k}, ${k}, ${k})`,
      );

      pose.parts.forEach((p, i) => {
        const el = partEls.current[i];
        if (el) {
          style.set(
            el,
            "transform",
            `translate3d(${p.x * B}px, ${-p.y * B}px, ${p.z * B}px) ` +
              `rotateX(${-p.rx * deg}deg) rotateY(${p.ry * deg}deg) rotateZ(${-p.rz * deg}deg)`,
          );
          style.set(el, "--o", (p.opacity * (1 - p.dim * 0.62)).toFixed(3));
        }
        const pl = plateEls.current[i];
        if (pl) {
          const o = pose.plates * (1 - p.dim * 0.55);
          style.set(pl, "transform", `translate3d(${p.x * B}px, 0, ${(p.z - PLATE_OFFSET) * B}px)`);
          style.set(pl, "--o", o.toFixed(3));
          style.set(pl, "--e", (pose.engrave * (1 - p.dim * 0.7)).toFixed(3));
          style.set(pl, "--l", (pose.labels * (1 - p.dim * 0.5)).toFixed(3));
          style.set(pl, "--f", (inputs.focus[i] ?? 0).toFixed(3));
          style.set(pl, "visibility", o > 0.002 ? "visible" : "hidden");
        }
      });
    };
    const remove = clock.add(render);
    clock.renderNow();
    return () => {
      remove();
    };
  }, [clock]);

  return (
    <div ref={root} className="css-stage" data-visible={visible} aria-hidden="true">
      <div ref={group} className="css-stage__group">
        {parts.map((part, i) => {
          const [cx, cy] = part.centroid;
          const c = FACE[part.finish]!;
          const d = svgPath(part);
          const gid = `g-${part.id}`;
          return (
            <div key={part.id} className="css-stage__layer">
              <div ref={(el) => void (plateEls.current[i] = el)} className="css-plate">
                <svg
                  className="css-plate__art"
                  viewBox={`0 0 ${PLATE.width} ${PLATE.height}`}
                  dangerouslySetInnerHTML={{ __html: ENGRAVINGS[i]! }}
                />
                <span className="css-plate__label t-value">
                  {part.n} <b>{part.label}</b>
                </span>
              </div>
              <div
                ref={(el) => void (partEls.current[i] = el)}
                className="css-part"
                style={{
                  transformOrigin: `calc(${cx + 112} * var(--B) * 1px) calc(${60 - cy} * var(--B) * 1px)`,
                }}
              >
                {SLICES.map((s, k) => {
                  const front = k === SLICES.length - 1;
                  return (
                    <svg
                      key={k}
                      viewBox="0 0 224 120"
                      className="css-part__slice"
                      style={{ transform: `translateZ(calc(${s * DEPTH} * var(--B) * 1px))` }}
                    >
                      {/* The classes carry the light theme's colours (site.css). */}
                      {front && (
                        <defs>
                          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                            <stop
                              className={`cs-a cs-${part.finish}`}
                              offset="0"
                              stopColor={c[0]}
                            />
                            <stop
                              className={`cs-b cs-${part.finish}`}
                              offset="1"
                              stopColor={c[1]}
                            />
                          </linearGradient>
                        </defs>
                      )}
                      <path
                        className={front ? undefined : `cs-side cs-${part.finish}`}
                        d={d}
                        fill={front ? `url(#${gid})` : c[2]}
                      />
                    </svg>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
