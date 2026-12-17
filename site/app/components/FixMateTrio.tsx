import { Browser, Phone } from "./Devices";

// The FixMate composition: operations dashboard behind, customer and provider apps in front.
// The same element appears on the home chapter and the case study, so the page transition morphs it
// (view-transition-name: fx-media). On the home page the three are layers of a scene: they stand at
// their own depth and fan out as the chapter scrolls in (CSS, see "Scenes" in site.css).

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
  depth = false,
  eager = false,
}: {
  depth?: boolean;
  eager?: boolean;
}) {
  const layer = depth ? " scene__layer" : "";
  return (
    <div className="trio" style={{ viewTransitionName: "fx-media" }}>
      <Browser
        className={"trio__admin" + layer}
        shotId={TRIO.admin.id}
        what={TRIO.admin.what}
        eager={eager}
      />
      <Phone
        className={"trio__customer" + layer}
        shotId={TRIO.customer.id}
        what={TRIO.customer.what}
        eager={eager}
      />
      <Phone
        className={"trio__provider" + layer}
        shotId={TRIO.provider.id}
        what={TRIO.provider.what}
        eager={eager}
      />
    </div>
  );
}
