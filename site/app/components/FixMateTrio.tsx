import { useEffect, useRef } from "react";
import { useMotion } from "~/lib/motion";
import { Browser, Phone } from "./Devices";

// The FixMate composition: operations dashboard behind, customer and provider apps in front.
// The same element appears on the home chapter and the case study, so the page transition morphs it
// (view-transition-name: fx-media). On the home page the devices fan out as the chapter scrolls in.

export const TRIO = {
  admin: {
    id: "fx-admin-dashboard",
    what: "Operations dashboard, overview. Local build, demo data.",
  },
  customer: {
    id: "fx-customer-booking",
    what: "Customer app, booking status. Local build, demo data.",
  },
  provider: {
    id: "fx-provider-offer",
    what: "Provider app, job offer with countdown. Local build, demo data.",
  },
};

export function FixMateTrio({
  scrub = false,
  eager = false,
}: {
  scrub?: boolean;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { allowed } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !scrub || !allowed) return;
    let revert: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 92%", end: "top 30%", scrub: 0.8 },
        });
        tl.from(".trio__admin", { yPercent: 10, rotateX: 14, scale: 0.94, ease: "none" }, 0)
          .from(".trio__customer", { xPercent: 42, yPercent: 16, rotateY: -22, ease: "none" }, 0)
          .from(".trio__provider", { xPercent: -42, yPercent: 22, rotateY: 22, ease: "none" }, 0);
      }, el);
      revert = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [scrub, allowed]);

  return (
    <div ref={ref} className="trio" style={{ viewTransitionName: "fx-media" }}>
      <Browser
        className="trio__admin"
        shotId={TRIO.admin.id}
        what={TRIO.admin.what}
        eager={eager}
      />
      <Phone
        className="trio__customer"
        shotId={TRIO.customer.id}
        what={TRIO.customer.what}
        eager={eager}
      />
      <Phone
        className="trio__provider"
        shotId={TRIO.provider.id}
        what={TRIO.provider.what}
        eager={eager}
      />
    </div>
  );
}
