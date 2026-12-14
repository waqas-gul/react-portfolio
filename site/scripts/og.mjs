// Draws the link preview cards: `npm run og` builds the pages, then renders one 1200 × 630 card per
// page from its title (og-cards.mjs) with the site's own fonts and colours, in headless Chrome.
// The cards are committed in public/og/, like the CV copy, so the host's build needs no browser.
import { chromium } from "@playwright/test";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { CARD, CARDS_DIR, MANIFEST, cardFor, cardName, titleOf } from "./og-cards.mjs";

const client = "build/client";

function pages(dir) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...pages(p));
    else if (e === "index.html") out.push(p);
  }
  return out;
}

const homeTitle = titleOf(readFileSync(join(client, "index.html"), "utf8"));
const cards = [];
for (const f of pages(client)) {
  const html = readFileSync(f, "utf8");
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (!canonical) continue; // the 404 page
  cards.push({
    name: cardName(new URL(canonical).pathname),
    ...cardFor(canonical, titleOf(html), homeTitle),
  });
}
if (!cards.length) throw new Error("No pages with a canonical address in build/client.");
cards.sort((a, b) => a.name.localeCompare(b.name));

// The flat Six Strokes mark, as in app/components/Monogram.tsx.
const MARK = `<svg viewBox="0 0 224 120" width="132" height="71" aria-hidden="true">
  <polygon points="83,96 99,96 120,24 104,24" fill="#AEB3BD"/>
  <polygon points="62,24 78,24 99,96 83,96" fill="#E9EAED"/>
  <polygon points="41,96 57,96 78,24 62,24" fill="#AEB3BD"/>
  <polygon points="20,24 36,24 57,96 41,96" fill="#E9EAED"/>
  <path d="M187.8 40.2 A28 28 0 1 0 196 60" fill="none" stroke="#E9EAED" stroke-width="16"/>
  <rect x="168" y="52" width="36" height="16" fill="#F5E133"/>
</svg>`;

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
@font-face { font-family: "Archivo"; src: url(/archivo.woff2) format("woff2");
  font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: "Mono"; src: url(/mono.woff2) format("woff2"); font-weight: 100 800; }
html, body { margin: 0; }
body { width: ${CARD.width}px; height: ${CARD.height}px; overflow: hidden; background: #0a0b0d;
  color: #e9eaed; font-family: "Archivo", sans-serif; -webkit-font-smoothing: antialiased; }
.card { box-sizing: border-box; height: 100%; padding: 60px 72px 54px; display: flex;
  flex-direction: column; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 40px; }
.label { font-family: "Mono"; font-weight: 500; font-size: 22px; color: #7f8591; }
.main { margin-top: auto; }
.kicker { display: flex; align-items: center; gap: 16px; margin-bottom: 22px; font-size: 24px;
  font-weight: 600; font-stretch: 110%; letter-spacing: 0.07em; text-transform: uppercase;
  color: #a9aeb8; }
.kicker::before { content: ""; width: 44px; height: 10px; background: #f5e133; }
.kicker:empty { display: none; }
h1 { margin: 0; max-width: 1056px; font-weight: 650; font-stretch: 114%; line-height: 0.95;
  letter-spacing: -0.03em; text-wrap: balance; }
.byline { margin-top: 38px; padding-top: 24px; border-top: 1px solid #272b33; font-size: 27px;
  font-weight: 500; font-stretch: 108%; color: #a9aeb8; }
</style></head>
<body><div class="card">
  <div class="top">${MARK}<span class="label"></span></div>
  <div class="main"><div class="kicker"></div><h1></h1></div>
  <div class="byline"></div>
</div></body></html>`;

const FONTS = {
  "/archivo.woff2":
    "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  "/mono.woff2":
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: CARD.width, height: CARD.height },
  deviceScaleFactor: 1,
});
await page.route("http://og.local/**", (route) => {
  const path = new URL(route.request().url()).pathname;
  if (FONTS[path]) return route.fulfill({ path: FONTS[path], contentType: "font/woff2" });
  return route.fulfill({ body: PAGE, contentType: "text/html; charset=utf-8" });
});
await page.goto("http://og.local/card");

rmSync(CARDS_DIR, { recursive: true, force: true });
mkdirSync(CARDS_DIR, { recursive: true });
const manifest = {};
for (const { name, ...card } of cards) {
  const size = await page.evaluate(async (c) => {
    document.querySelector(".label").textContent = c.label;
    document.querySelector(".kicker").textContent = c.kicker ?? "";
    document.querySelector(".byline").textContent = c.byline;
    const h = document.querySelector("h1");
    h.textContent = c.heading;
    await document.fonts.load(`650 120px "Archivo"`, c.heading);
    await document.fonts.load(`500 22px "Mono"`, c.label);
    await document.fonts.ready;
    // As large as fits: two lines at most, no word wider than the card.
    let px = 136;
    const fits = () =>
      h.scrollWidth <= h.clientWidth && h.getBoundingClientRect().height <= px * 0.95 * 2 + 2;
    for (h.style.fontSize = `${px}px`; !fits() && px > 56; h.style.fontSize = `${px}px`) px -= 4;
    return px;
  }, card);
  const png = await sharp(await page.screenshot({ type: "png" }))
    .png({ compressionLevel: 9, palette: true, effort: 10 })
    .toBuffer();
  writeFileSync(join(CARDS_DIR, `${name}.png`), png);
  manifest[name] = card;
  console.log(
    `${name.padEnd(34)} ${String(size).padStart(3)} px  ${(png.length / 1024).toFixed(1)} kB`,
  );
}
await browser.close();
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n${cards.length} cards in ${CARDS_DIR}/; their text in ${MANIFEST}.`);
