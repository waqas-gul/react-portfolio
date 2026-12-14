import type { Config } from "@react-router/dev/config";
import { PROJECTS } from "./app/content/projects";

// Static-first: no server at runtime. Every listed path is rendered to HTML at build time.
// "/404" renders the catch-all route; scripts/postbuild.mjs copies it to 404.html so the host
// serves the designed page with a real 404 status for unknown addresses.
export default {
  ssr: false,
  prerender: [
    "/",
    "/work",
    ...PROJECTS.map((p) => `/work/${p.slug}`),
    "/expertise",
    "/experience",
    "/about",
    "/contact",
    "/404",
  ],
} satisfies Config;
