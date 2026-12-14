// After `react-router build`: publish the pre-rendered /404 page as 404.html, which Netlify (and the
// local preview server) serve with a real 404 status for any unknown address. Then write the files
// search engines read, and report sizes.
import { copyFile, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";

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
