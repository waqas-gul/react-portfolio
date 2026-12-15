import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { createPortal } from "react-dom";
import { useMotion } from "~/lib/motion";
import { makeParts } from "./parts";
import { useStage } from "./StageContext";
import { chooseTier, probeCapabilities, type TierChoice } from "./tier";
import type { WebGLStageProps } from "./webgl/WebGLStage";

type GLComponent = ComponentType<WebGLStageProps>;

// The CSS 3D tier (and its engraved artwork) is fetched once the tier is chosen after hydration,
// so it is not part of the JavaScript every page needs up front.
const loadCssStage = () => import("./CssStage").then((m) => ({ default: m.CssStage }));
const CssStage = lazy(loadCssStage);
type GsapModule = typeof import("gsap").gsap;

/**
 * The stage behind the hero and the "Six layers" band. It picks the tier, wires GSAP (entrance
 * tween, scroll progress, active layer) into the shared clock (wire.ts), and cross-fades from the
 * CSS 3D tier to WebGL at an identical pose when WebGL is ready. Wide screens: full-screen and
 * sticky. Phones and tablets: inside the sticky strip of the layers section, so the phone's own
 * scrolling carries the mark.
 */
export function Stage() {
  const { clock, anchors, articles, choice, setChoice, setLayer } = useStage();
  const motion = useMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const [GL, setGL] = useState<GLComponent | null>(null);
  const [glState, setGlState] = useState<"off" | "loading" | "live" | "failed">("off");
  const [cssOn, setCssOn] = useState(true);
  const [stats, setStats] = useState<{ fps: number; dpr: number } | null>(null);
  const [review, setReview] = useState(false);
  const [strip, setStrip] = useState<HTMLElement | null>(null);
  const parts = useMemo(() => makeParts(8), []);

  const gsapRef = useRef<GsapModule | null>(null);
  const entrance = useRef<{ started: boolean; tween?: { kill(): void } }>({ started: false });

  // Where the stage lives: below 1100 px, in the strip.
  useEffect(() => {
    const narrow = matchMedia("(max-width: 1099px)");
    const update = () =>
      setStrip(
        narrow.matches
          ? (anchors.current.layers?.closest<HTMLElement>("[data-sticky]") ?? null)
          : null,
      );
    update();
    narrow.addEventListener("change", update);
    return () => narrow.removeEventListener("change", update);
  }, [anchors]);

  // 1. Choose the tier once the motion preference is known (and again if it changes).
  useEffect(() => {
    if (!motion.ready) return;
    const params = new URLSearchParams(window.location.search);
    setReview(params.has("review"));
    const next = chooseTier(probeCapabilities(motion.paused), params.get("tier"));
    if (next.tier >= 1) void loadCssStage();
    setChoice(next);
  }, [motion.ready, motion.paused, motion.reduced, setChoice]);

  const tier = choice?.tier ?? 0;

  const startEntrance = useCallback(() => {
    const gsap = gsapRef.current;
    if (!gsap || entrance.current.started) return;
    entrance.current.started = true;
    const compact = clock.layout.compact;
    entrance.current.tween = gsap.to(clock.inputs, {
      intro: 1,
      duration: compact ? 2.0 : 2.6,
      ease: "none",
      onStart: () => {
        clock.tweening = true;
        clock.wake();
      },
      onUpdate: clock.wake,
      onComplete: () => {
        clock.tweening = false;
        clock.resetDrift();
        clock.wake();
      },
    });
  }, [clock]);

  // 2. Layout, GSAP wiring (wire.ts, fetched with GSAP) and the entrance, for tiers 1 and 2.
  useEffect(() => {
    if (tier < 1 || !choice) return;
    const stage = stageRef.current;
    const { hero, heroSection, layers, layersSection } = anchors.current;
    if (!stage || !hero || !heroSection || !layers) return;

    let disposed = false;
    let unwire: (() => void) | undefined;
    let timer = 0;
    clock.inputs.intro = 0;
    entrance.current = { started: false };

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("./wire")]).then(
      ([{ gsap }, { ScrollTrigger }, { wireStage }]) => {
        if (disposed) return;
        gsapRef.current = gsap;
        unwire = wireStage({
          gsap,
          ScrollTrigger,
          clock,
          stage,
          strip,
          hero,
          heroSection,
          layers,
          layersSection,
          articles: articles.current,
          setLayer,
        });
        // When does the object assemble? CSS tier and deferred (mobile) WebGL: right away.
        // Desktop WebGL: as soon as its first frame is drawn, or after 2.6 s at the latest.
        const desktopGL = choice.tier === 2 && !choice.deferUntilInteraction;
        timer = window.setTimeout(startEntrance, desktopGL ? 2600 : 180);
        clock.renderNow();
      },
    );

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      entrance.current.tween?.kill();
      clock.tweening = false;
      unwire?.();
      clock.stop();
    };
  }, [tier, choice, strip, clock, anchors, articles, setLayer, startEntrance]);

  // 3. Load the WebGL chunk: at once on desktop; on phones after the first interaction, at the
  //    first quiet moment with the stage on screen (whenQuiet.ts, itself fetched only there).
  useEffect(() => {
    setGL(null);
    setGlState("off");
    setCssOn(true);
    if (!choice || choice.tier !== 2) return;
    let cancelled = false;
    const load = () => {
      setGlState("loading");
      import("./webgl/WebGLStage")
        .then((m) => !cancelled && setGL(() => m.default))
        .catch(() => !cancelled && setGlState("failed"));
    };
    if (choice.deferUntilInteraction) {
      let stop: (() => void) | undefined;
      import("./whenQuiet")
        .then((m) => {
          // The phone stage is in the page itself; the full-screen one is sticky, so its wrapper
          // says when it is on screen.
          const stage = stageRef.current;
          if (!cancelled) stop = m.whenQuiet(strip ? stage : (stage?.parentElement ?? null), load);
        })
        .catch(() => !cancelled && setGlState("failed"));
      return () => {
        cancelled = true;
        stop?.();
      };
    }
    load();
    return () => {
      cancelled = true;
    };
    // A move between the screen and the strip remounts the stage: start again from the CSS tier.
  }, [choice, strip]);

  const onReady = useCallback(() => {
    setGlState("live");
    startEntrance();
    window.setTimeout(() => setCssOn(false), 450);
  }, [startEntrance]);

  const onSlow = useCallback(
    (reason: string) => {
      console.info(`[stage] WebGL removed: ${reason}; CSS 3D tier restored`);
      setCssOn(true);
      setGlState("failed");
      setGL(null);
      clock.renderNow();
    },
    [clock],
  );

  const onStats = useCallback((fps: number, dpr: number) => setStats({ fps, dpr }), []);

  const node = (
    <div ref={stageRef} className="stage" data-gl={glState} aria-hidden="true">
      {tier >= 1 && cssOn && (
        <Suspense fallback={null}>
          <CssStage clock={clock} visible={glState !== "live"} />
        </Suspense>
      )}
      {tier === 2 && GL && glState !== "failed" && choice && (
        <div className="webgl-stage" data-live={glState === "live"}>
          <GL
            clock={clock}
            quality={choice.quality}
            labels={labels}
            onReady={onReady}
            onSlow={onSlow}
            onStats={review ? onStats : undefined}
          />
          <div className="stage-labels">
            {parts.map((p, i) => (
              <span
                key={p.id}
                ref={(el) => void (labels.current[i] = el)}
                className="stage-label t-value"
                style={{ opacity: 0 }}
              >
                {p.n} <b>{p.label}</b>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
  return (
    <>
      {strip ? createPortal(node, strip) : node}
      {review && <ReviewPanel choice={choice} glState={glState} stats={stats} />}
    </>
  );
}

function ReviewPanel({
  choice,
  glState,
  stats,
}: {
  choice: TierChoice | null;
  glState: string;
  stats: { fps: number; dpr: number } | null;
}) {
  const shown = choice?.tier === 2 && glState !== "live" && glState !== "failed" ? 1 : choice?.tier;
  return (
    <aside className="review-panel" aria-label="Prototype review controls">
      <p className="t-label">Review</p>
      <p className="t-value">
        Tier {shown ?? "–"} {choice?.tier === 2 ? `(${choice.quality}, WebGL ${glState})` : ""}
        <br />
        {choice?.reason}
        {stats && (
          <>
            <br />
            {stats.fps.toFixed(0)} fps at pixel ratio {stats.dpr}
          </>
        )}
      </p>
      <p className="review-panel__links">
        {(["0", "1", "2"] as const).map((t) => (
          <a key={t} href={`?review&tier=${t}`} className="link">
            Tier {t}
          </a>
        ))}
        <a href="?review" className="link">
          Auto
        </a>
      </p>
    </aside>
  );
}
