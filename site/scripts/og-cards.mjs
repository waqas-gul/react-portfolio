// Link preview cards (planning A-GEN-03): one 1200 × 630 image per page, made from the page's own
// title. og.mjs draws them into public/og/ and records what each one shows in og-cards.json;
// postbuild.mjs refuses a build whose cards are missing or no longer match the titles, then writes
// the Open Graph and Twitter tags that point at them.
import { readFileSync } from "node:fs";

export const CARD = { width: 1200, height: 630 };
export const CARDS_DIR = "public/og";
export const MANIFEST = "scripts/og-cards.json";

/** "/" → "home", "/work/fixmate/" → "work-fixmate". */
export const cardName = (pathname) => pathname.split("/").filter(Boolean).join("-") || "home";

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&");

/** The pre-rendered page's <title>, as text. */
export const titleOf = (html) => decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "");

/**
 * What a page's card shows. Titles read "FixMate · Case study · Waqas Gul" or "About · Waqas Gul";
 * the home page's, "Waqas Gul · <role>", supplies the name and role for every card.
 */
export function cardFor(canonical, title, homeTitle) {
  const [name, role] = homeTitle.split(" · ");
  const parts = title.split(" · ");
  const { host, pathname } = new URL(canonical);
  const label = host + pathname.replace(/\/$/, "");
  if (parts[0] === name) return { heading: name, kicker: null, byline: role, label };
  return {
    heading: parts[0],
    kicker: parts.length > 2 ? parts[1] : null,
    byline: `${name} · ${role}`,
    label,
  };
}

/** The card's text in one line, for its alt text. */
export const cardAlt = (card) =>
  [card.heading, card.kicker, card.byline].filter(Boolean).join(" · ");

/** Width and height from a PNG's header. */
export function pngSize(buf) {
  if (buf.readUInt32BE(12) !== 0x49484452) return null; // "IHDR"
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

export function readManifest() {
  try {
    return JSON.parse(readFileSync(MANIFEST, "utf8"));
  } catch {
    return {};
  }
}
