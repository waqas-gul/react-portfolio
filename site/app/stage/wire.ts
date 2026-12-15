// The stage's layout and scroll wiring: where the mark flies from and to, the travel and the layer
// being read (GSAP ScrollTrigger), the hero's answer to the travel, and when to render. Loaded with
// GSAP once a tier with a stage is chosen, so it is not part of the JavaScript every page needs.
//
// Two layouts. Wide screens: the stage is full-screen and sticky, and the mark's place on it is read
// from the page on every frame. Phones and tablets: the stage hangs inside the sticky strip of the
// layers section, so it scrolls with the page and sticks with the strip on the compositor, and the
// mark cannot trail them. Measured on a mid-range phone (Infinix X670, Chrome 159), the full-screen
// stage drew 30-odd frames a second during a swipe, with pauses of up to 0.4 s, while the page
// scrolled at 60: the mark fell up to 300 px behind its strip, across the chips and the heading.

import type { StageClock } from "./clock";
import { heroMotion } from "./heroMotion";
import { perspectivePx } from "./pose";

export interface WireOptions {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  clock: StageClock;
  stage: HTMLElement;
  /** Phones and tablets: the sticky strip the stage hangs in. Wide screens: null. */
  strip: HTMLElement | null;
  /** The mark's place in the hero, the hero section, and the slot the separated stack lands in. */
  hero: HTMLElement;
  heroSection: HTMLElement;
  layers: HTMLElement;
  layersSection?: HTMLElement;
  articles: (HTMLElement | null)[];
  setLayer: (i: number) => void;
}

