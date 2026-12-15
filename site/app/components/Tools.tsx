import { techId } from "~/lib/tech";
import icons from "~/lib/tech-icons.svg?url";

/** Tools as tags, each led by its icon. One cached file holds every icon. */
export function Tools({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="chips tools" aria-label={label}>
      {items.map((s) => (
        <li key={s} className="chip">
          <svg aria-hidden="true">
            <use href={`${icons}#${techId(s)}`} />
          </svg>
          {s}
        </li>
      ))}
    </ul>
  );
}
