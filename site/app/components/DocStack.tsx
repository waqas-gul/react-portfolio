import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Sheet, type Shots } from "./Devices";

// Printed documents as a stack of paper. Scrolling lifts the top sheet away to reveal the next:
// quotation, then tax invoice, then receipt. Each step has its own text beside the stack.

export interface DocStep {
  id: string;
  k: string;
  title: string;
  body: string;
  what: string;
}

export function DocStack({
  steps,
  shots,
  label,
}: {
  steps: DocStep[];
  shots: Shots;
  label: string;
}) {
  const [at, setAt] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="docstack">
      <ol className="docstack__steps">
        {steps.map((s, i) => (
          <li
            key={s.id}
            ref={(el) => void (refs.current[i] = el)}
            data-i={i}
            className="docstack__step"
            data-on={at === i}
          >
            <p className="t-value">
              {String(i + 1).padStart(2, "0")} · {s.k}
            </p>
            <h3 className="t-chapter">{s.title}</h3>
            <p className="t-body">{s.body}</p>
            <div className="docstack__inline">
              <Sheet shotId={s.id} what={s.what} shots={shots} />
            </div>
          </li>
        ))}
      </ol>
      <div className="docstack__pile" aria-label={label} role="group">
        {steps.map((s, i) => (
          <Sheet
            key={s.id}
            shotId={s.id}
            what={s.what}
            shots={shots}
            className="docstack__sheet"
            style={{ "--i": i, "--d": i - at } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
