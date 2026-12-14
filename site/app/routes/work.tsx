import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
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

  const set = (key: "type" | "platform" | "status", value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const apply = () => setParams(next, { replace: true, preventScrollReset: true });
    // Rows glide to their new places (View Transitions, rows carry their own names).
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (allowed && doc.startViewTransition) {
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
          <FilterGroup
            label="Type"
            value={type}
            options={FILTERS.type.map((v) => [v, OWNERSHIP_LABEL[v]])}
            onChange={(v) => set("type", v)}
          />
          <FilterGroup
            label="Platform"
            value={platform}
            options={FILTERS.platform.map((v) => [v, PLATFORM_LABEL[v]])}
            onChange={(v) => set("platform", v)}
          />
          <FilterGroup
            label="Status"
            value={status}
            options={FILTERS.status.map((v) => [v, STATUS_GROUP_LABEL[v]])}
            onChange={(v) => set("status", v)}
          />
        </div>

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
