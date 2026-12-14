// How the hero answers the travel of the mark (and, on fine pointers, the pointer): the portrait
// lifts and fades, its caption and (on wide screens) the text give way.
//
// The stage writes the final transform and opacity straight onto the few elements that move. These
// values used to be CSS variables (--travel, --px, --py) set on the hero section, with the maths in
// site.css; but a variable set on the hero restyles every element inside it, on every frame of the
// flight. On a mid-range phone (Infinix X670, Chrome 159) that cost about 8 ms a frame and held the
// flight to 40-odd frames a second; the direct writes cost under 1 ms.

import { styleWriter } from "./styleWriter";

/** Below this width the hero stacks: the mark starts in the photograph, below all of the text. */
export const HERO_PHONE_QUERY = "(max-width: 719px)";

export interface HeroMotionValues {
  portraitTransform: string;
  portraitOpacity: string;
  imgTranslate: string;
  capOpacity: string;
  /** Opacity of the hero text; empty (the stylesheet's own value) on phones. */
  textOpacity: string;
  /** Opacity of the facts; empty (the stylesheet's own value) on phones. */
  factsOpacity: string;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// toFixed without "-0.00".
const fix = (v: number, digits: number) =>
  (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits);

export function heroMotionValues(
  travel: number,
  px: number,
  py: number,
  phone: boolean,
): HeroMotionValues {
  return {
    portraitTransform:
      `translate3d(${fix(px * -9, 2)}px, ${fix(py * -6 + travel * -48, 2)}px, 0) ` +
      `scale(${fix(1 - travel * 0.07, 4)})`,
    // Phones: the photograph is on the second screen. It stays at full strength while it is being
    // looked at, and only fades once it is leaving the top.
    portraitOpacity: fix(
      phone ? clamp01(1 - Math.max(0, travel - 0.45) * 1.8) : clamp01(1 - travel * 0.85),
      3,
    ),
    // Depth: the photograph drifts slightly against its frame as the pointer moves.
    imgTranslate: `${fix(px * 5, 2)}px ${fix(py * 4, 2)}px`,
    // The caption lies where the mark sets off: it makes way as soon as the mark moves (it repeats
    // the name and city the hero already gives).
    capOpacity: fix(clamp01(1 - travel * 4), 3),
    // Wide screens: the text gives way as the object travels across it, and the facts, which lie in
    // its path, have gone before it arrives. Phones: the mark falls below all of the text.
    textOpacity: phone ? "" : fix(clamp01(1 - travel * 1.9), 3),
    factsOpacity: phone ? "" : fix(clamp01(1 - travel * 3.2), 3),
  };
}

export type HeroMotion = ReturnType<typeof heroMotion>;

/** Writes heroMotionValues onto the hero's elements, touching only values that changed. */
export function heroMotion(hero: HTMLElement) {
  const one = (selector: string) => hero.querySelector<HTMLElement>(selector);
  const portrait = one(".portrait");
  const img = one(".portrait__img");
  const cap = one(".portrait__cap");
  const facts = one(".hero__facts");
  const texts = Array.from(hero.querySelectorAll<HTMLElement>(".hero__text > *"));
  const phone = matchMedia(HERO_PHONE_QUERY);
  const style = styleWriter();

  return {
    apply(travel: number, px: number, py: number) {
      const v = heroMotionValues(travel, px, py, phone.matches);
      style.set(portrait, "transform", v.portraitTransform);
      style.set(portrait, "opacity", v.portraitOpacity);
      style.set(img, "translate", v.imgTranslate);
      style.set(cap, "opacity", v.capOpacity);
      for (const t of texts) style.set(t, "opacity", v.textOpacity);
      style.set(facts, "opacity", v.factsOpacity);
    },
    /** Hands every value back to the stylesheet. */
    reset: style.reset,
  };
}
