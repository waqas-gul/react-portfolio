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

  test("on a phone, every layer is in the scroll, the chips follow it, the work is one tap away", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "mobile", "narrow layout only");
    await page.goto("/");
    await page.locator("#layers").scrollIntoViewIfNeeded();
    // The mark rides inside the sticky strip, so the phone's own scrolling carries it.
    await expect(page.locator("[data-sticky] > .stage")).toBeAttached();
    for (const name of ["Interface", "Apps", "Services", "Data", "Delivery", "Devices"]) {
      await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
    }
    // A chip brings its layer up to the strip, and the chip of the layer being read lights up.
    const delivery = page.getByRole("button", { name: /05\s*Delivery/ });
    await delivery.click();
    await expect(page.getByRole("heading", { level: 3, name: "Delivery" })).toBeInViewport();
    await expect(delivery).toHaveAttribute("aria-current", "step");
    const apps = page.getByRole("button", { name: /02\s*Apps/ });
    await apps.click();
    await expect(apps).toHaveAttribute("aria-current", "step");
    await page.getByRole("link", { name: /Skip to the work/ }).click();
    await expect(page.locator("#work")).toBeInViewport();
  });

  test("the layers show tools, not projects; the projects stay on the Expertise page", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    await page.goto("/");
    const layers = page.locator("#layers .layer");
    await expect(layers).toHaveCount(6);
    await expect(layers.locator(".tools")).toHaveCount(6);
    // No project names or links in a layer: its tool tags speak for it.
    await expect(layers.locator("a")).toHaveCount(0);
    await page.goto("/expertise");
    await expect(page.locator('#interface a[href="/work/fixmate"]')).toBeVisible();
  });
});

test.describe("selected work in depth", () => {
  // One scene per project picture on the home page.
  const SCENES = ["zone", "fixmate", "rms", "buildora", "beautypick", "fmecc"];

  /** Puts a scene's top edge at a share of the viewport's height and lets the page settle. */
  async function place(page: Page, name: string, share: number) {
    await page.evaluate(
      ([n, s]) => {
        const el = document.querySelector<HTMLElement>(`.scene[data-scene="${n}"]`)!;
        const top = el.getBoundingClientRect().top + scrollY - innerHeight * Number(s);
        scrollTo({ top, behavior: "instant" });
      },
      [name, share] as const,
    );
    await page.waitForTimeout(250);
  }

  /** How squarely a scene's first layer faces the reader: 1 when it faces straight out. */
  const facing = (page: Page, name: string) =>
    page.evaluate((n) => {
      const layer = document.querySelector(`.scene[data-scene="${n}"] .scene__layer`)!;
      return new DOMMatrix(getComputedStyle(layer).transform).m33;
    }, name);

  test("every project's screens stand in depth, each layer turned in space", async ({ page }) => {
    await page.goto("/");
    for (const name of SCENES) {
      const scene = page.locator(`.scene[data-scene="${name}"]`);
      await expect(scene, name).toHaveCount(1);
      await place(page, name, 0.3);
      const seen = await scene.evaluate((el) => ({
        vantage: getComputedStyle(el).perspective,
        layers: [...el.querySelectorAll(".scene__layer")].map((l) => getComputedStyle(l).transform),
      }));
      expect(seen.vantage, `${name} has a vantage point`).not.toBe("none");
      expect(seen.layers.length, `${name} has layers`).toBeGreaterThan(0);
      for (const t of seen.layers) expect(t, `${name} layer`).toMatch(/^matrix3d\(/);
    }
  });

  test("the screens turn to face the reader as their chapter scrolls in", async ({
    page,
  }, info) => {
    test.skip(info.project.name === "reduced-motion", "with motion off they stand still");
    await page.goto("/");
    test.skip(
      !(await page.evaluate(() => CSS.supports("animation-timeline: view()"))),
      "this browser has no scroll-driven animation: the screens keep their resting pose",
    );
    for (const name of ["fixmate", "rms", "buildora"]) {
      await place(page, name, 0.97);
      const entering = await facing(page, name);
      await place(page, name, 0.2);
      const arrived = await facing(page, name);
      expect(arrived, `${name} faces the reader more once it has arrived`).toBeGreaterThan(
        entering + 0.01,
      );
    }
  });

  test("with motion off, the screens keep one pose however far the page is scrolled", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "reduced-motion", "reduced motion only");
    await page.goto("/");
    for (const name of ["fixmate", "rms", "buildora"]) {
      await place(page, name, 0.97);
      const entering = await facing(page, name);
      await place(page, name, 0.2);
      expect(await facing(page, name), name).toBe(entering);
    }
  });

  test("on a computer, a scene leans toward the pointer and settles when it leaves", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "a fine pointer with motion on");
    await page.goto("/");
    await place(page, "rms", 0.2);
    const scene = page.locator('.scene[data-scene="rms"]');
    const lean = () =>
      scene.locator(".scene__tilt").evaluate((el) => getComputedStyle(el).transform);
    const box = (await scene.boundingBox())!;
    const settled = await lean();
    await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.5);
    await page.waitForTimeout(700);
    const left = await lean();
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.5);
    await page.waitForTimeout(700);
    const right = await lean();
    expect(left).not.toBe(settled);
    expect(right).not.toBe(left);
    // Off the scene, onto the chapter's text beside it.
    await page.mouse.move(box.x + box.width + 120, box.y + box.height * 0.5);
    await page.waitForTimeout(900);
    expect(await lean()).toBe(settled);
  });
});

