// One shared IntersectionObserver for simple reveals (M-05) and image-mask reveals (M-06).
// Elements opt in with data-reveal or data-mask; CSS does the animating.

let observer: IntersectionObserver | null = null;

export function observeReveals(root: ParentNode = document): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          observer?.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
  );
  const els = root.querySelectorAll<HTMLElement>(
    "[data-reveal]:not(.is-in), [data-mask]:not(.is-in)",
  );
  els.forEach((el) => observer!.observe(el));
  return () => els.forEach((el) => observer?.unobserve(el));
}
