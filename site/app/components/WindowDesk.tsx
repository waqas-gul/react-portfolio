import { useState, type CSSProperties } from "react";
import { AppWindow, type Shots } from "./Devices";

// Several application windows cascaded on a desk, like the office PC they run on. Choosing a
// window's tab brings it to the front.

export interface DeskItem {
  id: string;
  title: string;
  what: string;
  tab: string;
}

export function WindowDesk({
  items,
  shots,
  app,
  label,
}: {
  items: DeskItem[];
  shots: Shots;
  app: string;
  label: string;
}) {
  const [front, setFront] = useState(0);
  return (
    <div className="desk">
      <div className="desk__tabs" role="tablist" aria-label={label}>
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            role="tab"
            id={`desk-tab-${it.id}`}
            aria-selected={front === i}
            aria-controls={`desk-win-${it.id}`}
            className="desk__tab"
            onClick={() => setFront(i)}
          >
            <span className="t-value">{String(i + 1).padStart(2, "0")}</span> {it.tab}
          </button>
        ))}
      </div>
      <div className="desk__surface">
        {items.map((it, i) => {
          const order = (i - front + items.length) % items.length;
          return (
            <div
              key={it.id}
              id={`desk-win-${it.id}`}
              role="tabpanel"
              aria-labelledby={`desk-tab-${it.id}`}
              aria-hidden={order !== 0}
              className="desk__win"
              data-order={order}
              style={{ "--o": order } as CSSProperties}
            >
              <AppWindow
                shotId={it.id}
                what={it.what}
                shots={shots}
                title={`${app} · ${it.title}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
