import { REVIEW_BUILD } from "~/lib/review";

// A visible flag for information only Waqas can confirm. Shown in the review build only; nothing is
// invented to fill the gap. Call sites guard it with REVIEW_BUILD too, so the publishable build
// carries none of the questions, not even hidden in a script.

export function Confirm({ items, title }: { items?: string[]; title?: string }) {
  if (!REVIEW_BUILD || !items?.length) return null;
  const heading = title ?? "Needs your input";
  return (
    <aside className="confirm" aria-label={heading}>
      <p className="confirm__title t-label">
        <span className="confirm__dot" aria-hidden="true" />
        {heading}
      </p>
      <ul>
        {items.map((i) => (
          <li key={i} className="t-small">
            {i}
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Inline variant for a single missing value inside running text or a fact list. */
export function Missing({ children }: { children: React.ReactNode }) {
  if (!REVIEW_BUILD) return null;
  return <span className="missing t-value">{children}</span>;
}
