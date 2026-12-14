import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Console noise that is not ours: R3F 9.8 still constructs THREE.Clock internally.
const IGNORED = [/THREE\.Clock/];

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (
      (m.type() === "error" || m.type() === "warning") &&
      !IGNORED.some((r) => r.test(m.text()))
    ) {
      problems.push(`${m.type()}: ${m.text()}`);
    }
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

/** Scrolls the whole page so lazy images and scroll-driven sections come in. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(70);
  }
  await page.waitForLoadState("networkidle");
}

const CASES = [
  "/work/zone",
  "/work/zone-eeg-sdk",
  "/work/zone-cognitive-assessment",
  "/work/fixmate",
  "/work/restaurant-management-system",
  "/work/buildora",
  "/work/beautypick",
  "/work/fmecc",
];
// Every kind of page: home, the index, the eight case studies, one compact project page, the rest.
const PAGES = [
  "/",
  "/work",
  ...CASES,
  "/work/stockflow",
  "/expertise",
  "/experience",
  "/about",
  "/contact",
];
const TOTAL_PROJECTS = 18;

const EXPECTED_TIER: Record<string, string[]> = {
  desktop: ["2"],
  mobile: ["1", "2"], // lite WebGL only on capable phones; depends on the machine running the test
  "reduced-motion": ["0"],
  "no-webgl": ["1"],
};

test.describe("home", () => {
  test("renders the headline, picks the right tier, logs nothing unexpected", async ({
    page,
  }, info) => {
    const problems = watchConsole(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("I build the whole product.");
    const wrap = page.locator(".stage-wrap");
    await expect
      .poll(async () =>
        EXPECTED_TIER[info.project.name]!.includes((await wrap.getAttribute("data-tier")) ?? ""),
      )
      .toBe(true);
    await page.waitForTimeout(3000); // entrance, WebGL start-up
    expect(problems).toEqual([]);
  });

  test("the headline and both calls to action do not wait for the sculpture", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // The mark takes seconds to assemble; the essentials must be settled long before that.
    await page.waitForTimeout(1400);
    const actions = page.locator(".hero__actions");
    expect(await actions.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(actions.getByRole("link", { name: /Explore my work/ })).toBeInViewport();
    await expect(actions.getByRole("link", { name: /Download CV/ })).toBeInViewport();
  });

  test("pause motion drops to the still drawing and is remembered", async ({ page }, info) => {
    test.skip(info.project.name === "reduced-motion", "motion is already off");
    await page.goto("/");
    const button = page.getByRole("button", { name: "Pause motion" });
    await button.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.locator(".stage-wrap")).toHaveAttribute("data-tier", "0");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.getByRole("button", { name: "Play motion" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("expertise chips show their layer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /03\s*Services/ }).click();
    await expect(page.getByRole("heading", { level: 3, name: "Services" })).toBeInViewport();
  });

  test("the 3D stage never takes a tap from the page under it", async ({ page }, info) => {
    test.skip(
      info.project.name === "reduced-motion" || info.project.name === "no-webgl",
      "no WebGL canvas in these setups",
    );
    await page.goto("/?tier=2");
    await expect(page.locator(".stage canvas")).toBeAttached();
    await expect(page.locator(".webgl-stage")).toHaveAttribute("data-live", "true");
    await page.locator("#layers").scrollIntoViewIfNeeded();
    // Hit-test the controls that sit under the full-screen canvas.
    for (const target of [
      page.getByRole("button", { name: /04\s*Data/ }),
      page.getByRole("link", { name: /Skip to the work/ }),
    ]) {
      await target.scrollIntoViewIfNeeded();
      const hit = await target.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!top && (top === el || el.contains(top));
      });
      expect(hit).toBe(true);
    }
    await page.getByRole("button", { name: /04\s*Data/ }).click();
    await expect(page.getByRole("heading", { level: 3, name: "Data" })).toBeInViewport();
  });

  test("on a phone, a layer opens in place and the work is one tap away", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "mobile", "narrow layout only");
    await page.goto("/");
    await page.locator("#layers").scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.getByRole("button", { name: /05\s*Delivery/ }).click();
    await expect(page.getByRole("heading", { level: 3, name: "Delivery" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Interface" })).toBeHidden();
    // One panel at a time: the section does not grow into six screens of scrolling.
    const layers = await page
      .locator("#layers")
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(layers).toBeLessThan(2.6 * 915);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(
      before + 600,
    );
    await page.getByRole("link", { name: /Skip to the work/ }).click();
    await expect(page.locator("#work")).toBeInViewport();
  });
});

test.describe("navigation", () => {
  test("the header reaches every section and focus lands on the new heading", async ({
    page,
  }, info) => {
    await page.goto("/");
    // The client entry is a dynamic import, so "load" can come before hydration: a tap on Menu
    // that early does nothing. Wait until the page is live.
    await page.waitForLoadState("networkidle");
    const stops: [string, RegExp][] = [
      ["Work", /\/work$/],
      ["Expertise", /\/expertise$/],
      ["Experience", /\/experience$/],
      ["About", /\/about$/],
      ["Contact", /\/contact$/],
    ];
    for (const [label, url] of stops) {
      if (info.project.name === "mobile") {
        await page.getByRole("button", { name: "Menu" }).click();
        await page
          .getByRole("dialog", { name: "Menu" })
          .getByRole("link", { name: new RegExp(`\\d\\s*${label}$`) }) // "01 Work"
          .click();
      } else {
        await page
          .getByRole("navigation", { name: "Main" })
          .getByRole("link", { name: label, exact: true })
          .click();
      }
      await expect(page).toHaveURL(url);
      await expect(page.locator("main h1")).toBeFocused();
    }
  });

  test("the contact page does not ask its question twice", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByText("Have a product to build?")).toHaveCount(1);
    await page.goto("/about");
    await expect(page.locator(".site-footer__line")).toBeVisible();
  });
});

test.describe("every page", () => {
  for (const path of PAGES) {
    test(`${path} loads clean: one heading, every image, a quiet console`, async ({ page }) => {
      const problems = watchConsole(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("main h1")).toBeVisible();
      await scrollThrough(page);
      const broken = await page.$$eval("img", (imgs) =>
        imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      );
      expect(broken).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  test("each page has its own title and description", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    const titles = new Map<string, string>();
    for (const path of PAGES) {
      await page.goto(path);
      const title = await page.title();
      const description = await page
        .locator('meta[name="description"]')
        .first()
        .getAttribute("content");
      expect(title, `${path} title`).toMatch(/Waqas Gul/);
      expect(titles.get(title), `${path} shares its title with ${titles.get(title)}`).toBe(
        undefined,
      );
      titles.set(title, path);
      expect((description ?? "").length, `${path} description`).toBeGreaterThan(40);
    }
  });
});

test.describe("work index", () => {
  test("filters narrow the list and say how many are shown", async ({ page }, info) => {
    test.skip(
      info.project.name === "no-webgl",
      "same code path as desktop; the page has no 3D stage",
    );
    await page.goto("/work");
    const rows = page.locator(".index__row:not(.index__row--head)");
    await expect(rows).toHaveCount(TOTAL_PROJECTS);
    const type = page.getByRole("group", { name: "Type" });
    await type.getByRole("button", { name: "Freelance" }).click();
    await expect(page).toHaveURL(/type=/);
    await expect(type.getByRole("button", { name: "Freelance" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect.poll(() => rows.count()).toBeLessThan(TOTAL_PROJECTS);
    const shown = await rows.count();
    expect(shown).toBeGreaterThan(0);
    await expect(page.getByText(`Showing ${shown} of ${TOTAL_PROJECTS}`)).toBeVisible();
    await page
      .getByRole("group", { name: "Platform" })
      .getByRole("button", { name: "Desktop" })
      .click();
    await expect.poll(() => rows.count()).toBeLessThan(shown);
    await type.getByRole("button", { name: "All" }).click();
    await page
      .getByRole("group", { name: "Platform" })
      .getByRole("button", { name: "All" })
      .click();
    await expect(rows).toHaveCount(TOTAL_PROJECTS);
  });

  test("a filtered address opens already filtered", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    const problems = watchConsole(page);
    await page.goto("/work?type=freelance&platform=web");
    const rows = page.locator(".index__row:not(.index__row--head)");
    await expect.poll(() => rows.count()).toBeLessThan(TOTAL_PROJECTS);
    await expect(
      page.getByRole("group", { name: "Type" }).getByRole("button", { name: "Freelance" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(problems).toEqual([]);
  });

  test("every case study opens from the index", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    for (const path of CASES) {
      await page.goto("/work");
      await page.locator(`.cases a[href="${path}"]`).first().click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator("main h1")).toBeVisible();
    }
  });
});

test.describe("FixMate case study", () => {
  test("navigates from the home chapter and moves focus to the new heading", async ({ page }) => {
    await page.goto("/");
    await page
      .locator('main a[href="/work/fixmate"]', { hasText: "Open the case study" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/work\/fixmate$/);
    const h1 = page.getByRole("heading", { level: 1, name: "FixMate" });
    await expect(h1).toBeVisible();
    await expect(h1).toBeFocused();
    await expect(page).toHaveTitle(/FixMate/);
  });

  test("the recording plays and pauses from its own control", async ({ page }) => {
    await page.goto("/work/fixmate");
    const video = page.locator(".phone-video video");
    await video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200); // where it autoplays, let that start first
    const toggle = page.locator(".phone-video__toggle");
    if ((await toggle.textContent())?.includes("Play")) await toggle.click();
    await expect(toggle).toHaveText("Pause recording");
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.2);
    await toggle.click();
    await expect(toggle).toHaveText("Play recording");
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("no capture is still pending", async ({ page }) => {
    await page.goto("/work/fixmate");
    await scrollThrough(page);
    expect(await page.locator(".slot").count()).toBe(0); // no "capture pending" placeholders
  });
});

test.describe("case study mechanics", () => {
  test("the RMS relay follows the scroll through all five steps", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "the pinned relay is the wide, moving layout");
    await page.goto("/work/restaurant-management-system");
    await page.waitForLoadState("networkidle"); // hydrated: the relay is listening to the scroll
    const relay = page.locator(".relay");
    const box = await relay.evaluate((el) => ({
      top: el.getBoundingClientRect().top + window.scrollY,
      height: (el as HTMLElement).offsetHeight,
    }));
    const seen = new Set<string>();
    for (let f = 0; f <= 1.0001; f += 0.05) {
      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: "instant" }),
        box.top + (box.height - 900) * f,
      );
      await page.waitForTimeout(90);
      seen.add((await page.locator('.relay__step[data-on="true"] h3').textContent()) ?? "");
    }
    expect([...seen]).toEqual([
      "Table T4, three guests.",
      "Extra cheese, noted.",
      "Sent to the kitchen.",
      "Ready, and the waiter knows.",
      "Settled at the counter.",
    ]);
  });

  test("the FMECC recording follows the scroll", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "scrubbing is the full-motion layout");
    await page.goto("/work/fmecc");
    // The served HTML carries the plain video; the scroll-driven version replaces it on hydration.
    await expect(page.locator(".scrubvid__sticky")).toBeAttached();
    const section = page.locator(".scrubvid");
    const box = await section.evaluate((el) => ({
      top: el.getBoundingClientRect().top + window.scrollY,
      height: (el as HTMLElement).offsetHeight,
    }));
    const video = page.locator(".scrubvid__video");
    const at = async (f: number) => {
      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: "instant" }),
        box.top + (box.height - 900) * f,
      );
      // The recording loads when its section comes near; then its position follows the scroll.
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime / (v.duration || 1e9)))
        .toBeCloseTo(f, 1);
    };
    await at(0.5);
    await at(0.9);
    await at(0.2);
  });

  test("the BeautyPick comparison moves from the keyboard", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    await page.goto("/work/beautypick");
    const handle = page.getByRole("slider");
    await handle.focus();
    const start = Number(await handle.getAttribute("aria-valuenow"));
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    expect(Number(await handle.getAttribute("aria-valuenow"))).toBeGreaterThan(start);
  });

  test("with motion reduced, the scroll-driven sections become plain content", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "reduced-motion", "reduced motion only");
    await page.goto("/work/fmecc");
    await expect(page.locator(".scrubvid--static video")).toHaveAttribute("controls", "");
    await page.goto("/work/restaurant-management-system");
    // Every step is readable at once; nothing depends on a scroll position.
    for (const step of await page.locator(".relay__step h3").all())
      await expect(step).toBeVisible();
  });
});

test.describe("contact", () => {
  test("the form names its fields and refuses an empty message", async ({ page }, info) => {
    test.skip(info.project.name === "no-webgl", "same code path as desktop");
    await page.goto("/contact");
    await expect(page.getByLabel("Your name")).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Message")).toBeVisible();
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page).toHaveURL(/\/contact$/);
    expect(
      await page.getByLabel("Your name").evaluate((el: HTMLInputElement) => el.validity.valid),
    ).toBe(false);
  });

  test("the CV downloads as a PDF", async ({ page, request }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    const res = await request.get("/waqas-gul-cv.pdf");
    expect(res.status()).toBe(200);
    expect((await res.body()).subarray(0, 4).toString()).toBe("%PDF");
    await page.goto("/experience");
    await expect(page.locator('main a[download][href$="waqas-gul-cv.pdf"]').first()).toBeVisible();
  });
});

test.describe("prototype safety", () => {
  for (const path of [...PAGES, "/no-such-page"]) {
    test(`${path} is marked noindex`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "one run is enough");
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
    });
  }
});

test.describe("not found", () => {
  // The host serves one 404 page for every unknown address. It must hydrate as the route it was
  // rendered from, wherever it is served: a mismatch shows up as a page error a moment after load.
  for (const path of ["/no-such-page", "/work/no-such-project", "/work/zone/extra/deep"]) {
    test(`${path} answers 404 and hydrates clean`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing to assemble here.");
      await expect(page.locator("main").getByRole("link", { name: /All work/ })).toBeVisible();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(600);
      expect(problems).toEqual([]);
      // Still a working page: the way out is a client-side navigation.
      await page
        .locator("main")
        .getByRole("link", { name: /All work/ })
        .click();
      await expect(page).toHaveURL(/\/work$/);
      await expect(page.locator("main h1")).toBeVisible();
    });
  }
});

test.describe("accessibility", () => {
  for (const path of [...PAGES, "/no-such-page"]) {
    test(`no serious or critical axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page); // reveals shown, lazy content in
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(1600); // entrances finished
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const bad = results.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 4)
              .join(" | ")}`,
        );
      expect(bad).toEqual([]);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the pre-rendered pages carry their content and the still mark", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("I build the whole product.");
    await expect(page.locator(".hero__mark svg")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Six layers. One engineer." }),
    ).toBeVisible();
    await page.goto("/work/fixmate");
    await expect(page.getByRole("heading", { level: 1, name: "FixMate" })).toBeVisible();
    await expect(page.locator(".trio img").first()).toBeVisible();
    await page.goto("/work");
    await expect(page.locator(".index__row:not(.index__row--head)")).toHaveCount(TOTAL_PROJECTS);
    await page.goto("/work/restaurant-management-system");
    await expect(page.locator(".relay__step h3")).toHaveCount(5);
    await page.goto("/expertise");
    await expect(page.locator(".xp__layer h2")).toHaveCount(6);
    await page.goto("/contact");
    await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
  });
});

test.describe("layout", () => {
  for (const path of PAGES) {
    test(`${path} never overflows sideways from 320 to 1920 pixels`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "viewport sweep runs once");
      const offenders: string[] = [];
      for (const width of [320, 375, 768, 1024, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.waitForTimeout(400);
        const over = await page.evaluate(() => {
          const extra = document.documentElement.scrollWidth - window.innerWidth;
          if (extra <= 0) return null;
          // Name the widest element that sticks out, to make a failure actionable.
          let worst = "";
          let max = window.innerWidth;
          for (const el of document.querySelectorAll<HTMLElement>("body *")) {
            const r = el.getBoundingClientRect();
            if (r.right > max + 0.5) {
              max = r.right;
              worst = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`;
            }
          }
          return `${extra}px too wide (${worst} reaches ${Math.round(max)}px)`;
        });
        if (over) offenders.push(`${path} at ${width}px: ${over}`);
      }
      expect(offenders).toEqual([]);
    });
  }
});
