// Where the site is published, and whether search engines may index this build.

/** The production address. Canonical links, and the sitemap built from them, use it. */
export const SITE_URL = "https://wgdeveloper.netlify.app";

/**
 * Only Netlify's production build sets VITE_INDEXABLE (netlify.toml at the repository root). Local
 * builds, deploy previews and branch deploys keep every page noindex.
 */
export const INDEXABLE = import.meta.env.VITE_INDEXABLE === "1";

/** The host serves page/index.html at page/ and redirects page to it, so addresses end in a slash. */
export const canonicalUrl = (pathname: string) => `${SITE_URL}${pathname.replace(/\/+$/, "")}/`;
