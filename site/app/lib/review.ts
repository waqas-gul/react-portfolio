// Review notes ("needs your input" flags, pending-capture labels, the contact form's dry run) are off
// in every build, local ones included, so each build is the site as published. A local content
// review can still turn them on with VITE_REVIEW_NOTES=1. Indexing is separate: see app/lib/site.ts.
export const REVIEW_BUILD = import.meta.env.VITE_REVIEW_NOTES === "1";
