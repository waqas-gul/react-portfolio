// Review notes ("needs your input" flags) show only in local review builds. Every Netlify build sets
// VITE_REVIEW_NOTES=0 (netlify.toml at the repository root), as does the phone preview
// (npm run preview:lan). Indexing is separate: see app/lib/site.ts.
export const REVIEW_BUILD = import.meta.env.VITE_REVIEW_NOTES !== "0";