/** Wires the stage up; returns a function that undoes all of it. */
export function wireStage(o: WireOptions): () => void {
  const { gsap, ScrollTrigger, clock, stage, strip, hero, heroSection, layers } = o;
  const cleanups: (() => void)[] = [];
  const listen = (
    target: EventTarget,
    type: string,
    fn: (e: Event) => void,
    opts?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn));
  };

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
  // Where an element sits in the page. A stuck element reports where it is stuck, not where it sits,
  // so stickiness is switched off for this one measurement.
  const flowTop = (el: HTMLElement) => {
    const prev = el.style.position;
    el.style.position = "static";
    const top = el.getBoundingClientRect().top + window.scrollY;
    el.style.position = prev;
    return top;
  };
  const stuckAt = (el: HTMLElement) => parseFloat(getComputedStyle(el).top) || 0;
  const sticky = layers.closest<HTMLElement>("[data-sticky]");

  let heroDocTop = 0;
  const measure = () => {
    const a = layoutRect(hero);
    heroDocTop = a.docTop;
    if (strip) {
      // The stage reaches from a little above the mark in the photograph (room for the entrance)
      // down to the strip's foot. Both ends move with the page during the flight, so where the mark
      // flies from and to is fixed on the stage, and only the travel moves it.
      const top = flowTop(strip);
      const above = Math.max(0, top - a.docTop + Math.max(96, a.height * 1.2));
      const h = above + strip.clientHeight;
      stage.style.top = `${-above}px`;
      stage.style.height = `${h}px`;
      const w = stage.clientWidth;
      const sr = strip.getBoundingClientRect();
      const lr = layers.getBoundingClientRect();
      const stageTop = top - above;
      // Seen from the centre of the screen as it is at each end of the travel (the trigger below
      // runs from the hero at the top of the screen to the strip settling), at the full-screen
      // stage's distance: the mark looks as it did on a full-screen stage.
      const vh = document.documentElement.clientHeight;
      clock.layout = {
        width: w,
        height: h,
        from: { x: a.left - sr.left, y: a.docTop - stageTop, w: a.width, h: a.height },
        to: { x: lr.left - sr.left, y: lr.top - sr.top + above, w: lr.width, h: lr.height },
        compact: true,
        eye: {
          x: w / 2,
          y0: layoutRect(heroSection).docTop + vh / 2 - stageTop,
          y1: top - stuckAt(strip) + vh / 2 - stageTop,
          d: perspectivePx(vh),
        },
      };
      return;
    }
    const w = stage.clientWidth,
      h = stage.clientHeight;
    // The layers slot moves with its sticky column; onFrame keeps its position current.
    const st = stage.getBoundingClientRect();
    const lr = layers.getBoundingClientRect();
    clock.layout = {
      width: w,
      height: h,
      from: { x: a.left - st.left, y: a.docTop - window.scrollY - st.top, w: a.width, h: a.height },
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
    const lr = layers.getBoundingClientRect();
    return { x: lr.left - st.left, y: lr.top - st.top, stageTop: st.top };
  };
  // The portrait, its caption and the hero text answer the travel and the pointer (heroMotion.ts).
  const heroFx = heroMotion(heroSection);
  clock.onFrame = () => {
    if (!strip) {
      const p = slot();
      clock.layout.to.x = p.x;
      clock.layout.to.y = p.y;
      clock.layout.from.y = heroDocTop - window.scrollY - p.stageTop;
    }
    const s = clock.inputs;
    heroFx.apply(s.travel, s.px, s.py);
  };

  let raf = 0;
  listen(window, "resize", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      measure();
      clock.renderNow();
    });
  });
  cleanups.push(() => cancelAnimationFrame(raf));

  // Full-screen stage: after the flight the slot only moves when the column unsticks; wake the
  // clock only then. (The phone stage moves with the strip by itself.)
  if (!strip)
    listen(
      window,
      "scroll",
      () => {
        if (clock.inputs.travel < 0.999) return; // the travel trigger already keeps the clock awake
        const p = slot();
        if (Math.abs(p.y - clock.layout.to.y) > 0.5 || Math.abs(p.x - clock.layout.to.x) > 0.5)
          clock.wake();
      },
      { passive: true },
    );

  // Pause rendering whenever the stage is off-screen. The full-screen stage is sticky, so its
  // wrapper says when; the phone stage is in the page itself.
  const io = new IntersectionObserver(([e]) => clock.setVisible(!!e?.isIntersecting), {
    threshold: 0,
  });
  io.observe(strip ? stage : (stage.parentElement ?? stage));
  cleanups.push(() => io.disconnect());

  // Pointer orbit on fine pointers only.
  if (matchMedia("(pointer: fine)").matches) {
    listen(
      window,
      "pointermove",
      (e) => {
        const p = e as PointerEvent;
        clock.target.px = (p.clientX / window.innerWidth) * 2 - 1;
        clock.target.py = (p.clientY / window.innerHeight) * 2 - 1;
        clock.wake();
      },
      { passive: true },
    );
    listen(document, "pointerout", (e) => {
      if (!(e as PointerEvent).relatedTarget) {
        clock.target.px = 0;
        clock.target.py = 0;
        clock.wake();
      }
    });
  }

  gsap.registerPlugin(ScrollTrigger);
  const ctx = gsap.context(() => {
    // The flight ends exactly when the sticky column settles: beside the heading on wide screens,
    // below it on narrow ones.
    const fallback = o.layersSection ?? heroSection;
    const travel = ScrollTrigger.create({
      trigger: heroSection,
      start: "top top",
      end: () =>
        sticky
          ? flowTop(sticky) - stuckAt(sticky)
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

  // The layer being read: the one crossing a line a little below the middle of the screen on wide
  // screens; on narrow ones, the middle of what the sticky strip leaves visible below it.
  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 1100px)", narrow: "(max-width: 1099px)" }, (c) => {
    const line = () =>
      c.conditions?.wide || !sticky
        ? "62%"
        : `${Math.round((stuckAt(sticky) + sticky.offsetHeight + document.documentElement.clientHeight) / 2)}px`;
    o.articles.forEach((el, i) => {
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: () => `top ${line()}`,
        end: () => `bottom ${line()}`,
        onToggle: (self) => {
          if (self.isActive) {
            clock.target.layer = i;
            o.setLayer(i);
          } else if (clock.target.layer === i) {
            clock.target.layer = -1;
            o.setLayer(-1);
          }
          clock.wake();
        },
      });
    });
    return () => {
      clock.target.layer = -1;
      o.setLayer(-1);
    };
  });
  cleanups.push(() => mm.revert());

  return () => {
    clock.onFrame = undefined;
    cleanups.forEach((f) => f());
    heroFx.reset();
    stage.style.removeProperty("top");
    stage.style.removeProperty("height");
  };
}
