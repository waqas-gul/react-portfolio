import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { StageClock } from "./clock";
import type { Tier, TierChoice } from "./tier";

export type AnchorName = "hero" | "heroSection" | "layers" | "layersSection";

interface StageCtx {
  clock: StageClock;
  anchors: React.MutableRefObject<Partial<Record<AnchorName, HTMLElement>>>;
  articles: React.MutableRefObject<(HTMLElement | null)[]>;
  setAnchor: (name: AnchorName) => (el: HTMLElement | null) => void;
  choice: TierChoice | null;
  setChoice: (c: TierChoice | null) => void;
  tier: Tier;
  /** Active layer (-1 for none), mirrored into React for the layer index buttons. */
  layer: number;
  setLayer: (i: number) => void;
}

const Ctx = createContext<StageCtx | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const clock = useRef<StageClock | null>(null);
  clock.current ??= new StageClock();
  const anchors = useRef<Partial<Record<AnchorName, HTMLElement>>>({});
  const articles = useRef<(HTMLElement | null)[]>([]);
  const [choice, setChoice] = useState<TierChoice | null>(null);
  const [layer, setLayer] = useState(-1);
  const setAnchor = useCallback(
    (name: AnchorName) => (el: HTMLElement | null) => {
      if (el) anchors.current[name] = el;
      else delete anchors.current[name];
    },
    [],
  );
  return (
    <Ctx.Provider
      value={{
        clock: clock.current,
        anchors,
        articles,
        setAnchor,
        choice,
        setChoice,
        tier: choice?.tier ?? 0,
        layer,
        setLayer,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStage() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStage outside StageProvider");
  return c;
}
