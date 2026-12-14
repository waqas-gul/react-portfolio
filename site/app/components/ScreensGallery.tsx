import { useEffect, useRef, type CSSProperties } from "react";
import { useMotion } from "~/lib/motion";
import { Browser, Phone, Plain } from "./Devices";

// A strip of real captures. Desktop with motion: the section pins and the strip travels sideways as
// the page scrolls (GSAP scrub). Phones: a native scroll-snap strip. Desktop without motion: a grid.

export interface GalleryItem {
  id: string;
  /** "image": a phone-shaped capture with its own frame (a store screenshot), shown as it is. */
  kind: "phone" | "browser" | "image";
  surface: string;
  screen: string;
}

interface Props {
  items: GalleryItem[];
  labelledBy: string;
}

export function ScreensGallery({ items, labelledBy }: Props) {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { allowed } = useMotion();

  useEffect(() => {
    const el = section.current,
      tr = track.current;
    if (!el || !tr || !allowed) return;
    let revert: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1100px)", () => {
        el.dataset.pinned = "true";
        const distance = () => Math.max(0, tr.scrollWidth - el.clientWidth);
        gsap.to(tr, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (st) => el.style.setProperty("--p", st.progress.toFixed(4)),
          },
        });
        return () => {
          delete el.dataset.pinned;
          el.style.removeProperty("--p");
        };
      });
      revert = () => mm.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [allowed]);

  return (
    // The outer div stays owned by React; GSAP's pin spacer goes between it and the section.
    <div>
      <div ref={section} className="gallery">
        <div
          ref={track}
          className="gallery__track"
          role="region"
          aria-labelledby={labelledBy}
          // A strip that scrolls sideways must be reachable by keyboard (axe: scrollable-region-focusable).
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          {items.map((it, i) => (
            <figure
              key={it.id}
              className={`gallery__item gallery__item--${it.kind}`}
              style={{ "--i": i } as CSSProperties}
            >
              {it.kind === "phone" ? (
                <Phone
                  shotId={it.id}
                  what={`${it.surface}, ${it.screen}`}
                  sizes="(min-width: 1100px) 18vw, 62vw"
                />
              ) : it.kind === "image" ? (
                <Plain
                  shotId={it.id}
                  what={`${it.surface}, ${it.screen}`}
                  sizes="(min-width: 1100px) 18vw, 62vw"
                />
              ) : (
                <Browser
                  shotId={it.id}
                  what={`${it.surface}, ${it.screen}`}
                  sizes="(min-width: 1100px) 56vw, 88vw"
                />
              )}
              <figcaption className="gallery__cap">
                <span className="t-value">{String(i + 1).padStart(2, "0")}</span>
                <span className="t-small">
                  <b>{it.surface}</b> {it.screen}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="gallery__progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
