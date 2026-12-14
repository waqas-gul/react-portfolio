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
import { useMotion } from "~/lib/motion";
import type { HeroMotion } from "./heroMotion";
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
 * The sticky stage behind the hero and the "Six layers" band. It picks the tier, wires GSAP
 * (entrance tween, scroll progress, active layer) into the shared clock, and cross-fades from
 * the CSS 3D tier to WebGL at an identical pose when WebGL is ready.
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
  const parts = useMemo(() => makeParts(8), []);

  const gsapRef = useRef<GsapModule | null>(null);
  const entrance = useRef<{ started: boolean; tween?: { kill(): void } }>({ started: false });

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

  // 2. Layout, GSAP wiring and the entrance, for tiers 1 and 2.
  useEffect(() => {
    if (tier < 1 || !choice) return;
    const stage = stageRef.current;
    const hero = anchors.current.hero;
    const heroSection = anchors.current.heroSection;
    const layersAnchor = anchors.current.layers;
    if (!stage || !hero || !heroSection || !layersAnchor) return;

    let disposed = false;
    const cleanups: (() => void)[] = [];
    let heroDocTop = 0;
    clock.inputs.intro = 0;
    entrance.current = { started: false };

    // Layout position without transforms (the portrait it sits in moves with the pointer and scroll).
    const layoutRect = (el: HTMLElement) => {
      let x = 0,
        y = 0;
      for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      return { left: x, docTop: y, width: el.offsetWidth, height: el.offsetHeight };
    };
    const measure = () => {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      const a = layoutRect(hero);
      heroDocTop = a.docTop;
      const hr = { left: a.left, top: a.docTop - window.scrollY, width: a.width, height: a.height };
      // The layers slot moves with its sticky column; onFrame keeps its position current.
      const st = stage.getBoundingClientRect();
      const lr = layersAnchor.getBoundingClientRect();
      clock.layout = {
        width: w,
        height: h,
        from: { x: hr.left - st.left, y: hr.top - st.top, w: hr.width, h: hr.height },
        to: { x: lr.left - st.left, y: lr.top - st.top, w: lr.width, h: lr.height },
        // Matches the layers band: below 1100 px it is a strip under the heading, not a column.
        compact: w < 1100,
      };
    };
    measure();

    // Where the layers slot is right now, in stage coordinates. Read at the start of a frame, before
    // any style writes, so it never forces a layout. The sculpture follows the slot while the column
    // scrolls up and lands as it sticks.
    const slot = () => {
      const st = stage.getBoundingClientRect();
      const lr = layersAnchor.getBoundingClientRect();
      return { x: lr.left - st.left, y: lr.top - st.top, stageTop: st.top };
    };
    // The portrait, its caption and the hero text answer the travel and the pointer (heroMotion.ts,
    // loaded with GSAP below).
    let heroFx: HeroMotion | null = null;
    clock.onFrame = () => {
      const p = slot();
      clock.layout.to.x = p.x;
      clock.layout.to.y = p.y;
      clock.layout.from.y = heroDocTop - window.scrollY - p.stageTop;
      const s = clock.inputs;
      heroFx?.apply(s.travel, s.px, s.py);
    };

    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        measure();
        clock.renderNow();
      });
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));

    // After the flight the slot only moves when the column unsticks: wake the clock only then.
    const onScroll = () => {
      if (clock.inputs.travel < 0.999) return; // the travel trigger already keeps the clock awake
      const p = slot();
      if (Math.abs(p.y - clock.layout.to.y) > 0.5 || Math.abs(p.x - clock.layout.to.x) > 0.5)
        clock.wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // Pause rendering whenever the stage is off-screen.
    const io = new IntersectionObserver(([e]) => clock.setVisible(!!e?.isIntersecting), {
      threshold: 0,
    });
    io.observe(stage.parentElement ?? stage);
    cleanups.push(() => io.disconnect());

    // Pointer orbit on fine pointers only.
    if (matchMedia("(pointer: fine)").matches) {
      const move = (e: PointerEvent) => {
        clock.target.px = (e.clientX / window.innerWidth) * 2 - 1;
        clock.target.py = (e.clientY / window.innerHeight) * 2 - 1;
        clock.wake();
      };
      const out = (e: PointerEvent) => {
        if (!e.relatedTarget) {
          clock.target.px = 0;
          clock.target.py = 0;
          clock.wake();
        }
      };
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerout", out);
      cleanups.push(() => {
        window.removeEventListener("pointermove", move);
        document.removeEventListener("pointerout", out);
      });
    }

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { heroMotion }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("./heroMotion"),
      ]);
      if (disposed) return;
      heroFx = heroMotion(heroSection);
      gsap.registerPlugin(ScrollTrigger);
      gsapRef.current = gsap;
      const ctx = gsap.context(() => {
        // The flight ends exactly when the sticky column settles: beside the heading on wide
        // screens, below it on narrow ones. Where the column starts in the flow is read with
        // stickiness switched off for that one measurement (only on refresh), because a stuck
        // element reports where it is stuck, not where it sits in the page.
        const sticky = layersAnchor.closest<HTMLElement>("[data-sticky]");
        const flowTop = (el: HTMLElement) => {
          const prev = el.style.position;
          el.style.position = "static";
          const top = el.getBoundingClientRect().top + window.scrollY;
          el.style.position = prev;
          return top;
        };
        const fallback = anchors.current.layersSection ?? heroSection;
        const travel = ScrollTrigger.create({
          trigger: heroSection,
          start: "top top",
          end: () =>
            sticky
              ? flowTop(sticky) - (parseFloat(getComputedStyle(sticky).top) || 0)
              : fallback.getBoundingClientRect().top + window.scrollY,
          onUpdate: (self) => {
            clock.target.travel = self.progress;
            clock.wake();
          },
          onRefresh: () => measure(),
        });
        clock.target.travel = clock.inputs.travel = travel.progress;
      });
      cleanups.push(() => ctx.revert());

      // Wide screens read the layers by scrolling; narrow screens switch them with the buttons
      // (see Layers.tsx), so the scroll triggers exist only on wide screens.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1100px)", () => {
        articles.current.forEach((el, i) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: "top 62%",
            end: "bottom 62%",
            onToggle: (self) => {
              if (self.isActive) {
                clock.target.layer = i;
                setLayer(i);
              } else if (clock.target.layer === i) {
                clock.target.layer = -1;
                setLayer(-1);
              }
              clock.wake();
            },
          });
        });
        return () => {
          clock.target.layer = -1;
          setLayer(-1);
        };
      });
      cleanups.push(() => mm.revert());

      // When does the object assemble? CSS tier and deferred (mobile) WebGL: right away.
      // Desktop WebGL: as soon as its first frame is drawn, or after 2.6 s at the latest.
      if (choice.tier === 2 && !choice.deferUntilInteraction) {
        const t = window.setTimeout(startEntrance, 2600);
        cleanups.push(() => window.clearTimeout(t));
      } else {
        const t = window.setTimeout(startEntrance, 180);
        cleanups.push(() => window.clearTimeout(t));
      }
      clock.renderNow();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      entrance.current.tween?.kill();
      clock.tweening = false;
      clock.onFrame = undefined;
      clock.stop();
      cleanups.forEach((f) => f());
      heroFx?.reset();
    };
  }, [tier, choice, clock, anchors, articles, setLayer, startEntrance]);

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
          if (!cancelled) stop = m.whenQuiet(stageRef.current?.parentElement ?? null, load);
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
  }, [choice]);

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

  return (
    <>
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
