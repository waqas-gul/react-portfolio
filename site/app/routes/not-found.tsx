import { Link } from "react-router";
import { ScatteredMark } from "~/components/ScatteredMark";
import type { Route } from "./+types/not-found";

export const meta: Route.MetaFunction = () => [{ title: "Page not found · Waqas Gul" }];

export default function NotFound() {
  return (
    <section className="wrap band notfound" aria-labelledby="nf-h">
      <ScatteredMark className="notfound__mark" />
      <p className="t-value">404</p>
      <h1 id="nf-h" className="t-display">
        Nothing to assemble here.
      </h1>
      <p className="t-lead notfound__lead">
        The address may be mistyped, or the page has moved. The work is all still here.
      </p>
      <p className="notfound__actions">
        <Link to="/" className="btn btn-primary" viewTransition>
          Home{" "}
          <span className="arr" aria-hidden>
            →
          </span>
        </Link>
        <Link to="/work" className="btn" viewTransition>
          All work
        </Link>
      </p>
    </section>
  );
}
