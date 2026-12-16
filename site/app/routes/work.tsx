import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { Link, useSearchParams } from "react-router";
import { ProjectThumb } from "~/components/ProjectThumb";
import { RevealHeading } from "~/components/RevealHeading";
import {
  ARCHIVE,
  FLAGSHIPS,
  OWNERSHIP_LABEL,
  PLATFORM_LABEL,
  PROJECTS,
  STATUS_MARK,
  workPath,
  type Ownership,
  type Platform,
  type Project,
} from "~/content/projects";
import { useMotion } from "~/lib/motion";
import type { Route } from "./+types/work";
import "~/styles/pages.css";

export const meta: Route.MetaFunction = () => [
  { title: "Work · Waqas Gul" },
  {
    name: "description",
    content: `${FLAGSHIPS.length} case studies and an index of all ${PROJECTS.length} projects: products built alone, client software, and contributions to company products.`,
  },
];

type StatusGroup = "live" | "use" | "unreleased";
const STATUS_GROUP: Record<Project["status"], StatusGroup> = {
  live: "live",
  use: "use",
  prelaunch: "unreleased",
  rc: "unreleased",
  dev: "unreleased",
  done: "unreleased",
  replaced: "unreleased",
};
const STATUS_GROUP_LABEL: Record<StatusGroup, string> = {
  live: "Live",
  use: "In use",
  unreleased: "Not public",
};

const FILTERS = {
  type: Object.keys(OWNERSHIP_LABEL) as Ownership[],
  platform: Object.keys(PLATFORM_LABEL) as Platform[],
  status: Object.keys(STATUS_GROUP_LABEL) as StatusGroup[],
};

type FilterKey = keyof typeof FILTERS;
type Group = { key: FilterKey; label: string; value: string | null; options: [string, string][] };

// The icons on the phone's three filter buttons.
const MENU_ICON: Record<FilterKey, ReactNode> = {
  type: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" />
    </>
  ),
  platform: (
    <>
      <rect x="2" y="4" width="13" height="10" rx="1.5" />
      <path d="M5.5 18h6M8.5 14v4" />
      <rect x="17" y="9" width="5" height="11" rx="1.2" />
    </>
  ),
  status: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />,
};

const noop = () => () => {};

