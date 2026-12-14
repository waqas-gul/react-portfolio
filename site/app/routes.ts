import { index, route, type RouteConfig } from "@react-router/dev/routes";
import { PROJECTS } from "./content/projects";

// Flagships each have their own module (their own presentation); every other project uses the
// compact template. The compact pages are listed one by one instead of matched by work/:slug, so
// an unknown /work/... address falls through to the catch-all: the 404 page the host serves is
// then hydrated as the same route it was rendered from.
export default [
  index("routes/home.tsx"),
  route("work", "routes/work.tsx"),
  route("work/zone", "routes/case/zone.tsx"),
  route("work/zone-eeg-sdk", "routes/case/zone-eeg-sdk.tsx"),
  route("work/zone-cognitive-assessment", "routes/case/zone-cognitive-assessment.tsx"),
  route("work/fixmate", "routes/fixmate.tsx"),
  route("work/restaurant-management-system", "routes/case/rms.tsx"),
  route("work/buildora", "routes/case/buildora.tsx"),
  route("work/beautypick", "routes/case/beautypick.tsx"),
  route("work/fmecc", "routes/case/fmecc.tsx"),
  ...PROJECTS.filter((p) => !p.flagship).map((p) =>
    route(`work/${p.slug}`, "routes/project.tsx", { id: `project/${p.slug}` }),
  ),
  route("expertise", "routes/expertise.tsx"),
  route("experience", "routes/experience.tsx"),
  route("about", "routes/about.tsx"),
  route("contact", "routes/contact.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
