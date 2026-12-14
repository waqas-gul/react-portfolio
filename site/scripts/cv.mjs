// The CV offered for download: public/waqas-gul-cv.pdf, always without the phone number. Waqas's
// own CV folder is only read; the build happens in a temporary folder.
//
//   npm run cv                        rebuild from his original source, D:\waqas\cv\eng_waqas.tex
//   npm run cv -- path\to\cv.tex      rebuild from another LaTeX source
//   npm run cv -- path\to\cv.pdf      use a ready PDF that already leaves the phone number out
//
// From LaTeX, only the header item with the phone icon (\faPhone) and its separator are removed, and
// the portfolio link names the live site instead of the unregistered domain in his source;
// everything else is compiled unchanged with pdflatex (MiKTeX). Either way, the result is refused
// if its text still shows a phone number or the old domain. Then rebuild the site (npm run build).
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(site, "public", "waqas-gul-cv.pdf");
const src = resolve(process.argv[2] ?? "D:/waqas/cv/eng_waqas.tex");
const texBin = process.env.TEX_BIN ?? "C:/Users/hp/AppData/Local/Programs/MiKTeX/miktex/bin/x64";
const tool = (name) =>
  existsSync(join(texBin, `${name}.exe`)) ? join(texBin, `${name}.exe`) : name;
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

if (!existsSync(src)) fail(`No CV at ${src}.\nUsage: npm run cv -- path/to/cv.tex (or cv.pdf)`);

/** A Pakistani mobile number in any usual spelling: +92 3xx xxxxxxx, 0092…, 03xx-xxxxxxx. */
const MOBILE = /(?:\+|00)?92[\s-]?3\d{2}[\s-]?\d{7}\b|\b03\d{2}[\s-]?\d{7}\b/;
/** The portfolio address: his source links a domain that was never registered. */
const PORTFOLIO = { from: "waqasgul-portfolio.com", to: "wgdeveloper.netlify.app" };
let phoneDigits = "";
let pdf = src;

if (extname(src).toLowerCase() === ".tex") {
  const lines = readFileSync(src, "utf8").split(/\r?\n/);
  const i = lines.findIndex((l) => l.includes("\\faPhone"));
  if (i < 0)
    fail("No header item with \\faPhone in the source: pass a PDF without the number instead.");
  phoneDigits = (lines[i].match(/\+?\d[\d\s-]{7,}\d/)?.[0] ?? "").replace(/\D/g, "").slice(-10);
  // The separator after the item (\kern, \AND, \kern), or before it when the phone comes last.
  const sep = (l) => /^\s*(\\kern\s*[\d.]+\s*cm|\\AND)%?\s*$/.test(l ?? "");
  let a = i,
    b = i;
  while (b - i < 3 && sep(lines[b + 1])) b++;
  if (b === i) while (i - a < 3 && sep(lines[a - 1])) a--;
  lines.splice(a, b - a + 1);
  for (let n = 0; n < lines.length; n++)
    lines[n] = lines[n].replaceAll(PORTFOLIO.from, PORTFOLIO.to);

  const work = join(tmpdir(), "waqas-cv-build");
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  writeFileSync(join(work, "cv.tex"), lines.join("\n"));
  // Page references (lastpage) settle after a second run, sometimes a third.
  for (let run = 1; run <= 4; run++) {
    try {
      execFileSync(
        tool("pdflatex"),
        ["-interaction=nonstopmode", "-halt-on-error", "-jobname=waqas-gul-cv", "cv.tex"],
        { cwd: work, stdio: "ignore" },
      );
    } catch {
      fail(`pdflatex failed: see ${join(work, "waqas-gul-cv.log")}`);
    }
    const log = readFileSync(join(work, "waqas-gul-cv.log"), "latin1");
    if (run >= 2 && !/Rerun to get|Label\(s\) may have changed/.test(log)) break;
  }
  pdf = join(work, "waqas-gul-cv.pdf");
}

const text = execFileSync(tool("pdftotext"), ["-layout", pdf, "-"], { encoding: "utf8" });
if (MOBILE.test(text) || (phoneDigits && text.replace(/\D/g, "").includes(phoneDigits)))
  fail("Refused: the PDF still shows a phone number. Nothing was replaced.");
if (text.includes(PORTFOLIO.from))
  fail(
    `Refused: the PDF still links ${PORTFOLIO.from}, which is not registered. Nothing was replaced.`,
  );
const pages = /Pages:\s+(\d+)/.exec(
  execFileSync(tool("pdfinfo"), [pdf], { encoding: "utf8" }),
)?.[1];

copyFileSync(pdf, out);
console.log(
  `public/waqas-gul-cv.pdf: ${pages} pages, ${Math.round(statSync(out).size / 1024)} kB, no phone number.`,
);
console.log("Rebuild the site (npm run build) to publish it.");
