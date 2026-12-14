// Lighthouse lab runs on the pre-rendered build, mobile and desktop presets.
// Usage: node scripts/lh.mjs [outDir]   (starts its own server on port 4175)
import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const out = process.argv[2] ?? "review/lighthouse";
const PORT = 4175;
const base = `http://127.0.0.1:${PORT}`;
// The home page (3D), the index, and the two heaviest case studies.
const PAGES = ["/", "/work", "/work/fixmate", "/work/restaurant-management-system"];
const PRESETS = ["mobile", "desktop"];
const cli = createRequire(import.meta.url).resolve("lighthouse/cli/index.js");

await mkdir(out, { recursive: true });
const server = spawn(process.execPath, ["scripts/serve.mjs", "--port", String(PORT)], {
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 800));

const run = (args) =>
  new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [cli, ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err.slice(-2000)))));
  });

const rows = [];
try {
  for (const preset of PRESETS) {
    for (const page of PAGES) {
      const name = `${preset}${page === "/" ? "-home" : page.replaceAll("/", "-")}`;
      const json = `${out}/${name}.json`;
      await run([
        base + page,
        "--quiet",
        "--output=json",
        "--output=html",
        `--output-path=${out}/${name}`,
        "--only-categories=performance,accessibility,best-practices,seo",
        "--chrome-flags=--headless=new --no-first-run",
        ...(preset === "desktop" ? ["--preset=desktop"] : []),
      ]);
      const r = JSON.parse(
        await readFile(`${out}/${name}.report.json`, "utf8").catch(() => readFile(json, "utf8")),
      );
      const a = r.audits;
      const js = (a["resource-summary"]?.details?.items ?? []).find(
        (i) => i.resourceType === "script",
      );
      const total = (a["resource-summary"]?.details?.items ?? []).find(
        (i) => i.resourceType === "total",
      );
      rows.push({
        run: name,
        perf: Math.round(r.categories.performance.score * 100),
        a11y: Math.round(r.categories.accessibility.score * 100),
        bp: Math.round(r.categories["best-practices"].score * 100),
        seo: Math.round(r.categories.seo.score * 100),
        FCP: a["first-contentful-paint"].displayValue,
        LCP: a["largest-contentful-paint"].displayValue,
        TBT: a["total-blocking-time"].displayValue,
        CLS: a["cumulative-layout-shift"].displayValue,
        SI: a["speed-index"].displayValue,
        "JS kB": js ? Math.round(js.transferSize / 1024) : "?",
        "total kB": total ? Math.round(total.transferSize / 1024) : "?",
      });
    }
  }
} finally {
  server.kill();
}
console.table(rows);
