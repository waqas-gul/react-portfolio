/**
 * A tool's icon in tech-icons.svg: its name in lower case, words joined by hyphens, without a
 * version number ("React 19" and "React" share one icon).
 */
export const techId = (name: string) =>
  name
    .replace(/ [\d.–]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