test.describe("tools", () => {
  test("every tool tag carries its icon, and the icon file holds each one", async ({
    page,
    request,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    for (const [path, list] of [
      ["/", "#layer-interface .tools"],
      ["/expertise", "#interface .tools"],
      ["/work/fmecc", ".case__end .tools"],
      ["/work/stockflow", ".case__end .tools"],
    ]) {
      await page.goto(path!);
      const hrefs = await page
        .locator(`${list} .chip`)
        .evaluateAll((chips) =>
          chips.map((c) => c.querySelector("svg use")?.getAttribute("href") ?? ""),
        );
      expect(hrefs.length, path).toBeGreaterThan(0);
      for (const href of hrefs) {
        const [file, id] = href.split("#");
        expect(id, `${path}: ${href}`).toBeTruthy();
        expect(await (await request.get(file!)).text(), href).toContain(`<symbol id="${id}"`);
      }
    }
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

test.describe("footer", () => {
  /** The mask image that draws an element's icon (a local SVG; CSS draws it, not script). */
  const glyph = (el: Element) => {
    const s = getComputedStyle(el, "::after");
    return { mask: s.maskImage, width: parseFloat(s.width) };
  };

  test("GitHub, LinkedIn, email and the CV are icon buttons, each with its own icon", async ({
    page,
  }) => {
    await page.goto("/about");
    const footer = page.getByRole("contentinfo");
    const buttons = footer.getByRole("list", { name: "Elsewhere" }).getByRole("link");
    await expect(buttons).toHaveCount(4);
    const github = footer.getByRole("link", { name: "GitHub (opens in a new tab)", exact: true });
    await expect(github).toHaveAttribute("href", "https://github.com/waqas-gul");
    await expect(github).toHaveAttribute("target", "_blank");
    await expect(
      footer.getByRole("link", { name: "LinkedIn (opens in a new tab)", exact: true }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/waqas-gul-b7580826b/");
    await expect(footer.getByRole("link", { name: "Email", exact: true })).toHaveAttribute(
      "href",
      "mailto:engrwaqasgul@gmail.com",
    );
    await expect(footer.getByRole("link", { name: "CV (PDF)", exact: true })).toHaveAttribute(
      "download",
      "",
    );
    const icons = await Promise.all((await buttons.all()).map((b) => b.evaluate(glyph)));
    for (const icon of icons) {
      expect(icon.mask).toMatch(/^url\(/);
      expect(icon.width).toBeGreaterThanOrEqual(18);
    }
    expect(new Set(icons.map((i) => i.mask)).size).toBe(4);
  });

  test("an icon button shows its name on hover", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "phones do not hover");
    await page.goto("/about");
    const github = page
      .getByRole("contentinfo")
      .getByRole("link", { name: "GitHub (opens in a new tab)", exact: true });
    const name = github.getByText("GitHub", { exact: true });
    await expect(name).toHaveCSS("opacity", "0");
    await github.hover();
    await expect(name).toHaveCSS("opacity", "1");
  });

  test("the brand block gives his title and availability", async ({ page }) => {
    await page.goto("/about");
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.getByText("Full-stack software engineer and product builder"),
    ).toBeVisible();
    await expect(footer.getByText("Open to full-time roles and freelance projects.")).toBeVisible();
  });

  test("the contact column lists the email, the city and the time zone", async ({ page }) => {
    await page.goto("/about");
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.getByRole("link", { name: "engrwaqasgul@gmail.com", exact: true }),
    ).toHaveAttribute("href", "mailto:engrwaqasgul@gmail.com");
    await expect(footer.getByText("Islamabad, Pakistan", { exact: true })).toBeVisible();
    await expect(footer.getByText("UTC+5", { exact: true })).toBeVisible();
  });

  test("brand and columns share a row on a desktop; on a phone Site and Contact do", async ({
    page,
  }, info) => {
    await page.goto("/about");
    const top = (sel: string) =>
      page.locator(sel).evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const site = await top('.site-footer nav[aria-label="Footer"]');
    expect(await top(".site-footer__contact")).toBe(site);
    if (info.project.name !== "mobile") expect(await top(".site-footer__brand")).toBe(site);
  });

  test("back to top returns to the top of the page", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("contentinfo").getByRole("link", { name: "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("the motion button draws its pause and play glyphs", async ({ page }) => {
    await page.goto("/about");
    const pause = page.getByRole("button", { name: "Pause motion" });
    const before = await pause.evaluate(glyph);
    await pause.click();
    const play = page.getByRole("button", { name: "Play motion" });
    const after = await play.evaluate(glyph);
    for (const g of [before, after]) {
      expect(g.mask).toMatch(/^url\(/);
      expect(g.width).toBeGreaterThanOrEqual(16);
    }
    expect(after.mask).not.toBe(before.mask);
    await play.click();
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

  // What LinkedIn, WhatsApp, Slack and X read from the served HTML: they run no JavaScript.
  test("each page has its own link preview: tags and a 1200 Ã— 630 card", async ({
    request,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
    expect(paths.length).toBe(TOTAL_PROJECTS + 6);
    const cards = new Set<string>();
    for (const path of paths) {
      const html = await (await request.get(path)).text();
      const tag = (key: string) =>
        new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(html)?.[1];
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
      expect(tag("og:title"), path).toBe(/<title>([^<]*)<\/title>/.exec(html)?.[1]);
      expect(tag("og:description"), path).toBe(tag("description"));
      expect(tag("og:url"), path).toBe(canonical);
      expect(tag("og:type"), path).toBe("website");
      expect(tag("og:site_name"), path).toBe("Waqas Gul");
      expect(tag("twitter:card"), path).toBe("summary_large_image");
      expect([tag("og:image:width"), tag("og:image:height")], path).toEqual(["1200", "630"]);
      expect(tag("og:image:alt") ?? "", path).toMatch(/Waqas Gul/);
      const image = new URL(tag("og:image") ?? "", "http://missing.invalid");
      expect(image.origin, `${path} card address is absolute`).toBe(new URL(canonical!).origin);
      cards.add(image.pathname);
      const png = await request.get(image.pathname);
      expect(png.status(), `${path} card`).toBe(200);
      expect(png.headers()["content-type"]).toBe("image/png");
      const bytes = await png.body();
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], `${path} card size`).toEqual([
        1200, 630,
      ]);
    }
    expect(cards.size, "one card per page").toBe(paths.length);
  });

  // Every build is the published site: none of the review-only notes reach a page.
  test("no page calls itself a review build or shows an unfinished note", async ({
    request,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
    expect(paths.length).toBe(TOTAL_PROJECTS + 6);
    for (const path of [...paths, "/no-such-page"]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(
        /Review build|not published|Captures? pending|Needs your input/,
      );
    }
  });
});

// M-04: where a dark band meets a paper band, the outgoing band holds for the last 30% of a screen
// while the next slides over it. Desktop with motion only.
test.describe("section transitions", () => {
  const frame = (page: Page) =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const holds = (page: Page) =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => (a as CSSAnimation).animationName === "band-hold")
        .map((a) => ((a.effect as KeyframeEffect).target as HTMLElement).className),
    );

  for (const [path, selector] of [
    ["/experience", "section.timeline"],
    ["/", "section.work"],
  ] as const) {
    test(`${path}: the dark band holds while the paper band slides over it`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "desktop", "the full-motion desktop layout");
      await page.goto(path);
      const at = async (top: number) => {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
        await frame(page);
        return page.evaluate((sel) => {
          const band = document.querySelector(sel)!;
          const sheet = band.nextElementSibling!;
          const hit = document.elementFromPoint(innerWidth / 2, innerHeight - 30);
          return {
            band: band.getBoundingClientRect().top,
            sheet: sheet.getBoundingClientRect().top,
            sheetOnTop: sheet.contains(hit),
          };
        }, selector);
      };
      // The hold starts when the band's foot reaches the foot of the screen.
      const start = await page.evaluate((sel) => {
        const band = document.querySelector(sel)!;
        return Math.round(band.getBoundingClientRect().bottom + scrollY - innerHeight);
      }, selector);
      const a = await at(start);
      const b = await at(start + 150);
      expect(Math.abs(b.band - a.band), "the band holds").toBeLessThan(2);
      expect(Math.abs(a.sheet - b.sheet - 150), "the sheet slides").toBeLessThan(2);
      expect(b.sheetOnTop, "the sheet passes over the band, not under it").toBe(true);
      const c = await at(start + 270 + 150); // 30% of the 900 px screen, then 150 px more
      expect(Math.abs(b.band - c.band - 150), "then both scroll on together").toBeLessThan(2);
    });
  }

  test("a band holding a pinned section is left alone", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "the pin is the full-motion desktop layout");
    await page.goto("/work/fixmate");
    await page.waitForLoadState("networkidle"); // hydrated: the screens gallery has pinned
    await expect(page.locator("[data-pinned]")).toHaveCount(1);
    const animated = await holds(page);
    expect(animated.some((c) => c.includes("case__screens"))).toBe(false);
    expect(animated.some((c) => c.includes("paper"))).toBe(true);
  });

  test("phones and reduced motion scroll plainly", async ({ page }, info) => {
    test.skip(
      info.project.name !== "mobile" && info.project.name !== "reduced-motion",
      "the hold is for desktop with motion",
    );
    for (const path of ["/", "/about", "/experience", "/work/buildora"]) {
      await page.goto(path);
      await scrollThrough(page);
      expect(await holds(page), path).toEqual([]);
    }
  });
});

test.describe("work index", () => {
  test("filters narrow the list and say how many are shown", async ({ page }, info) => {
    test.skip(
      info.project.name === "no-webgl",
      "same code path as desktop; the page has no 3D stage",
    );
    test.skip(info.project.name === "mobile", "phones filter from three buttons: tested below");
    await page.goto("/work");
    const rows = page.locator(".index__row:not(.index__row--head)");
    await expect(rows).toHaveCount(TOTAL_PROJECTS);
    // Wide screens show the groups themselves, so the phone's three buttons stay hidden.
    await expect(page.getByRole("button", { name: "Platform", exact: true })).toBeHidden();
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

  test("on a phone, three filter buttons in one row each open their choices", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "mobile", "the three buttons are for phones");
    await page.goto("/work");
    await page.waitForLoadState("networkidle"); // hydrated: the buttons answer
    const rows = page.locator(".index__row:not(.index__row--head)");
    // One row of three buttons stands in for the groups, so the list starts high on the screen.
    await expect(page.getByRole("group", { name: "Type" })).toBeHidden();
    const menu = (name: string) => page.getByRole("button", { name, exact: true });
    const tops: number[] = [];
    for (const name of ["Type", "Platform", "Status"]) {
      await expect(menu(name)).toBeVisible();
      tops.push(Math.round((await menu(name).boundingBox())!.y));
    }
    expect(new Set(tops).size).toBe(1);

    // A button opens a sheet with its own group only; a choice applies and closes it.
    const sheet = page.getByRole("dialog", { name: "Platform" });
    await expect(sheet).toBeHidden();
    await menu("Platform").click();
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Freelance" })).toHaveCount(0);
    const axe = await new AxeBuilder({ page })
      .include("dialog")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual(
      [],
    );
    await sheet.getByRole("button", { name: "Mobile" }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/platform=mobile/);
    await expect.poll(() => rows.count()).toBeLessThan(TOTAL_PROJECTS);
    const shown = await rows.count();
    await expect(page.getByText(`Showing ${shown} of ${TOTAL_PROJECTS}`)).toBeVisible();

    // The button now shows the choice, and "All" in its sheet takes the filter away.
    const chosen = page.getByRole("button", { name: "Platform: Mobile" });
    await expect(chosen).toHaveText("Mobile");
    await chosen.click();
    await sheet.getByRole("button", { name: "All" }).click();
    await expect(sheet).toBeHidden();
    await expect(page).not.toHaveURL(/platform=/);
    await expect(rows).toHaveCount(TOTAL_PROJECTS);
    await expect(menu("Platform")).toBeVisible();

    // A phone's back gesture (Escape here) closes a sheet as well.
    await menu("Status").click();
    const status = page.getByRole("dialog", { name: "Status" });
    await expect(status).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(status).toBeHidden();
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

  test("the form posts to Netlify Forms and thanks the sender", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    // Netlify accepts the post on the real host; here the test answers it, so nothing leaves.
    let sent = "";
    await page.route(
      (url) => url.pathname === "/",
      async (route) => {
        if (route.request().method() !== "POST") return route.fallback();
        sent = route.request().postData() ?? "";
        await route.fulfill({ status: 200, body: "" });
      },
    );
    await page.goto("/contact");
    await page.waitForLoadState("networkidle"); // hydrated: the form sends through fetch
    await page.getByRole("radio", { name: "A full-time role" }).check();
    await page.getByLabel("Your name").fill("Sample Visitor");
    await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
    await page.getByLabel("Message").fill("A sample message, to test the form.");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.locator("#form-note")).toHaveText(
      "Thank you. Your message is on its way; I reply by email.",
    );
    const fields = Object.fromEntries(new URLSearchParams(sent));
    expect(fields).toMatchObject({
      "form-name": "contact",
      need: "A full-time role",
      name: "Sample Visitor",
      email: "visitor@example.com",
      message: "A sample message, to test the form.",
    });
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

test.describe("theme", () => {
  const html = (page: Page) => page.locator("html");
  const ground = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);

  test("the switch turns the site light and back, and the choice outlives the page", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    await page.waitForLoadState("networkidle"); // hydrated: the switch answers
    const toggle = page.getByRole("button", { name: "Light theme" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await ground(page)).toBe("rgb(242, 243, 244)");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#F2F3F4");
    // The next page is light before any of the app's scripts arrive: it never flashes dark.
    await page.route(/\.js$/, (route) => route.abort());
    await page.goto("/about");
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    expect(await ground(page)).toBe("rgb(242, 243, 244)");
    await page.unroute(/\.js$/);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await toggle.click();
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    expect(await ground(page)).toBe("rgb(10, 11, 13)");
  });

  test("a first visit follows the device's setting until the switch is used", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "one run is enough");
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    await page.waitForLoadState("networkidle");
    // One colour for the browser's own bar, the page's: hydration adds no second tag.
    const bar = page.locator('meta[name="theme-color"]');
    await expect(bar).toHaveCount(1);
    await expect(bar).toHaveAttribute("content", "#F2F3F4");
    // The device changes its setting while the page is open: the page follows.
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    await expect(bar).toHaveAttribute("content", "#0A0B0D");
    // A choice made on the site wins over the device from then on.
    await page.getByRole("button", { name: "Light theme" }).click();
    await page.reload();
    await expect(html(page)).toHaveAttribute("data-theme", "light");
  });
});

/** Scrolls the page through, then lists its serious and critical axe violations. */
async function axeViolations(page: Page, path: string, theme?: "light") {
  await page.goto(path);
  if (theme) await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await scrollThrough(page); // reveals shown, lazy content in
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1600); // entrances finished
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes
          .map((n) => n.target.join(" "))
          .slice(0, 4)
          .join(" | ")}`,
    );
}

test.describe("accessibility", () => {
  for (const path of [...PAGES, "/no-such-page"]) {
    test(`no serious or critical axe violations on ${path}`, async ({ page }) => {
      expect(await axeViolations(page, path)).toEqual([]);
    });
  }
  // The light theme is a second set of colours, so every page is checked in it as well.
  for (const path of [...PAGES, "/no-such-page"]) {
    test(`no serious or critical axe violations on ${path} in the light theme`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "desktop", "one run is enough");
      await page.addInitScript(() => localStorage.setItem("wg-theme", "light"));
      expect(await axeViolations(page, path, "light")).toEqual([]);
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