export default function Work() {
  const [params, setParams] = useSearchParams();
  const { allowed } = useMotion();
  // The pre-rendered page lists everything. A filtered address applies its filters once the page
  // has hydrated, so the first client render matches the HTML that was served.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const param = (key: string) => (hydrated ? params.get(key) : null);
  const type = param("type") as Ownership | null;
  const platform = param("platform") as Platform | null;
  const status = param("status") as StatusGroup | null;

  const shown = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          (!type || p.ownership === type) &&
          (!platform || p.platforms.includes(platform)) &&
          (!status || STATUS_GROUP[p.status] === status),
      ),
    [type, platform, status],
  );

  // The three groups. From 720 px up their buttons sit on the page; on phones each group has one
  // button in a row of three, which opens that group's choices in a sheet from the bottom.
  const groups: Group[] = [
    {
      key: "type",
      label: "Type",
      value: type,
      options: FILTERS.type.map((v) => [v, OWNERSHIP_LABEL[v]]),
    },
    {
      key: "platform",
      label: "Platform",
      value: platform,
      options: FILTERS.platform.map((v) => [v, PLATFORM_LABEL[v]]),
    },
    {
      key: "status",
      label: "Status",
      value: status,
      options: FILTERS.status.map((v) => [v, STATUS_GROUP_LABEL[v]]),
    },
  ];

  const [sheetFor, setSheetFor] = useState<FilterKey | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = sheet.current;
    if (sheetFor && d && !d.open) d.showModal();
    if (!sheetFor && d?.open) d.close();
  }, [sheetFor]);
  const inSheet = groups.find((g) => g.key === sheetFor);

  // `glide` is off for a choice made in the sheet: the list changes while the sheet closes.
  const set = (key: FilterKey, value: string | null, glide = true) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const apply = () => setParams(next, { replace: true, preventScrollReset: true });
    // Rows glide to their new places (View Transitions, rows carry their own names).
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (glide && allowed && doc.startViewTransition) {
      document.documentElement.classList.add("vt-filter");
      const t = doc.startViewTransition(() => flushSync(apply)) as { finished: Promise<void> };
      t.finished.finally(() => document.documentElement.classList.remove("vt-filter"));
    } else apply();
  };

  return (
    <div className="work-page">
      <header className="wrap work-hero">
        <p className="t-label">Work</p>
        <h1 className="t-display work-hero__title">
          <span className="word">
            <span style={{ "--i": 0 } as CSSProperties}>Products,</span>
          </span>{" "}
          <span className="word">
            <span style={{ "--i": 1 } as CSSProperties}>end</span>
          </span>{" "}
          <span className="word">
            <span style={{ "--i": 2 } as CSSProperties}>to</span>
          </span>{" "}
          <span className="word">
            <span style={{ "--i": 3 } as CSSProperties}>end.</span>
          </span>
        </h1>
        <p
          className="t-lead work-hero__lead"
          data-enter
          style={{ "--delay": "280ms" } as CSSProperties}
        >
          {PROJECTS.length} projects. Products I built alone, software for clients, and my part of a
          company’s products, each labelled for what it is.
        </p>
      </header>

      <section className="wrap work-cases" aria-labelledby="cases-h">
        <div className="work-cases__head">
          <h2 id="cases-h" className="t-label">
            Case studies
          </h2>
          <p className="t-value">{FLAGSHIPS.length}</p>
        </div>
        <CaseIndex />
      </section>

      <section className="wrap work-all band" aria-labelledby="all-h">
        <div className="work-all__head">
          <RevealHeading id="all-h" className="t-title">
            All projects.
          </RevealHeading>
          <p className="t-small text-2" aria-live="polite">
            Showing {shown.length} of {PROJECTS.length}
          </p>
        </div>

        <div className="filters">
          {groups.map((g) => (
            <FilterGroup
              key={g.key}
              label={g.label}
              value={g.value}
              options={g.options}
              onChange={(v) => set(g.key, v)}
            />
          ))}
        </div>

        <div className="filter-menus">
          {groups.map((g) => {
            // A button whose filter is on shows the choice in place of the group's name.
            const chosen = g.value && (g.options.find(([v]) => v === g.value)?.[1] ?? g.value);
            return (
              <button
                key={g.key}
                type="button"
                className="filter-menu"
                aria-haspopup="dialog"
                aria-label={chosen ? `${g.label}: ${chosen}` : undefined}
                data-on={chosen ? "" : undefined}
                onClick={() => setSheetFor(g.key)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  {MENU_ICON[g.key]}
                </svg>
                <span className="filter-menu__text">{chosen || g.label}</span>
                <svg
                  className="filter-menu__chev"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            );
          })}
        </div>

        {/* A tap on the dimmed page around the sheet closes it. Keys need no listener here: Escape
            closes a modal <dialog> by itself. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
        <dialog
          ref={sheet}
          className="filter-sheet"
          aria-labelledby="filter-sheet-h"
          onClose={() => setSheetFor(null)}
          onClick={(e) => e.target === e.currentTarget && setSheetFor(null)}
        >
          {inSheet && (
            <div className="filter-sheet__in">
              <button
                type="button"
                className="filter-sheet__grab"
                aria-label="Close"
                onClick={() => setSheetFor(null)}
              />
              <h2 id="filter-sheet-h" className="filter-sheet__title">
                {inSheet.label}
              </h2>
              <FilterGroup
                label={inSheet.label}
                value={inSheet.value}
                options={inSheet.options}
                onChange={(v) => {
                  set(inSheet.key, v, false);
                  setSheetFor(null);
                }}
              />
            </div>
          )}
        </dialog>

        <ol className="index" aria-label="Projects">
          <li className="index__row index__row--head" aria-hidden="true">
            <span>No.</span>
            <span>Project</span>
            <span>Type</span>
            <span>Surfaces</span>
            <span>Year</span>
            <span>Status</span>
          </li>
          {shown.map((p) => (
            <li key={p.slug} className="index__row" style={{ viewTransitionName: `row-${p.slug}` }}>
              <span className="t-value">{p.n}</span>
              <span className="index__name">
                <Link to={workPath(p)} className="index__link" viewTransition>
                  {p.name}
                </Link>
                <span className="index__line t-small text-2">{p.line}</span>
              </span>
              <span className="index__type t-small">
                {OWNERSHIP_LABEL[p.ownership]}
                {p.flagship && <span className="index__case t-value">case study</span>}
              </span>
              <span className="index__plat t-value">
                {p.platforms.map((x) => PLATFORM_LABEL[x]).join(" · ")}
              </span>
              <span className="t-value">{p.year}</span>
              <span className="status" data-s={STATUS_MARK[p.status]}>
                {STATUS_GROUP_LABEL[STATUS_GROUP[p.status]]}
              </span>
            </li>
          ))}
          {!shown.length && (
            <li className="index__empty t-small text-2">
              No project matches all three filters.{" "}
              <button
                type="button"
                className="link"
                onClick={() => setParams({}, { replace: true })}
              >
                Clear filters
              </button>
            </li>
          )}
        </ol>
        <p className="t-small text-3 work-all__note">
          {ARCHIVE.length} more projects sit behind the case studies. Each page states my role in
          words; where a commit count appears, it only supports that statement.
        </p>
      </section>
    </div>
  );
}

function FilterGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: [string, string][];
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="filters__group" role="group" aria-label={label}>
      <span className="t-label">{label}</span>
      <div className="filters__opts">
        <button
          type="button"
          className="filter"
          aria-pressed={!value}
          onClick={() => onChange(null)}
        >
          All
        </button>
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            className="filter"
            aria-pressed={value === v}
            onClick={() => onChange(value === v ? null : v)}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The eight case studies as a large index. On fine pointers a preview follows the cursor. */
function CaseIndex() {
  const { allowed } = useMotion();
  const [active, setActive] = useState<string | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  useEffect(() => {
    const el = preview.current;
    if (!el || !allowed || !matchMedia("(pointer: fine) and (min-width: 1100px)").matches) return;
    const p = pos.current;
    const move = (e: PointerEvent) => {
      p.tx = e.clientX;
      p.ty = e.clientY;
      if (!p.raf) p.raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      p.x += (p.tx - p.x) * 0.16;
      p.y += (p.ty - p.y) * 0.16;
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(p.raf);
      p.raf = 0;
    };
  }, [allowed]);

  return (
    <div className="cases" onPointerLeave={() => setActive(null)}>
      <ol className="cases__list">
        {FLAGSHIPS.map((p, i) => (
          <li
            key={p.slug}
            className="cases__row"
            data-active={active === p.slug}
            data-reveal
            style={{ "--delay": `${i * 40}ms` } as CSSProperties}
            onPointerEnter={() => setActive(p.slug)}
          >
            <Link
              to={workPath(p)}
              className="cases__link"
              viewTransition
              onFocus={() => setActive(p.slug)}
            >
              <span className="cases__n t-value">{p.n}</span>
              <span className="cases__name">
                <span style={{ viewTransitionName: `${p.slug}-title` }}>{p.name}</span>
              </span>
              <span className="cases__line t-small">{p.teaser}</span>
              <span className="cases__meta">
                <span className="t-value">{p.label.split(" · ")[0]}</span>
                <span className="status" data-s={STATUS_MARK[p.status]}>
                  {STATUS_GROUP_LABEL[STATUS_GROUP[p.status]]}
                </span>
              </span>
              <span className="cases__thumb" aria-hidden="true">
                <ProjectThumb p={p} sizes="(min-width: 720px) 40vw, 90vw" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div
        ref={preview}
        className="cases__preview"
        aria-hidden="true"
        data-on={active ? "true" : "false"}
      >
        {FLAGSHIPS.map((p) => (
          <div key={p.slug} className="cases__preview-item" data-on={active === p.slug}>
            <ProjectThumb p={p} sizes="420px" />
          </div>
        ))}
      </div>
    </div>
  );
}
