import { createElement, useEffect, useRef, type ReactNode } from "react";
import { useMotion } from "~/lib/motion";

// M-03: headings reveal line by line as they enter (GSAP SplitText with masks, re-split on resize).
// The text is in the HTML from the start; only when motion is allowed does script hide and reveal it.

interface Props {
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
  /** Reveal on load instead of on scroll. */
  immediate?: boolean;
  delay?: number;
}

export function RevealHeading({ as = "h2", id, className, children, immediate, delay = 0 }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { allowed } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !allowed) return;
    let revert: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { SplitText }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/SplitText"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(SplitText, ScrollTrigger);
      const ctx = gsap.context(() => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          aria: "auto",
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 108,
              duration: 1.05,
              stagger: 0.09,
              delay,
              ease: "expo.out",
              scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
            }),
        });
      }, el);
      revert = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [allowed, immediate, delay]);

  return createElement(as, { ref, id, className }, children);
}
