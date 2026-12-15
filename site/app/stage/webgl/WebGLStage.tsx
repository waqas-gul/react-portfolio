import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NeutralToneMapping, type PerspectiveCamera } from "three";
import { useTheme, type Theme } from "~/lib/theme";
import type { StageClock } from "../clock";
import { FOV_DEG, type Pose, type StageInputs, type StageLayout } from "../pose";
import { styleWriter } from "../styleWriter";
import type { Quality } from "../tier";
import { SculptureRig, type LabelPoint } from "./rig";
import { aimCamera } from "./view";

// Tier 2. Loaded as its own chunk. React Three Fiber hosts the renderer; the clock decides when a
// frame is drawn (frameloop "never" + advance), so an idle page renders nothing.

export interface WebGLStageProps {
  clock: StageClock;
  quality: Quality;
  labels: React.MutableRefObject<(HTMLElement | null)[]>;
  onReady: () => void;
  onSlow: (reason: string) => void;
  onStats?: (fps: number, dpr: number) => void;
}

const DPR_STEPS = { high: [1.75, 1.25, 1], lite: [1.5, 1.15, 1] };

export default function WebGLStage(props: WebGLStageProps) {
  // Read here and passed down: the Canvas renders its children in a separate React root.
  const { theme } = useTheme();
  const steps = DPR_STEPS[props.quality];
  const [step, setStep] = useState(0);
  const dpr = Math.min(
    steps[step]!,
    typeof window === "undefined" ? 1 : window.devicePixelRatio || 1,
  );
  return (
    <Canvas
      className="webgl-stage__canvas"
      // The sculpture is scenery. React Three Fiber gives its wrapper `pointer-events: auto` by
      // default, which would put a full-screen canvas in front of every link under the stage.
      style={{ pointerEvents: "none" }}
      // It takes no pointer events, so it need not measure itself on every scroll (the phone stage
      // moves with the page).
      resize={{ scroll: false }}
      frameloop="never"
      dpr={dpr}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: FOV_DEG, near: 10, far: 20000, position: [0, 0, 1000] }}
      aria-hidden="true"
    >
      <Rig
        {...props}
        theme={theme}
        dpr={dpr}
        onStepDown={() => setStep((s) => s + 1)}
        canStepDown={step < steps.length - 1}
      />
    </Canvas>
  );
}

function Rig({
  clock,
  quality,
  labels,
  onReady,
  onSlow,
  onStats,
  dpr,
  onStepDown,
  canStepDown,
  theme,
}: WebGLStageProps & {
  dpr: number;
  onStepDown: () => void;
  canStepDown: boolean;
  theme: Theme;
}) {
  const { gl, scene, camera, advance } = useThree();
  const rigRef = useRef<SculptureRig | null>(null);
  const callbacks = useRef({ onReady, onSlow, onStats, onStepDown, canStepDown, dpr });
  callbacks.current = { onReady, onSlow, onStats, onStepDown, canStepDown, dpr };
  // The rig is built in the theme of the moment; a later switch recolours it in place (below).
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useLayoutEffect(() => {
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 1.02;
    gl.setClearColor(0x000000, 0);
    const rig = new SculptureRig(gl, scene, quality, themeRef.current);
    rigRef.current = rig;
    const cam = camera as PerspectiveCamera;
    const points: LabelPoint[] = [];
    const style = styleWriter();
    let readySent = false;
    let view = "";

    // Frame-rate watch: only while frames are continuous (gaps over 120 ms reset the window).
    let acc = 0,
      frames = 0,
      last = 0,
      slowWindows = 0;

    // Build in short steps, then compile every shader before the first frame, off the main thread
    // where the driver allows it (KHR_parallel_shader_compile). Hidden objects are shown for the
    // compile so the glass plates do not compile mid-scroll; the first apply() restores visibility.
    let compiled = false;
    let cancelled = false;
    rig
      .build()
      .then(async (built) => {
        if (!built || cancelled) return;
        scene.add(rig.root);
        rig.root.traverse((o) => (o.visible = true));
        await gl.compileAsync(scene, cam).catch(() => {});
        if (cancelled) return;
        compiled = true;
        clock.renderNow();
      })
      .catch((e: unknown) => {
        // A failed build falls back to the CSS stage, like a slow one.
        if (!cancelled) callbacks.current.onSlow(`3D build failed: ${String(e)}`);
      });

    const render = (pose: Pose, inputs: StageInputs, l: StageLayout) => {
      if (!compiled) return;
      // The eye moves with the travel on the phone stage; elsewhere it changes only with the size.
      const { x, y, d } = pose.eye;
      const key = `${l.width} ${l.height} ${x.toFixed(1)} ${y.toFixed(1)} ${d.toFixed(1)}`;
      if (key !== view) {
        view = key;
        aimCamera(cam, l.width, l.height, pose.eye);
      }
      rig.apply(pose);
      const now = performance.now();
      advance(now);

      // Label positions for the DOM overlay, written only when they change (styleWriter.ts).
      if (pose.labels > 0.001) {
        rig.labelPoints(cam, l.width, l.height, points);
        points.forEach((p, i) => {
          const el = labels.current[i];
          if (!el) return;
          style.set(el, "transform", `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`);
          const dim = pose.parts[i]!.dim;
          style.set(el, "opacity", (pose.labels * (1 - dim * 0.55)).toFixed(3));
          style.set(el, "--f", (inputs.focus[i] ?? 0).toFixed(3));
        });
      } else {
        labels.current.forEach((el) => style.set(el, "opacity", "0"));
      }

      if (!readySent) {
        readySent = true;
        callbacks.current.onReady();
      }

      const dt = now - last;
      last = now;
      if (dt > 120) {
        acc = 0;
        frames = 0;
        return;
      }
      acc += dt;
      frames++;
      if (acc > 2000) {
        const fps = (frames * 1000) / acc;
        callbacks.current.onStats?.(fps, callbacks.current.dpr);
        acc = 0;
        frames = 0;
        if (fps < 45) {
          if (callbacks.current.canStepDown) callbacks.current.onStepDown();
          else if (++slowWindows >= 2)
            callbacks.current.onSlow(`average ${fps.toFixed(0)} fps at the lowest pixel ratio`);
        } else slowWindows = 0;
      }
    };
    const remove = clock.add(render);
    clock.renderNow();
    return () => {
      cancelled = true;
      remove();
      scene.remove(rig.root);
      rig.dispose();
      rigRef.current = null;
    };
  }, [gl, scene, camera, advance, clock, quality, labels]);

  // A theme switch: draw the new colours at once, and again when the engravings are redrawn.
  useLayoutEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    void rig.setTheme(theme).then(() => {
      if (rigRef.current === rig) clock.renderNow();
    });
    clock.renderNow();
  }, [theme, clock]);

  // A resize or pixel-ratio change clears the drawing buffer: draw once at the new size.
  const size = useThree((s) => s.size);
  useEffect(() => {
    clock.renderNow();
  }, [dpr, size.width, size.height, clock]);

  return null;
}
