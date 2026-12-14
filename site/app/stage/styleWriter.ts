// Per-frame style writes that skip values already in place. The stage writes on every frame of a
// movement; most values (opacities, focus, the caption, the hero text on phones) stay the same for
// long stretches, and a custom property written on an element restyles everything inside it.

export function styleWriter() {
  const written = new Map<HTMLElement, Record<string, string>>();
  return {
    /** Sets `prop` (a CSS property or custom property) unless it already holds `value`. */
    set(el: HTMLElement | null | undefined, prop: string, value: string) {
      if (!el) return;
      let last = written.get(el);
      if (!last) written.set(el, (last = {}));
      if (last[prop] === value) return;
      last[prop] = value;
      if (value) el.style.setProperty(prop, value);
      else el.style.removeProperty(prop);
    },
    /** Removes every value this writer set, handing the elements back to the stylesheet. */
    reset() {
      for (const [el, last] of written)
        for (const prop of Object.keys(last)) el.style.removeProperty(prop);
      written.clear();
    },
  };
}
