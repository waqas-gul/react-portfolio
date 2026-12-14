import { Link } from "react-router";

// The three Zone studies read as one engagement: a small strip under each hero links them.
export function AlsoFromZone({ current }: { current: string }) {
  const items = [
    { slug: "zone", name: "The app", sub: "team contribution" },
    { slug: "zone-eeg-sdk", name: "The SDK", sub: "primary author" },
    { slug: "zone-cognitive-assessment", name: "The research tool", sub: "sole author" },
  ];
  return (
    <nav className="also-zone" aria-label="Also from Zone">
      <p className="t-label">Also from Zone</p>
      <ul>
        {items.map((i) => (
          <li key={i.slug}>
            {i.slug === current ? (
              <span className="also-zone__item" aria-current="page">
                {i.name} <span className="t-value">{i.sub}</span>
              </span>
            ) : (
              <Link to={`/work/${i.slug}`} className="also-zone__item" viewTransition>
                {i.name} <span className="t-value">{i.sub}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
