import { useLocation } from "react-router";
import { CaseEnd, CaseHero, FeatureList, NextProject } from "~/components/CaseKit";
import { AppWindow, loadShots } from "~/components/Devices";
import { Plates } from "~/components/Plates";
import { bySlug } from "~/content/projects";
import { SUMMARIES } from "~/content/summaries";
import NotFound from "./not-found";
import type { Route } from "./+types/project";
import "~/styles/cases.css";

// The compact project page (archive projects). Short by design: what it is, whose it is, what it
// does, what it is built with, where it stands. One route per project points here (app/routes.ts),
// so the project is read from the address.

const slugOf = (pathname: string) => pathname.replace(/\/+$/, "").split("/").pop() ?? "";

// Captures for the compact projects whose imagery is Waqas's own to publish, each manifest named
// here so this page does not load every project's list. Local builds with fictional data only.
const SHOTS = loadShots(
  import.meta.glob(["../media/stockflow.json"], { eager: true, import: "default" }),
);
const SCREENS: Record<string, { title: string; items: { id: string; what: string }[] }> = {
  stockflow: {
    title: "StockFlow",
    items: [
      { id: "sf-invoice", what: "Invoice, print preview" },
      { id: "sf-dashboard", what: "Dashboard" },
      { id: "sf-products", what: "Products and stock" },
    ],
  },
};

export const meta: Route.MetaFunction = ({ location }) => {
  const p = bySlug(slugOf(location.pathname));
  if (!p) return [{ title: "Page not found · Waqas Gul" }];
  return [{ title: `${p.name} · Project · Waqas Gul` }, { name: "description", content: p.line }];
};

export default function Project() {
  const p = bySlug(slugOf(useLocation().pathname));
  if (!p || p.flagship) return <NotFound />;
  const screens = SCREENS[p.slug];
  return (
    <article className="case case--compact">
      <CaseHero p={p} className="compact__hero" />
      {screens && (
        <section className="band compact__shots" aria-label={`${p.name} screens`}>
          <div className="wrap">
            <div className="compact__shots-grid">
              {screens.items.map((s, i) => (
                <AppWindow
                  key={s.id}
                  shotId={s.id}
                  what={s.what}
                  title={`${screens.title} · ${s.what}`}
                  shots={SHOTS}
                  className={i === 0 ? "compact__shot compact__shot--lead" : "compact__shot"}
                  sizes={
                    i === 0 ? "(min-width: 1100px) 1100px, 92vw" : "(min-width: 760px) 46vw, 92vw"
                  }
                  eager={i === 0}
                />
              ))}
            </div>
            <p className="t-value compact__shots-note">
              Local build with a fictional shop and made-up numbers. No client data.
            </p>
          </div>
        </section>
      )}
      <section className="band compact__body" aria-labelledby="what-h">
        <div className="wrap compact__grid">
          <Plates p={p} className="compact__plates" />
          <div className="compact__text">
            {SUMMARIES[p.slug] && <p className="t-body compact__summary">{SUMMARIES[p.slug]}</p>}
            <p className="t-label">What it does</p>
            <h2 id="what-h" className="sr-only">
              What it does
            </h2>
            <FeatureList items={p.features} />
          </div>
        </div>
      </section>
      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}
