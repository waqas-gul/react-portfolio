import type { CSSProperties } from "react";
import {
  CaseEnd,
  CaseHero,
  FeatureList,
  NextProject,
  Notes,
  Ownership,
  SectionHead,
  type Note,
} from "~/components/CaseKit";
import { AppWindow, loadShots, Sheet } from "~/components/Devices";
import { DocStack, type DocStep } from "~/components/DocStack";
import { WindowDesk, type DeskItem } from "~/components/WindowDesk";
import { bySlug } from "~/content/projects";
import type { Route } from "./+types/buildora";
import "~/styles/cases.css";

const p = bySlug("buildora")!;
const SHOTS = loadShots(
  import.meta.glob("../../media/buildora.json", { eager: true, import: "default" }),
);

export const meta: Route.MetaFunction = () => [
  { title: "Buildora · Case study · Waqas Gul" },
  { name: "description", content: p.line },
];

// Presentation: paper. The documents the office prints are the hero; the app itself appears as
// windows on a desk. Every capture uses a fictional demo company ("Harbor Line Contracting"),
// never the client's name, letterhead or figures (D-14).

const DOCS: DocStep[] = [
  {
    id: "bd-quotation",
    k: "Quote",
    title: "A quotation on the letterhead.",
    body: "Line items, VAT and terms in English and Arabic, previewed as a PDF before it prints.",
    what: "Quotation, print preview. Local build, fictional demo company.",
  },
  {
    id: "bd-invoice",
    k: "Invoice",
    title: "Then a VAT tax invoice.",
    body: "The same work, invoiced with the tax shown the way the office files it.",
    what: "VAT tax invoice, print preview. Local build, fictional demo company.",
  },
  {
    id: "bd-receipt",
    k: "Receipt",
    title: "Then the receipt.",
    body: "Payment recorded, receipt printed, the account updated.",
    what: "Receipt, print preview. Local build, fictional demo company.",
  },
];

// From the repository's plan, architecture notes and code.
const DECISIONS: Note[] = [
  {
    k: "Offline, on one PC",
    v: "The brief was one Windows PC in the office, fully offline, with backups the office could trust. SQLite with synchronous, deterministic transactions suits a single-user app, and the schema stays portable to PostgreSQL for a hosted version later.",
  },
  {
    k: "Backups that prove themselves",
    v: "Each backup is a snapshot zipped with a SHA-256 manifest. Before it is kept, the app checks the database’s integrity, validates and re-hashes it and test-extracts the archive through the same checks a restore uses, then publishes it in one atomic step.",
  },
  {
    k: "Printing to the millimetre",
    v: "Documents are React views on a millimetre page model, A4 and A5, rendered in a hidden window: to PDF for the preview, straight to paper for print. The letterhead is the background, and every value sits in a measured zone that can be calibrated by up to 5 mm.",
  },
];

const DESK: DeskItem[] = [
  {
    id: "bd-dashboard",
    tab: "Dashboard",
    title: "Dashboard",
    what: "Dashboard: cash and bank, receivables, payables and project progress.",
  },
  {
    id: "bd-site-report",
    tab: "Site report",
    title: "Daily site report",
    what: "Daily site report: conditions, work done and progress by stage.",
  },
  { id: "bd-stock", tab: "Stock", title: "Stock", what: "Stock at the main store and each site." },
  {
    id: "bd-budget",
    tab: "Budget",
    title: "Budget vs actual",
    what: "Budget against actual cost, flagged at 80 percent.",
  },
  {
    id: "bd-reports",
    tab: "Reports",
    title: "Reports",
    what: "Reports centre with print, PDF and CSV export.",
  },
  {
    id: "bd-audit",
    tab: "Audit log",
    title: "Audit log",
    what: "Audit log: every change, and who made it.",
  },
];

export default function Buildora() {
  return (
    <article
      className="case case--buildora paper"
      style={{ "--room": "#EEEAE3", "--room-accent": "#0E1013" } as CSSProperties}
    >
      <CaseHero p={p}>
        <div className="bd-hero" style={{ viewTransitionName: "buildora-media" }}>
          <AppWindow
            className="bd-hero__win"
            shotId="bd-dashboard"
            what="Dashboard. Local build, fictional demo company."
            shots={SHOTS}
            title="Buildora · Dashboard"
            eager
          />
          <Sheet
            className="bd-hero__sheet bd-hero__sheet--1"
            shotId="bd-quotation"
            what="Quotation"
            shots={SHOTS}
          />
          <Sheet
            className="bd-hero__sheet bd-hero__sheet--2"
            shotId="bd-invoice"
            what="Tax invoice"
            shots={SHOTS}
          />
        </div>
        <p className="t-value case__note">
          Real captures of a local build. The company, people, sites and amounts are fictional.
        </p>
      </CaseHero>

      <section className="band" aria-labelledby="docs-h">
        <div className="wrap">
          <SectionHead
            label="What the office prints"
            title="From quotation to receipt."
            id="docs-h"
          >
            <p className="t-body">
              A construction company was running sites, stock and invoicing across spreadsheets and
              paper. Buildora puts them in one Windows app that works without a connection.
              Quotations, invoices and receipts print in English and Arabic on the company’s
              letterhead.
            </p>
          </SectionHead>
          <DocStack steps={DOCS} shots={SHOTS} label="Printed documents" />
        </div>
      </section>

      <section className="band bd-desk" aria-labelledby="desk-h">
        <div className="wrap">
          <SectionHead label="The app" title="One window for the whole office." id="desk-h">
            <p className="t-body">
              Site reports, attendance and wages, stock at every site, supplier bills, quotations
              and invoices, cash and bank, post-dated cheques. Offline, with verified backups, a PIN
              lock and a full audit log.
            </p>
          </SectionHead>
          <WindowDesk items={DESK} shots={SHOTS} app="Buildora" label="Buildora screens" />
        </div>
      </section>

      <section className="band" aria-labelledby="feat-h">
        <div className="wrap bd-feat">
          <div>
            <p className="t-label">Features</p>
            <h2 id="feat-h" className="t-title">
              Built for one office, every day.
            </h2>
            <p className="t-body" style={{ marginTop: 20 }}>
              154 test files. Twenty-five of them are property-based: on random inputs, a document’s
              total must equal its rounded lines, and stock must still equal the sum of its
              movements after 1,200 random operations.
            </p>
          </div>
          <FeatureList items={p.features} />
        </div>
      </section>

      <section className="band" aria-labelledby="own-h">
        <div className="wrap">
          <SectionHead label="Ownership" title="Sole engineer, planning to go-live." id="own-h" />
          <Ownership
            id="bd"
            mine={[
              "Requirements with the client, and the plan",
              "The Electron app, its SQLite schema and migrations",
              "Letterhead printing and the PDF preview",
              "Backups, restore, PIN lock and audit log",
              "The tests, property-based ones included",
              "The Windows installer and the go-live",
            ]}
          />
        </div>
      </section>

      <Notes
        id="dec-h"
        label="Engineering decisions"
        title="Three choices, and why."
        items={DECISIONS}
      />
      <CaseEnd p={p} />
      <NextProject p={p} />
    </article>
  );
}
