// After `react-router build`: publish the pre-rendered /404 page as 404.html, which Netlify (and the
// local preview server) serve with a real 404 status for any unknown address. Then write the files
// search engines read, and report sizes.
import { copyFile, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { CARD, cardAlt, cardFor, cardName, pngSize, readManifest, titleOf } from "./og-cards.mjs";

const client = "build/client";
await copyFile(join(client, "404/index.html"), join(client, "404.html"));
await rm(join(client, "404"), { recursive: true, force: true });

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

// Search engines. The sitemap lists every page's canonical address, as the pages state it. Only
// Netlify's production build sets VITE_INDEXABLE (netlify.toml); every other build (local, deploy
// preview, branch deploy) also answers noindex for every page and file, the CV included.
const urls = [];
for (const f of (await walk(client)).filter((f) => f.endsWith("index.html"))) {
  const m = /<link rel="canonical" href="([^"]+)"/.exec(readFileSync(f, "utf8"));
  if (m) urls.push(m[1]);
}
if (!urls.length)
  throw new Error("No canonical links in the pages: nothing to put in the sitemap.");
urls.sort();
writeFileSync(
  join(client, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join("") +
    "</urlset>\n",
);
const indexable = process.env.VITE_INDEXABLE === "1";
writeFileSync(
  join(client, "robots.txt"),
  indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", urls[0])}\n`
    : "# Not the production site: every page and file here is marked noindex.\nUser-agent: *\nAllow: /\n",
);
if (!indexable) writeFileSync(join(client, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
console.log(
  `${urls.length} pages in sitemap.xml; ${indexable ? "indexable (production)" : "noindex (not production)"}.`,
);

// Link previews. LinkedIn, WhatsApp, Slack and X read these tags from the served HTML and run no
// script, so they are written into each pre-rendered page here, beside its canonical link, rather
// than rendered by React (which leaves extra <meta> in <head> alone when it hydrates). Each card is
// drawn by `npm run og`; the build stops if one is missing or shows an old title. The `v` query
// changes with the image, so a preview cached by a network is fetched again.
const attr = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const drawn = readManifest();
const homeTitle = titleOf(readFileSync(join(client, "index.html"), "utf8"));
const stale = [];
let tagged = 0;
for (const f of (await walk(client)).filter((f) => f.endsWith("index.html"))) {
  let html = readFileSync(f, "utf8");
  const link = /<link rel="canonical" href="([^"]+)"\/?>/.exec(html);
  if (!link) continue;
  const url = link[1];
  const name = cardName(new URL(url).pathname);
  const title = titleOf(html);
  const card = cardFor(url, title, homeTitle);
  const file = join(client, "og", `${name}.png`);
  const png = existsSync(file) ? readFileSync(file) : null;
  const size = png && pngSize(png);
  if (
    !size ||
    size.width !== CARD.width ||
    size.height !== CARD.height ||
    JSON.stringify(drawn[name]) !== JSON.stringify(card)
  ) {
    stale.push(new URL(url).pathname);
    continue;
  }
  const version = createHash("sha256").update(png).digest("hex").slice(0, 10);
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const tags = [
    ["property", "og:type", "website"],
    ["property", "og:site_name", attr(homeTitle.split(" · ")[0])],
    ["property", "og:url", url],
    ["property", "og:title", attr(title)],
    ["property", "og:description", description],
    ["property", "og:image", `${new URL(`/og/${name}.png`, url)}?v=${version}`],
    ["property", "og:image:width", String(CARD.width)],
    ["property", "og:image:height", String(CARD.height)],
    ["property", "og:image:alt", attr(cardAlt(card))],
    ["name", "twitter:card", "summary_large_image"],
  ];
  html = html.replace(
    link[0],
    link[0] + tags.map(([k, key, value]) => `<meta ${k}="${key}" content="${value}"/>`).join(""),
  );
  writeFileSync(f, html);
  tagged++;
}
if (stale.length)
  throw new Error(
    `Link preview cards are missing or out of date for ${stale.join(", ")}: run npm run og.`,
  );
console.log(`${tagged} pages carry link preview tags and their card.`);

// Size report (compressed), so budgets are visible on every build.
const files = (await walk(client)).filter((f) => /\.(js|css|html)$/.test(f));
let jsBr = 0;
const rows = [];
for (const f of files) {
  const buf = readFileSync(f);
  const br = brotliCompressSync(buf).length;
  const gz = gzipSync(buf).length;
  if (f.endsWith(".js")) jsBr += br;
  rows.push([f.replace(/\\/g, "/").replace(client + "/", ""), (await stat(f)).size, gz, br]);
}
rows.sort((a, b) => b[3] - a[3]);
console.log("\nfile                                              raw kB   gzip kB  brotli kB");
for (const [f, raw, gz, br] of rows.slice(0, 18)) {
  console.log(
    f.padEnd(48),
    (raw / 1024).toFixed(1).padStart(8),
    (gz / 1024).toFixed(1).padStart(9),
    (br / 1024).toFixed(1).padStart(10),
  );
}
console.log(`\nall JavaScript, brotli: ${(jsBr / 1024).toFixed(1)} kB\n`);
