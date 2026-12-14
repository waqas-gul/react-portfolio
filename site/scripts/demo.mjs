// Records a walkthrough video of the whole site, desktop and mobile, for review: the hero and its
// layers, the featured work, the project index and its filters, five of the case studies, then
// expertise, experience, about and contact.
// Usage: node scripts/demo.mjs [outDir] [--only desktop|mobile]
// Needs the preview server on 4173 and ffmpeg on PATH. Headless Chrome screencast: no window opens.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const args = process.argv.slice(2);
const onlyArg = args.indexOf("--only");
const only = onlyArg >= 0 ? args[onlyArg + 1] : null;
const out = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--only") ?? "review/demo";
const base = "http://127.0.0.1:4173";
const GPU = [
  "--enable-gpu",
  "--ignore-gpu-blocklist",
  "--use-angle=d3d11",
  "--enable-unsafe-swiftshader",
];
await mkdir(out, { recursive: true });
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

for (const [view, opts] of Object.entries(VIEWS)) {
  if (only && only !== view) continue;
  const wide = view === "desktop";
  const raw = join(out, `raw-${view}`);
  await rm(raw, { recursive: true, force: true });
  await mkdir(raw, { recursive: true });
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  // Chrome screencast: every painted frame as a JPEG with its timestamp, encoded afterwards.
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  const writes = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const name = `f${String(frames.length).padStart(6, "0")}.jpg`;
    frames.push({ name, t: metadata.timestamp });
    writes.push(writeFile(join(raw, name), Buffer.from(data, "base64")));
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 84,
    everyNthFrame: 1,
    maxWidth: opts.viewport.width * opts.deviceScaleFactor,
    maxHeight: opts.viewport.height * opts.deviceScaleFactor,
  });

  const vh = opts.viewport.height;
  const pause = (ms) => page.waitForTimeout(ms);
  /** Scrolls by `distance` pixels over `ms`, eased at both ends. */
  const glide = async (distance, ms) => {
    const steps = Math.max(1, Math.round(ms / 33));
    let done = 0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const next = distance * eased;
      await page.evaluate((d) => window.scrollBy({ top: d, behavior: "instant" }), next - done);
      done = next;
      await pause(33);
    }
  };
  const yOf = (sel, gap = 80, nth = 0) =>
    page.evaluate(
      ([sel, gap, nth]) => {
        const el = document.querySelectorAll(sel)[nth];
        return el ? el.getBoundingClientRect().top - gap : 0;
      },
      [sel, gap, nth],
    );
  /** Glides until `sel` sits `gap` pixels below the top of the screen. */
  const glideTo = async (sel, ms, gap = 80, nth = 0) => glide(await yOf(sel, gap, nth), ms);
  const toTop = async () => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await pause(500);
  };
  /** Client-side navigation through the header (the menu sheet on a phone). */
  const section = async (label) => {
    if (wide) {
      await page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: label, exact: true })
        .click();
    } else {
      await page.getByRole("button", { name: "Menu" }).click();
      await pause(900);
      await page
        .getByRole("dialog", { name: "Menu" })
        .getByRole("link", { name: new RegExp(`\\d\\s*${label}$`) })
        .click();
    }
    await pause(1700);
  };
  /** Opens a case study from the work index. */
  const openCase = async (slug) => {
    await section("Work");
    const row = page.locator(`.cases a[href="/work/${slug}"]`).first();
    await row.scrollIntoViewIfNeeded();
    await pause(500);
    if (wide) {
      await row.hover();
      await pause(900);
    }
    await row.click();
    await pause(2000);
  };

  // ---- Home: entrance, the mark taken apart, the layers, the featured work ------------------
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  if (!wide) await page.evaluate(() => window.scrollBy(0, 1)); // first interaction: lite WebGL
  await pause(4800); // entrance
  if (wide) {
    for (const [x, y] of [
      [1100, 300],
      [700, 700],
      [1300, 650],
      [900, 450],
    ]) {
      await page.mouse.move(x, y, { steps: 25 });
      await pause(220);
    }
  }
  await glideTo("#layers", 3200, 70); // the mark comes apart on the way down
  await pause(900);
  if (wide) {
    await glideTo("#work", 7500, 70); // the six layers, one after another
  } else {
    for (const name of [/03\s*Services/, /05\s*Delivery/]) {
      await page.getByRole("button", { name }).click();
      await pause(1300);
    }
    await page.getByRole("link", { name: /Skip to the work/ }).click();
    await pause(1500);
  }
  await pause(700);
  await glideTo(".chapter", 2400, 90, 1); // FixMate
  await pause(900);
  await glideTo(".rms-duo", 2400, wide ? 200 : 380); // RMS
  await pause(900);
  await glideTo(".bd-card", 2400, 90); // Buildora
  await pause(900);
  await glideTo(".chapter-pair", 2400, 90); // BeautyPick, FMECC
  await pause(1100);

  // ---- Work index and filters --------------------------------------------------------------
  await section("Work");
  if (wide) {
    for (const nth of [0, 3, 5]) {
      await page.locator(".cases__row").nth(nth).hover();
      await pause(700);
    }
  }
  await glideTo(".work-all", 2600, 80);
  await pause(600);
  await page
    .getByRole("group", { name: "Type" })
    .getByRole("button", { name: "Freelance" })
    .click();
  await pause(1300);
  await page
    .getByRole("group", { name: "Platform" })
    .getByRole("button", { name: "Desktop" })
    .click();
  await pause(1300);
  await page.getByRole("group", { name: "Type" }).getByRole("button", { name: "All" }).click();
  await page.getByRole("group", { name: "Platform" }).getByRole("button", { name: "All" }).click();
  await pause(900);

  // ---- Restaurant Management System: the relay ----------------------------------------------
  await toTop();
  await page.locator('.cases a[href="/work/restaurant-management-system"]').first().click();
  await pause(2200);
  await glideTo(".relay", 2200, wide ? 64 : 70);
  await pause(700);
  if (wide) {
    const travel = await page.evaluate(
      () => (document.querySelector(".relay")?.offsetHeight ?? 0) - window.innerHeight,
    );
    await glide(travel, 11000); // order, send, ready, bill
  } else {
    await glideTo(".wall", 9000, 260);
  }
  await pause(600);
  await glideTo(".wall", 1800, 240);
  await pause(1200);
  await glideTo(".topo", 2200, 300);
  await pause(1600);

  // ---- Buildora: documents and the app's windows --------------------------------------------
  await openCase("buildora");
  await glideTo(".docstack", 2200, 70);
  await glide(vh * (wide ? 2.2 : 2.6), 6500);
  await glideTo(".desk__tabs", 2200, 220);
  await pause(700);
  for (const name of [/Stock/, /Budget/, /Audit/]) {
    await page.getByRole("tab", { name }).click();
    await pause(1300);
  }

  // ---- Zone: the recording ------------------------------------------------------------------
  await openCase("zone");
  await glideTo(".zone-rec", 2000, 64);
  const zoneTravel = await page.evaluate(
    () => (document.querySelector(".zone-rec")?.offsetHeight ?? 0) - window.innerHeight,
  );
  await glide(zoneTravel, 8000);
  await pause(600);

  // ---- FMECC: the tower built by scroll -----------------------------------------------------
  await openCase("fmecc");
  await glideTo(".scrubvid", 2000, 0);
  await pause(900); // the recording loads as its section arrives
  const towerTravel = await page.evaluate(
    () => (document.querySelector(".scrubvid")?.offsetHeight ?? 0) - window.innerHeight,
  );
  await glide(towerTravel, 8500);
  await pause(900);

  // ---- BeautyPick: two languages, one layout ------------------------------------------------
  await openCase("beautypick");
  await glideTo(".compare", 1800, wide ? 110 : 160);
  await pause(500);
  const handle = page.getByRole("slider");
  await handle.focus();
  for (const key of [...Array(14).fill("ArrowLeft"), ...Array(28).fill("ArrowRight")]) {
    await page.keyboard.press(key);
    await pause(55);
  }
  await pause(500);
  await glideTo(".bp-phones", 2200, 240);
  await pause(1300);

  // ---- Expertise, experience, about, contact ------------------------------------------------
  await section("Expertise");
  await glide(vh * 2.4, 6500);
  await pause(500);
  await section("Experience");
  await glide(vh * 2.2, 6000);
  await pause(500);
  await section("About");
  await glide(vh * 1.6, 4500);
  await pause(500);
  await section("Contact");
  await pause(700);
  // Netlify Forms receives the form on the real host; here the post is answered on this machine,
  // so the recording ends on the thank-you note and nothing is sent anywhere.
  await page.route(
    (url) => url.pathname === "/",
    (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 200, body: "" })
        : route.fallback(),
  );
  await page.getByRole("radio", { name: "A full-time role" }).check();
  await page.getByLabel("Your name").pressSequentially("Sample Visitor", { delay: 45 });
  await page.getByLabel("Email", { exact: true }).pressSequentially("visitor@example.com", {
    delay: 35,
  });
  await page
    .getByLabel("Message")
    .pressSequentially("A sample message, to show the form.", { delay: 30 });
  await pause(500);
  await page.getByRole("button", { name: /Send message/ }).click();
  await pause(2200);

  await cdp.send("Page.stopScreencast");
  await Promise.all(writes);
  await ctx.close();

  // Concat list with the real time each frame stayed on screen.
  const lines = [];
  frames.forEach((f, i) => {
    const next = frames[i + 1]?.t ?? f.t + 0.5;
    lines.push(`file '${f.name}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  lines.push(`file '${frames.at(-1).name}'`);
  await writeFile(join(raw, "list.txt"), lines.join("\n"));
  const mp4 = join(out, `${view}-walkthrough.mp4`);
  const even = "scale=trunc(iw/2)*2:trunc(ih/2)*2";
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    join(raw, "list.txt"),
    "-vf",
    `${even},fps=30`,
    "-c:v",
    "libx264",
    "-crf",
    "22",
    "-preset",
    "medium",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    mp4,
  ]);
  await rm(raw, { recursive: true, force: true });
  const seconds = frames.length ? frames.at(-1).t - frames[0].t : 0;
  console.log(`saved ${mp4} (${frames.length} frames, ${Math.round(seconds)} s)`);
}
await browser.close();
