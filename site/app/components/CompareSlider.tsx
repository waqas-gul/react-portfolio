import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { REVIEW_BUILD } from "~/lib/review";
import { ShotImage, type Shot } from "./Devices";

// Two captures of the same screen, one over the other, with a handle that reveals either side.
// Built for BeautyPick: English (left to right) against Arabic (right to left). Keyboard: arrows,
// Home and End move the handle.

export function CompareSlider({
  a,
  b,
  aLabel,
  bLabel,
  label,
  sizes = "(min-width: 1100px) 80vw, 100vw",
}: {
  a?: Shot;
  b?: Shot;
  aLabel: string;
  bLabel: string;
  label: string;
  sizes?: string;
}) {
  const [x, setX] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  const at = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const down = (e: PointerEvent) => {
    drag.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    at(e.clientX);
  };
  const move = (e: PointerEvent) => drag.current && at(e.clientX);
  const up = () => (drag.current = false);
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") setX((v) => Math.max(0, v - step));
    else if (e.key === "ArrowRight") setX((v) => Math.min(100, v + step));
    else if (e.key === "Home") setX(0);
    else if (e.key === "End") setX(100);
    else return;
    e.preventDefault();
  };

  // Without both captures there is nothing to compare: the two reading directions are set in type
  // instead, as a measured blank, and nothing pretends to be a screen.
  if (!a || !b) {
    const status = REVIEW_BUILD ? "Captures pending" : "Images withheld until approved";
    return (
      <div
        className="compare compare--blank"
        role="img"
        aria-label={`${aLabel}, ${bLabel}: ${status}`}
      >
        <div className="compare__half">
          <span className="compare__dir" aria-hidden="true">
            →
          </span>
          <span className="t-value">{aLabel}</span>
        </div>
        <div className="compare__half" dir="rtl">
          <span className="compare__dir" aria-hidden="true">
            ←
          </span>
          <span className="t-value">{bLabel}</span>
        </div>
        <span className="compare__status t-value">{status}</span>
      </div>
    );
  }

  return (
    <div className="compare" ref={box} style={{ ["--x" as string]: `${x}%` }}>
      <div className="compare__layer compare__a">
        <ShotImage shot={a} sizes={sizes} />
      </div>
      <div className="compare__layer compare__b" aria-hidden={x >= 99}>
        <ShotImage shot={b} sizes={sizes} />
      </div>
      <span className="compare__tag compare__tag--a t-value" aria-hidden="true">
        {aLabel}
      </span>
      <span className="compare__tag compare__tag--b t-value" aria-hidden="true">
        {bLabel}
      </span>
      <div
        className="compare__handle"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(x)}
        aria-valuetext={`${Math.round(100 - x)}% ${bLabel}, ${Math.round(x)}% ${aLabel}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <span className="compare__grip" aria-hidden="true">
          ‹ ›
        </span>
      </div>
    </div>
  );
}
