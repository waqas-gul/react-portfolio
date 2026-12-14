// Review screenshots of every page, desktop and mobile, at the moments worth looking at.
// Usage: node scripts/shots.mjs [outDir] [--only name,name] [--query "tier=2"]
// Requires the preview server (npm run preview) on port 4173. Uses the installed Chrome, headless:
// no window opens. The review panel is never shown.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const args = process.argv.slice(2);
const out =
  args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")) ?? "review/shots";
const onlyArg = args.indexOf("--only");
const only = onlyArg >= 0 ? args[onlyArg + 1].split(",") : null;
const qArg = args.indexOf("--query");
const query = qArg >= 0 ? args[qArg + 1] : "";
const base = "http://127.0.0.1:4173";
await mkdir(out, { recursive: true });

const GPU = [
  "--enable-gpu",
  "--ignore-gpu-blocklist",
  "--use-angle=d3d11",
  "--enable-unsafe-swiftshader",
];

const browser = await chromium.launch({ channel: "chrome", headless: true, args: GPU });

const VIEWS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
};

const shots = [];
for (const [view, ctxOpts] of Object.entries(VIEWS)) {
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  const logs = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") logs.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
  const url = (p) => `${base}${p}${query ? (p.includes("?") ? "&" : "?") + query : ""}`;
  const vh = ctxOpts.viewport.height;

  const shoot = async (name) => {
    if (only && !only.includes(name)) return;
    const file = `${out}/${view}-${name}.png`;
    await page.screenshot({ path: file });
    shots.push(file);
  };
  const open = async (path, settle = 1500) => {
    await page.goto(url(path), { waitUntil: "networkidle" });
    await page.waitForTimeout(settle);
  };
  const scrollTo = async (y, settle = 1300) => {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForTimeout(settle);
  };
  /** Page offset of an element's top, minus `gap` pixels of air above it. */
  const topOf = (sel, gap = 80, nth = 0) =>
    page.evaluate(
      ([sel, gap, nth]) => {
        const el = document.querySelectorAll(sel)[nth];
        return el ? el.getBoundingClientRect().top + window.scrollY - gap : 0;
      },
      [sel, gap, nth],
    );
  /** Scroll position at fraction `f` of a tall, pinned section's travel. */
  const within = (sel, f) =>
    page.evaluate(
      ([sel, f]) => {
        const el = document.querySelector(sel);
        if (!el) return 0;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return top + Math.max(0, el.offsetHeight - window.innerHeight) * f;
      },
      [sel, f],
    );

  // ---- Home ---------------------------------------------------------------------------------
  await page.goto(url("/"), { waitUntil: "networkidle" });
  if (view === "mobile") await page.mouse.wheel(0, 1).catch(() => {}); // first interaction loads lite WebGL if eligible
  await page.waitForTimeout(450);
  await shoot("01-entrance-early");
  await page.waitForTimeout(3600);
  await shoot("02-hero");
  const tier = await page.evaluate(
    () => document.querySelector(".stage-wrap")?.getAttribute("data-tier") ?? "?",
  );
  const heroH = await page.evaluate(
    () => document.querySelector(".hero")?.getBoundingClientRect().height ?? 900,
  );
  await scrollTo(heroH * 0.45);
  await shoot("03-travel");
  await scrollTo(await topOf("#layers", 70));
  await shoot("04-layers");
  if (view === "desktop") {
    await scrollTo(await topOf(".layer", vh * 0.3, 2));
    await shoot("05-layer-services");
  } else {
    await page.getByRole("button", { name: /03\s*Services/ }).click();
    await page.waitForTimeout(900);
    await shoot("05-layer-services");
  }
  await scrollTo(await topOf("#work", 70));
  await shoot("06-work-zone");
  await scrollTo(await topOf(".chapter", 90, 1));
  await shoot("07-work-fixmate");
  await scrollTo(await topOf(".rms-duo", view === "desktop" ? 200 : 380));
  await shoot("08-work-rms");
  await scrollTo(await topOf(".bd-card", 90));
  await shoot("09-work-buildora");
  await scrollTo(await topOf(".chapter-pair", 90));
  await shoot("10-work-clients");
  await scrollTo(await topOf(".site-footer", vh * 0.55));
  await shoot("11-home-close");

  // ---- Work index ---------------------------------------------------------------------------
  await open("/work");
  await shoot("12-work-index");
  await scrollTo(await topOf(".work-all", 80));
  await shoot("13-all-projects");
  await page
    .getByRole("group", { name: "Type" })
    .getByRole("button", { name: "Freelance" })
    .click();
  await page.waitForTimeout(900);
  await shoot("14-all-projects-filtered");

  // ---- Zone, SDK, Cognitive Assessment ------------------------------------------------------
  await open("/work/zone");
  await shoot("15-zone-hero");
  await scrollTo(await within(".zone-rec", 0.62));
  await shoot("16-zone-recording");
  await scrollTo(await topOf(".own", 200));
  await shoot("17-zone-ownership");
  await open("/work/zone-eeg-sdk");
  await shoot("18-sdk-hero");
  await scrollTo(await topOf(".sdk-hero__console", 90));
  await shoot("19-sdk-console");
  await scrollTo(await topOf(".runs", 260));
  await shoot("20-sdk-delivery");
  await open("/work/zone-cognitive-assessment");
  await shoot("21-coga-hero");
  await scrollTo(await topOf(".session", 220));
  await shoot("22-coga-session");
  await scrollTo(await topOf(".specimens", 230));
  await shoot("23-coga-tasks");

  // ---- FixMate ------------------------------------------------------------------------------
  await open("/work/fixmate");
  await shoot("24-fixmate-hero");
  await scrollTo(await topOf(".flow__step", vh * 0.25, 1));
  await shoot("25-fixmate-flow");
  await scrollTo(await topOf(".case__rec", 40));
  await page.waitForTimeout(2500); // let the recording play a little where it autoplays
  await shoot("26-fixmate-recording");
  const galY = await page.evaluate(() => {
    const g = document.querySelector(".gallery");
    if (!g) return 0;
    const host = g.parentElement?.classList.contains("pin-spacer") ? g.parentElement : g;
    const top = host.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, host.offsetHeight - window.innerHeight);
    return g.dataset.pinned ? top + travel * 0.45 : top - 60;
  });
  await scrollTo(galY);
  await shoot("27-fixmate-screens");
  await scrollTo(await topOf(".case__arch", 120));
  await shoot("28-fixmate-architecture");

  // ---- Restaurant Management System ---------------------------------------------------------
  await open("/work/restaurant-management-system");
  await shoot("29-rms-hero");
  if (view === "desktop") {
    await scrollTo(await within(".relay", 0.1));
    await shoot("30-rms-relay-order");
    await scrollTo(await within(".relay", 0.5));
    await shoot("31-rms-relay-kitchen");
    await scrollTo(await within(".relay", 0.95));
    await shoot("32-rms-relay-bill");
  } else {
    await scrollTo(await topOf(".relay__step", 90, 0));
    await shoot("30-rms-relay-order");
    await scrollTo(await topOf(".relay__step", 90, 2));
    await shoot("31-rms-relay-kitchen");
    await scrollTo(await topOf(".relay__step", 90, 4));
    await shoot("32-rms-relay-bill");
  }
  await scrollTo(await topOf(".wall", 250));
  await shoot("33-rms-counter");
  await scrollTo(await topOf(".topo", 300));
  await shoot("34-rms-system");

  // ---- Buildora -----------------------------------------------------------------------------
  await open("/work/buildora");
  await shoot("35-buildora-hero");
  await scrollTo(await topOf(".docstack__step", vh * 0.22, 1));
  await shoot("36-buildora-documents");
  await scrollTo(await topOf(".desk__tabs", 230));
  await shoot("37-buildora-app");
  await page.getByRole("tab", { name: /Stock/ }).click();
  await page.waitForTimeout(1100);
  await shoot("38-buildora-app-stock");

  // ---- BeautyPick, FMECC --------------------------------------------------------------------
  await open("/work/beautypick");
  await shoot("39-beautypick-hero");
  await scrollTo(await topOf(".compare", view === "desktop" ? 110 : 160));
  await shoot("40-beautypick-compare");
  await scrollTo(await topOf(".bp-phones", 260));
  await shoot("41-beautypick-mirror");
  await open("/work/fmecc");
  await shoot("42-fmecc-hero");
  await scrollTo(await within(".scrubvid", 0.35), 2200);
  await shoot("43-fmecc-tower-rising");
  await scrollTo(await within(".scrubvid", 0.9), 2200);
  await shoot("44-fmecc-tower-built");
  await scrollTo(await topOf(".fm-strip", 260));
  await shoot("45-fmecc-pages");

  // ---- The rest -----------------------------------------------------------------------------
  await open("/work/stockflow");
  await shoot("46-compact-project");
  await open("/expertise");
  await shoot("47-expertise");
  await scrollTo(await topOf(".xp__layer", vh * 0.3, 2));
  await shoot("48-expertise-layer");
  await open("/experience");
  await shoot("49-experience");
  await scrollTo(await topOf(".role", 140, 1));
  await shoot("50-experience-roles");
  await scrollTo(await topOf(".edu", 160));
  await shoot("51-education");
  await open("/about");
  await shoot("52-about");
  await scrollTo(await topOf(".principles", 120));
  await shoot("53-about-principles");
  await open("/contact");
  await shoot("54-contact");
  await open("/no-such-page");
  await shoot("55-not-found");
  if (view === "mobile") {
    await open("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.waitForTimeout(1200);
    await shoot("56-menu");
  }

  console.log(`${view}: 3D tier ${tier}`);
  const noise = logs.filter((l) => !/THREE\.Clock|status of 404/.test(l));
  if (noise.length) console.log(`${view} console:\n  ` + noise.join("\n  "));
  await ctx.close();
}
await browser.close();
console.log(`saved ${shots.length} screenshots to ${out}`);
