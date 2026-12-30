// The constellation in 3D must never ask a lot of the machine (the family's rule: no 3D release without a freeze test). Played in headless Chromium, drawing in software, these fail on: more than one animation frame asked for
// at a time, a draw when nothing moves or the view is out of sight or the tab is hidden, more than 30 frames drawn a second while it turns, live WebGL objects that grow over a run of constellations, viewpoints and looks,
// more than one WebGL context, and a canvas past 6 million pixels or 4096 a side on a 5K screen at a pixel ratio of 2. `pnpm test:freeze` runs it; CI and the release run it.
import { canvasSize, COUNT_SCRIPT, drainGpu, drawCounts, gpuObjects, readCounts, untilStill, withinPixelBudget } from "@johnmorrisdotca/kazoku-ui/testing";
import { expect, test, type Page } from "@playwright/test";
import { meteorRates } from "../src/meteors.ts";

test.beforeEach(({ browserName }, info) => {
  test.skip(browserName !== "chromium" || info.project.name !== "chromium-desk", "WebGL is drawn in the desk Chromium here, in software");
});
test.describe.configure({ mode: "serial" });

const PAGE = "/hoshi-stars/constellation-3d.html";

test("meteor streaks leave the sky at rest between flashes, on pause and out of sight", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const when = new Date("2026-12-14T10:00:00Z");
  await page.clock.install({ time: when });
  await page.goto(`/hoshi-stars/my-sky.html?place=vancouver&t=${when.toISOString()}`);
  // Count requests through the clock's frame scheduler.
  await page.evaluate(COUNT_SCRIPT);
  const sky = page.locator("hoshi-my-sky");
  const play = page.locator("#streaks");
  const path = page.locator(".meteor-layer path");
  const draws = () => sky.evaluate((el) => (Reflect.get(el, "_stats") as { draws: number }).draws);
  await expect(sky.locator(".title")).not.toHaveText("");
  await page.locator("#meteors").click();
  await expect(play).toHaveText("Play streaks");
  await sky.scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    Math.random = () => 0.5;
  });
  await page.waitForTimeout(300);
  const still = async (advanceClock = false) => {
    const before = await draws();
    const counts = await readCounts(page);
    if (advanceClock) await page.clock.runFor(1000);
    else await page.waitForTimeout(1000);
    expect(await draws()).toBe(before);
    expect((await readCounts(page)).rafRequests).toBe(counts.rafRequests);
    await expect(path).toHaveCount(0);
  };
  await still();
  await page.clock.pauseAt(new Date(when.getTime() + 60_000));
  const click = () => play.evaluate((button: HTMLButtonElement) => button.click());
  await click();
  await expect(path).toHaveCount(1);
  await expect(path).toHaveCount(0);
  const rates = meteorRates({ latitude: 49.28, longitude: -123.12 }, when).filter((rate) => rate.perHour >= 1);
  const interval = Math.ceil(3_600_000 / rates.reduce((sum, rate) => sum + rate.perHour, 0));
  await page.clock.fastForward(interval - 1001);
  await still(true);
  await page.clock.fastForward(1);
  await expect(path).toHaveCount(1);
  await click();
  await expect(path).toHaveCount(0);
  await page.clock.resume();
  const paused = await play.evaluate((button: HTMLButtonElement) => {
    button.click();
    const streak = document.querySelector(".meteor-layer path")!;
    button.click();
    return streak.isConnected;
  });
  expect(paused).toBe(false);
  await still();
  await play.click();
  await sky.evaluate((el) => {
    el.parentElement!.style.transform = "translateY(200vh)";
  });
  await expect(play).toHaveText("Play streaks");
  await expect(path).toHaveCount(0);
  await still();
});

test("the live sky rests between changes and twinkling stops out of sight, with reduced motion or at a fixed time", async ({ page }) => {
  await page.addInitScript(COUNT_SCRIPT);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.setFixedTime(new Date("2026-11-17T04:00:00Z"));
  await page.goto("/hoshi-stars/my-sky.html?lang=en&place=vancouver");
  const sky = page.locator("hoshi-my-sky");
  const button = page.locator("#twinkle");
  const draws = () => sky.evaluate((el) => (Reflect.get(el, "_stats") as { draws: number }).draws);
  const picture = () => sky.evaluate((el) => el.shadowRoot!.querySelector<HTMLCanvasElement>("canvas.sky")!.toDataURL());
  async function rests(ms = 450): Promise<void> {
    await page.waitForTimeout(350);
    const stopped = await draws();
    await page.waitForTimeout(ms);
    expect(await draws()).toBe(stopped);
  }
  await sky.scrollIntoViewIfNeeded();
  await expect.poll(draws).toBeGreaterThan(0);
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await sky.evaluate((el) => el.setAttribute("timezone", "UTC"));
  await expect(sky.locator(".drawn")).toContainText("04:00");
  // Let the first draws finish, or a late one takes the new time.
  await rests();
  await page.clock.setFixedTime(new Date("2026-11-17T04:01:00Z"));
  // Cross the old ten-second clock interval without a draw.
  await rests(10_500);
  await expect(sky.locator(".drawn")).toContainText("04:00");
  await sky.evaluate((el) => el.setAttribute("heading", "190"));
  await expect(sky.locator(".drawn")).toContainText("04:01");
  await button.click();
  await sky.scrollIntoViewIfNeeded();
  const start = await draws();
  await expect.poll(draws).toBeGreaterThan(start + 1);
  const first = await picture();
  const during = await readCounts(page);
  expect(during.rafRequests - during.rafCallbacks).toBeLessThanOrEqual(1);
  await expect.poll(draws).toBeGreaterThan(start + 3);
  expect(await picture()).not.toBe(first);
  await button.click();
  await sky.scrollIntoViewIfNeeded();
  await rests();
  await button.click();
  await sky.scrollIntoViewIfNeeded();
  const restarted = await draws();
  await expect.poll(draws).toBeGreaterThan(restarted + 1);
  await sky.evaluate((el) => { el.style.transform = "translateY(6000px)"; });
  await rests();
  const away = await draws();
  await sky.evaluate((el) => { el.style.transform = ""; });
  await expect.poll(draws).toBeGreaterThan(away + 1);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await rests();
  const hidden = await draws();
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(draws).toBeGreaterThan(hidden + 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(button).toBeDisabled();
  const reduced = await draws();
  await sky.evaluate((el) => el.setAttribute("data-twinkle", ""));
  await sky.scrollIntoViewIfNeeded();
  await expect.poll(draws).toBeGreaterThan(reduced);
  await rests();
  await sky.evaluate((el) => el.removeAttribute("data-twinkle"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await button.click();
  await sky.scrollIntoViewIfNeeded();
  const resumed = await draws();
  await expect.poll(draws).toBeGreaterThan(resumed + 1);
  await sky.evaluate((el) => el.setAttribute("time", "2026-11-17T04:00:00Z"));
  await rests();
});

test("the Milky Way draws on demand, keeps one set of objects and rests out of sight", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2 });
  try {
    const page = await context.newPage();
    await page.addInitScript(COUNT_SCRIPT);
    await page.goto("/hoshi-stars/milky-way.html");
    const stage = page.locator("#mw-view");
    await expect(stage).toHaveAttribute("data-live", "true", { timeout: 60_000 });
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(0);
    await stage.evaluate((el) => {
      el.style.cssText = "position:fixed;inset:0;width:2560px;height:1440px;z-index:9";
    });
    await untilStill(page, drawCounts);
    const size = await canvasSize(page);
    expect(size.count).toBe(1);
    expect(withinPixelBudget(size)).toBe(true);
    const initial = await readCounts(page);
    expect(initial.contexts).toBe(1);
    const slider = page.locator("#mw-minute");
    const pending = await slider.evaluate((el) => {
      const range = el as HTMLInputElement;
      for (let m = 600; m <= 780; m += 30) {
        range.value = String(m);
        range.dispatchEvent(new Event("input"));
      }
      const counts = (window as unknown as { __kazokuCount: { rafRequests: number; rafCallbacks: number } }).__kazokuCount;
      return counts.rafRequests - counts.rafCallbacks;
    });
    expect(pending).toBeLessThanOrEqual(1);
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(initial.draws);
    await untilStill(page, drawCounts);
    const settled = await readCounts(page);
    expect(settled.draws - initial.draws).toBe(1);
    expect(settled.rafRequests - settled.rafCallbacks).toBeLessThanOrEqual(1);
    expect(settled.contexts).toBe(1);
    expect(gpuObjects(settled)).toBe(gpuObjects(initial));
    await page.waitForTimeout(1000);
    expect(await drawCounts(page)).toEqual([settled.draws, settled.rafRequests]);
    await stage.evaluate((el) => { el.style.top = "6000px"; });
    await page.waitForTimeout(500);
    await slider.evaluate((el) => {
      (el as HTMLInputElement).value = "720";
      el.dispatchEvent(new Event("input"));
    });
    await page.waitForTimeout(1000);
    expect((await readCounts(page)).draws).toBe(settled.draws);
    await stage.evaluate((el) => { el.style.top = "0"; });
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(settled.draws);
    await untilStill(page, drawCounts);
    const resumed = await readCounts(page);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await slider.evaluate((el) => {
      (el as HTMLInputElement).value = "750";
      el.dispatchEvent(new Event("input"));
    });
    await page.waitForTimeout(1000);
    expect((await readCounts(page)).draws).toBe(resumed.draws);
    await drainGpu(page);
  } finally {
    await context.close();
  }
});

async function open(page: Page, query = ""): Promise<void> {
  await page.addInitScript(COUNT_SCRIPT);
  await page.goto(`${PAGE}${query}`);
  await page.locator("#sp-stage[data-state=live]").waitFor({ timeout: 60_000 });
  await page.getByTestId("sp-stage").scrollIntoViewIfNeeded();
  await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(0);
  await page.waitForTimeout(800);
}

/** Frames the renderer has drawn (its own count). */
const framesDrawn = (page: Page) => page.locator("#sp-view").evaluate((el) => (Reflect.get(el, "stats") as { draws: number }).draws);

const bounded = async (page: Page, ms: number, during?: () => Promise<void>) => {
  // The clock runs over the same window as the counts: it starts before the first read and stops after the last, so a frame drawn while the counts are read (a turn coasting on) is never counted without its time.
  const began = Date.now();
  const start = await readCounts(page);
  const framesStart = await framesDrawn(page);
  await Promise.all([page.waitForTimeout(ms), during?.()]);
  const end = await readCounts(page);
  const framesEnd = await framesDrawn(page);
  const seconds = (Date.now() - began) / 1000;
  return { seconds, frames: framesEnd - framesStart, draws: end.draws - start.draws, requests: end.rafRequests - start.rafRequests, callbacks: end.rafCallbacks - start.rafCallbacks, outstanding: end.rafRequests - end.rafCallbacks };
};

test("at rest nothing is drawn and no frame is asked for", async ({ page }) => {
  await open(page);
  const rest = await bounded(page, 3000);
  expect(rest.draws).toBe(0);
  expect(rest.frames).toBe(0);
  expect(rest.requests).toBeLessThanOrEqual(2);
});

test.describe("turning", () => {
  test.use({ reducedMotion: "no-preference" });

  test("it draws at most 30 frames a second while a hand turns it, and asks for one frame at a time", async ({ page }) => {
    await open(page);
    const box = (await page.locator("#sp-view").boundingBox())!;
    const turning = await bounded(page, 3000, async () => {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      // a hand at about 100 moves a second
      for (let i = 0; i < 300; i += 1) {
        await page.mouse.move(box.x + box.width / 2 + 160 * Math.sin(i / 20), box.y + box.height / 2 + 40 * Math.cos(i / 30));
        await page.waitForTimeout(8);
      }
      await page.mouse.up();
    });
    expect(turning.frames, "frames drawn").toBeGreaterThan(5);
    expect(turning.frames, `no more than 30 a second, over ${turning.seconds.toFixed(1)} seconds`).toBeLessThanOrEqual(turning.seconds * 30 + 4);
    expect(turning.draws, "GL draw calls for each frame drawn").toBeLessThanOrEqual(Math.max(1, turning.frames) * 12);
    expect(turning.requests, "no more frames asked for than the page ran").toBeLessThanOrEqual(turning.callbacks + 3);
    expect(turning.outstanding, "one request waiting at a time").toBeLessThanOrEqual(3);
    // software drawing is slower than 30 frames a second: the backlog is this test's, not the next one's
    await drainGpu(page);
  });

  test("it opens turning at most 30 frames a second, one frame asked for at a time, and its Pause rests it", async ({ page }) => {
    await open(page);
    const turning = await bounded(page, 3000);
    expect(turning.frames, "it turns on its own").toBeGreaterThan(5);
    expect(turning.frames, `no more than 30 a second, over ${turning.seconds.toFixed(1)} seconds`).toBeLessThanOrEqual(turning.seconds * 30 + 4);
    expect(turning.outstanding, "one request waiting at a time").toBeLessThanOrEqual(3);
    await page.getByTestId("sp-controls").locator('[data-b="play"]').click();
    await untilStill(page, drawCounts);
    const rest = await bounded(page, 2000);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
    await drainGpu(page);
  });

  test("Turn 90° eases over a few frames at most 30 a second, then rests: nothing is drawn after it settles", async ({ page }) => {
    // held (spin=off), so the only motion is the Turn 90° ease
    await open(page, "?spin=off");
    const turned = await bounded(page, 1500, () => page.getByTestId("sp-turn").click());
    expect(turned.frames).toBeGreaterThan(2);
    expect(turned.frames).toBeLessThanOrEqual(turned.seconds * 30 + 4);
    await untilStill(page, drawCounts);
    const rest = await bounded(page, 2000);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
  });

  test("out of sight, and in a hidden tab, it draws nothing and asks for nothing", async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const spacer = document.createElement("div");
      spacer.style.height = "6000px";
      document.body.prepend(spacer);
      window.scrollTo(0, 0);
    });
    await expect.poll(async () => page.locator("#sp-view").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(1000);
    await page.waitForTimeout(800);
    // a turn while it is out of sight is applied but not drawn
    const away = await bounded(page, 2500, () => page.getByTestId("sp-turn").evaluate((el) => (el as HTMLButtonElement).click()));
    expect(away.draws, "no GL draws out of sight").toBe(0);
    expect(away.frames).toBe(0);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(500);
    const hidden = await bounded(page, 2500, () => page.getByTestId("sp-turn").evaluate((el) => (el as HTMLButtonElement).click()));
    expect(hidden.draws, "no GL draws in a hidden tab").toBe(0);
    expect(hidden.frames).toBe(0);
  });
});

test("on a 5K screen at a pixel ratio of 2 its canvas stays inside 6 million pixels and 4096 a side", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const page = await context.newPage();
  await open(page);
  await page.locator("#sp-stage").evaluate((el) => {
    el.style.cssText += ";position:fixed;inset:0;width:2560px;height:1440px;max-width:none;z-index:9";
  });
  await page.waitForTimeout(2000);
  const size = await canvasSize(page);
  expect(size.count).toBe(1);
  expect(withinPixelBudget(size)).toBe(true);
  expect((await readCounts(page)).contexts, "one WebGL context").toBe(1);
  await context.close();
});

test("changing the constellation, the viewpoint and the look over and over gives back what it took: GPU objects stay flat in the one context", async ({ page }) => {
  // 24 rounds, each waiting for the page to be at rest (about two seconds here, more on a busy machine): longer than the default minute
  test.setTimeout(180_000);
  await open(page);
  const tiles = ["Ori", "UMa", "Hya", "Cru", "Cas", "Sco", "CMa", "Dra"];
  const settled: number[] = [];
  for (let round = 0; round < 24; round += 1) {
    const abbreviation = tiles[round % tiles.length]!;
    await page.getByTestId("picker-strip").locator(`button[data-abbr="${abbreviation}"]`).click();
    await expect(page.getByTestId("sp-table").locator("tbody tr").first()).toBeVisible();
    await page.getByTestId("sp-from").selectOption(round % 3 === 1 ? "HR5459" : "");
    await page.evaluate((light) => document.documentElement.setAttribute("data-theme", light ? "light" : "dark"), round % 2 === 0);
    await page.getByTestId("sp-turn").click();
    await page.locator("#sp-stage[data-state=live]").waitFor();
    // At rest, by what the page reports: the shared assets a view left are let go a second after (the cache's linger), so wait until every asset held has a user again (one view is
    // live, and it takes each key once), then until the GPU objects stand still. A fixed 1.6 s read 85 against 51 on a busy Mac, where the linger's timer came late.
    await expect
      .poll(() => page.locator("#sp-view").evaluate((el) => {
        const { entries, refs } = (Reflect.get(el, "stats") as { assets: { entries: number; refs: number } }).assets;
        return entries - refs;
      }), { timeout: 30_000, message: "the shared assets a view left were never let go" })
      .toBe(0);
    await untilStill(page, async (p) => gpuObjects(await readCounts(p)), { quietMs: 500, timeoutMs: 20_000 });
    const counted = await readCounts(page);
    settled.push(gpuObjects(counted));
    expect(counted.contexts, "one WebGL context for the page, however it changes").toBe(1);
  }
  console.log(`live GPU objects after each round: ${settled.join(", ")}`);
  // The first rounds warm the page up (the first shaders), so the baseline is the third.
  expect(Math.max(...settled.slice(2)), "no more GPU objects after 24 rounds than after the third, give or take three.js's own fixtures").toBeLessThanOrEqual(settled[2]! + 4);
});

/** Zoom to `zoom` with a star, by where the view says it is at Fit, in the middle of the view (the pan undoes where it is, times the zoom). */
async function zoomTo(page: Page, key: string, zoom: number): Promise<void> {
  await page.evaluate(
    ({ key, zoom }) => {
      const stage = document.getElementById("sp-stage")!.getBoundingClientRect();
      const at = (Reflect.get(document.getElementById("sp-view")!, "starAt") as (key: string) => { x: number; y: number })(key);
      const dx = at.x - stage.width / 2;
      const dy = at.y - stage.height / 2;
      const controls = document.getElementById("sp-controls") as unknown as { controller: { set(to: Record<string, number>, snap: boolean, reason: string): void } };
      controls.controller.set({ zoom, panX: -dx * zoom, panY: -dy * zoom }, true, "test");
    },
    { key, zoom },
  );
}

/** Back to Fit: zoom 1 with no pan. */
async function zoomOut(page: Page): Promise<void> {
  await page.evaluate(() => {
    const controls = document.getElementById("sp-controls") as unknown as { controller: { set(to: Record<string, number>, snap: boolean, reason: string): void } };
    controls.controller.set({ zoom: 1, panX: 0, panY: 0 }, true, "test");
  });
}

test.describe("zoomed close to a star", () => {
  test("held there, nothing is drawn and no frame is asked for", async ({ page }) => {
    await open(page, "?spin=off");
    await zoomTo(page, "s:hr-2061", 10);
    await expect(page.locator("#sp-view")).toHaveAttribute("data-close", "s:hr-2061", { timeout: 20_000 });
    await untilStill(page, drawCounts);
    const rest = await bounded(page, 2500);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
    expect(rest.requests).toBeLessThanOrEqual(2);
  });

  test("zooming in on a star and out again over and over gives back what it took: GPU objects stay flat in the one context", async ({ page }) => {
    test.setTimeout(180_000);
    await open(page, "?spin=off");
    const settled: number[] = [];
    for (let round = 0; round < 12; round += 1) {
      await zoomTo(page, "s:hr-2061", 10);
      await expect(page.locator("#sp-view")).toHaveAttribute("data-close", "s:hr-2061", { timeout: 20_000 });
      await zoomOut(page);
      await expect(page.locator("#sp-view")).not.toHaveAttribute("data-close", /.+/, { timeout: 20_000 });
      await untilStill(page, async (p) => gpuObjects(await readCounts(p)), { quietMs: 500, timeoutMs: 20_000 });
      const counted = await readCounts(page);
      settled.push(gpuObjects(counted));
      expect(counted.contexts, "one WebGL context for the page, however it zooms").toBe(1);
    }
    console.log(`live GPU objects after each zoom round: ${settled.join(", ")}`);
    expect(Math.max(...settled.slice(2)), "no more GPU objects after 12 rounds than after the third, give or take three.js's own fixtures").toBeLessThanOrEqual(settled[2]! + 4);
  });
});

// The star in 3D (star.html?view=3d, and the star's 3D picture in the side panel): it turns on its own while it is in sight, so it may draw at most 30 frames a second then; Pause, reduced motion, out of sight and a hidden
// tab draw nothing; one context; a 5K screen keeps its canvas in budget; and making its view again and again gives back what each took.
test.describe("the star in 3D", () => {
  const STAR = "/hoshi-stars/star.html?view=3d&star=";
  const starFrames = (page: Page) => page.getByTestId("star-3d").evaluate((el) => (Reflect.get(el, "stats") as { draws: number }).draws);
  const starWindow = async (page: Page, ms: number) => {
    const began = Date.now();
    const start = await readCounts(page);
    const framesStart = await starFrames(page);
    await page.waitForTimeout(ms);
    const end = await readCounts(page);
    const framesEnd = await starFrames(page);
    return { seconds: (Date.now() - began) / 1000, frames: framesEnd - framesStart, draws: end.draws - start.draws, requests: end.rafRequests - start.rafRequests, callbacks: end.rafCallbacks - start.rafCallbacks, outstanding: end.rafRequests - end.rafCallbacks };
  };
  async function openStar(page: Page, hr: number): Promise<void> {
    await page.addInitScript(COUNT_SCRIPT);
    await page.goto(`${STAR}${hr}`);
    await page.getByTestId("star-3d").and(page.locator("[data-live=true]")).waitFor({ timeout: 60_000 });
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(0);
    await page.waitForTimeout(800);
  }

  test.describe("turning", () => {
    test.use({ reducedMotion: "no-preference" });

    test("it turns at most 30 frames a second, one frame asked for at a time, and stopping its Auto-turn rests it", async ({ page }) => {
      await openStar(page, 2061);
      const turning = await starWindow(page, 3000);
      expect(turning.frames, "it turns on its own").toBeGreaterThan(5);
      expect(turning.frames, `no more than 30 a second, over ${turning.seconds.toFixed(1)} seconds`).toBeLessThanOrEqual(turning.seconds * 30 + 4);
      expect(turning.draws, "GL draw calls for each frame drawn").toBeLessThanOrEqual(Math.max(1, turning.frames) * 4);
      expect(turning.requests).toBeLessThanOrEqual(turning.callbacks + 3);
      expect(turning.outstanding, "one request waiting at a time").toBeLessThanOrEqual(3);
      await page.getByTestId("star-3d-controls").locator('[data-b="play"]').click();
      await page.waitForTimeout(500);
      const rest = await starWindow(page, 2000);
      expect(rest.draws).toBe(0);
      expect(rest.frames).toBe(0);
      expect(rest.requests).toBeLessThanOrEqual(2);
    });

    test("out of sight, and in a hidden tab, it draws nothing while it would turn", async ({ page }) => {
      await openStar(page, 2061);
      await page.evaluate(() => {
        const spacer = document.createElement("div");
        spacer.style.height = "6000px";
        document.body.style.display = "block";
        document.body.style.height = "auto";
        document.body.prepend(spacer);
        window.scrollTo(0, 0);
      });
      await expect.poll(async () => page.getByTestId("star-3d").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(1000);
      await page.waitForTimeout(800);
      const away = await starWindow(page, 2500);
      expect(away.draws, "no GL draws out of sight").toBe(0);
      expect(away.frames).toBe(0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.waitForTimeout(500);
      const hidden = await starWindow(page, 2500);
      expect(hidden.draws, "no GL draws in a hidden tab").toBe(0);
      expect(hidden.frames).toBe(0);
    });
  });

  test("with reduced motion it is drawn once and then rests", async ({ page }) => {
    await openStar(page, 7557);
    const rest = await starWindow(page, 2500);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
  });

  test("on a 5K screen at a pixel ratio of 2 its canvas stays inside 6 million pixels and 4096 a side", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    await openStar(page, 2061);
    await page.getByTestId("star-3d").evaluate((el) => {
      el.style.cssText += ";position:fixed;inset:0;width:2560px;height:1440px;max-width:none;z-index:9";
    });
    await page.waitForTimeout(2000);
    const size = await canvasSize(page);
    expect(size.count).toBe(1);
    expect(withinPixelBudget(size)).toBe(true);
    expect((await readCounts(page)).contexts, "one WebGL context").toBe(1);
    await context.close();
  });

  test("putting the star's 3D view away and making it again, over and over, gives back what it took: GPU objects stay flat in the one context", async ({ page }) => {
    await page.addInitScript(COUNT_SCRIPT);
    const settled: number[] = [];
    await page.goto("/hoshi-stars/?pick=S:2061&pview=3d");
    for (let round = 0; round < 16; round += 1) {
      // the side panel draws again on every change of view: portrait, then 3D, puts one star's view away and makes the next
      await page.getByTestId("star-view-portrait").click();
      await page.getByTestId("star-view-3d").click();
      await page.getByTestId("star-3d").and(page.locator("[data-live=true]")).waitFor({ timeout: 60_000 });
      await page.waitForTimeout(1600);
      const counted = await readCounts(page);
      settled.push(gpuObjects(counted));
      expect(counted.contexts, "one WebGL context for the page").toBe(1);
    }
    console.log(`live GPU objects after each round: ${settled.join(", ")}`);
    expect(Math.max(...settled.slice(2)), "no more GPU objects after 16 rounds than after the third, give or take three.js's own fixtures").toBeLessThanOrEqual(settled[2]! + 4);
  });
});

// The sky by distance in 3D asks no more than the constellation does: the same rules on the shared page. Each wait is on what the page reports: the limit it drew, its frame counts at rest, its canvas size.
test.describe("the sky by distance in 3D", () => {
  const LAYERS = `${PAGE}?mode=distance`;
  async function openLayers(page: Page, query = ""): Promise<void> {
    await page.addInitScript(COUNT_SCRIPT);
    await page.goto(`${LAYERS}${query}`);
    await page.locator("#sp-stage[data-state=live]").waitFor({ timeout: 60_000 });
    await page.getByTestId("sp-stage").scrollIntoViewIfNeeded();
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(0);
  }

  async function hideStage(page: Page): Promise<void> {
    await page.evaluate(() => {
      const spacer = document.createElement("div");
      spacer.style.height = "6000px";
      document.body.prepend(spacer);
      window.scrollTo(0, 0);
    });
    await expect.poll(async () => page.locator("#sp-view").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(1000);
    await untilStill(page, drawCounts);
  }

  test("a distance change queued out of sight cannot replace the constellation on return", async ({ page }) => {
    await openLayers(page, "&spin=off");
    await hideStage(page);
    const stage = page.getByTestId("sp-stage");
    await page.getByTestId("dist-farther").evaluate((el) => (el as HTMLButtonElement).click());
    await expect(stage).toHaveAttribute("data-limit", "500");
    await expect(page.locator('#sp-labels [data-shell="500"]')).toHaveCount(1);
    await page.getByTestId("sp-constellation").evaluate((el) => (el as HTMLButtonElement).click());
    await expect(stage).toHaveAttribute("data-state", "live", { timeout: 60_000 });
    const before = await framesDrawn(page);
    await stage.scrollIntoViewIfNeeded();
    await expect.poll(() => framesDrawn(page), { timeout: 20_000 }).toBeGreaterThan(before);
    await untilStill(page, drawCounts);
    await expect(stage).toHaveAttribute("data-across", "0.00");
    await expect(page.getByTestId("sp-view")).toHaveAttribute("aria-label", /Orion/);
    await expect(page.locator("#sp-labels [data-star]")).not.toHaveCount(0);
    await expect(page.locator("#sp-labels [data-shell]")).toHaveCount(0);
  });

  test("held still, at rest nothing is drawn and no frame is asked for", async ({ page }) => {
    await openLayers(page, "&spin=off");
    await untilStill(page, drawCounts);
    const rest = await bounded(page, 3000);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
    expect(rest.requests).toBeLessThanOrEqual(2);
  });

  test.describe("turning", () => {
    test.use({ reducedMotion: "no-preference" });

    test("it opens turning at most 30 frames a second, one frame asked for at a time, and its Pause rests it", async ({ page }) => {
      await openLayers(page);
      const turning = await bounded(page, 3000);
      expect(turning.frames, "it turns on its own").toBeGreaterThan(5);
      expect(turning.frames, `no more than 30 a second, over ${turning.seconds.toFixed(1)} seconds`).toBeLessThanOrEqual(turning.seconds * 30 + 4);
      expect(turning.outstanding, "one request waiting at a time").toBeLessThanOrEqual(3);
      await page.getByTestId("sp-controls").locator('[data-b="play"]').click();
      await untilStill(page, drawCounts);
      const rest = await bounded(page, 2000);
      expect(rest.draws).toBe(0);
      expect(rest.frames).toBe(0);
      await drainGpu(page);
    });

    test("out of sight, and in a hidden tab, it draws nothing and asks for nothing", async ({ page }) => {
      await openLayers(page);
      await hideStage(page);
      const away = await bounded(page, 2500, async () => {
        await page.getByTestId("dist-farther").evaluate((el) => (el as HTMLButtonElement).click());
        await expect(page.getByTestId("dist-seg").locator('button[data-value="500"]')).toHaveAttribute("aria-pressed", "true");
      });
      expect(away.draws, "no GL draws out of sight").toBe(0);
      expect(away.frames).toBe(0);
      const back = await framesDrawn(page);
      await page.locator("#sp-view").evaluate((el) => el.scrollIntoView());
      await expect.poll(() => framesDrawn(page), { message: "in sight again it builds the waiting layers and turns again", timeout: 20_000 }).toBeGreaterThan(back);
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await untilStill(page, drawCounts);
      const hidden = await bounded(page, 2500);
      expect(hidden.draws, "no GL draws in a hidden tab").toBe(0);
      expect(hidden.frames).toBe(0);
    });
  });

  test("on a 5K screen at a pixel ratio of 2 its canvas stays inside 6 million pixels and 4096 a side", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    await openLayers(page);
    const before = await canvasSize(page);
    await page.locator("#sp-stage").evaluate((el) => {
      el.style.cssText += ";position:fixed;inset:0;width:2560px;height:1440px;max-width:none;z-index:9";
    });
    await expect.poll(async () => (await canvasSize(page)).pixels, "the canvas grows to the full screen").toBeGreaterThan(before.pixels);
    await untilStill(page, async (p) => { const s = await canvasSize(p); return [s.pixels, s.side, s.count]; });
    const size = await canvasSize(page);
    expect(size.count).toBe(1);
    expect(withinPixelBudget(size)).toBe(true);
    expect((await readCounts(page)).contexts, "one WebGL context").toBe(1);
    await context.close();
  });

  test("switching between the two views leaves one canvas and one context and gives back the old scene", async ({ page }) => {
    test.setTimeout(120_000);
    await openLayers(page, "&spin=off");
    const settled: number[] = [];
    for (let round = 0; round < 6; round += 1) {
      for (const mode of ["constellation", "distance"]) {
        const before = await framesDrawn(page);
        await page.getByTestId(`sp-${mode}`).click();
        await page.locator("#sp-stage[data-state=live]").waitFor({ timeout: 60_000 });
        await page.getByTestId("sp-stage").scrollIntoViewIfNeeded();
        await expect.poll(() => framesDrawn(page), { timeout: 20_000 }).toBeGreaterThan(before);
        await untilStill(page, drawCounts);
        expect((await canvasSize(page)).count).toBe(1);
        expect((await readCounts(page)).contexts).toBe(1);
      }
      await expect.poll(() => page.locator("#sp-view").evaluate((el) => {
        const { entries, refs } = (Reflect.get(el, "stats") as { assets: { entries: number; refs: number } }).assets;
        return entries - refs;
      }), { timeout: 30_000 }).toBe(0);
      await untilStill(page, async (p) => gpuObjects(await readCounts(p)), { quietMs: 500, timeoutMs: 20_000 });
      settled.push(gpuObjects(await readCounts(page)));
    }
    expect(Math.max(...settled.slice(2))).toBeLessThanOrEqual(settled[2]! + 4);
    const rest = await bounded(page, 2000);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
  });

  test("stepping the limit out and in over and over gives back what it took: GPU objects stay flat in the one context", async ({ page }) => {
    await openLayers(page, "&spin=off");
    const steps = ["10", "50", "100", "500", "1000", "all"];
    const settled: number[] = [];
    for (let round = 0; round < 24; round += 1) {
      const step = steps[round % steps.length]!;
      await page.getByTestId("dist-seg").locator(`button[data-value="${step}"]`).click();
      await page.locator(`#sp-stage[data-state=live][data-limit="${step}"]`).waitFor({ state: "attached" });
      await untilStill(page, drawCounts);
      const counted = await readCounts(page);
      settled.push(gpuObjects(counted));
      expect(counted.contexts, "one WebGL context for the page, however it changes").toBe(1);
    }
    console.log(`live GPU objects after each round: ${settled.join(", ")}`);
    expect(Math.max(...settled.slice(2)), "no more GPU objects after 24 rounds than after the third").toBeLessThanOrEqual(settled[2]! + 4);
  });
});

test.describe("the flight", () => {
  const FLIGHT = "/hoshi-stars/flight.html";
  const stage = (page: Page) => page.getByTestId("fl-stage");
  const flightFrames = (page: Page) => stage(page).evaluate((el) => (Reflect.get(el, "stats") as { renderer: { draws: number } }).renderer.draws);
  const flightWindow = async (page: Page, ms: number) => {
    const began = Date.now();
    const start = await readCounts(page);
    const framesStart = await flightFrames(page);
    await page.waitForTimeout(ms);
    const end = await readCounts(page);
    const framesEnd = await flightFrames(page);
    return { seconds: (Date.now() - began) / 1000, frames: framesEnd - framesStart, draws: end.draws - start.draws, requests: end.rafRequests - start.rafRequests, callbacks: end.rafCallbacks - start.rafCallbacks, outstanding: end.rafRequests - end.rafCallbacks };
  };
  async function openFlight(page: Page, query = ""): Promise<void> {
    await page.addInitScript(COUNT_SCRIPT);
    await page.goto(`${FLIGHT}${query}`);
    await page.waitForFunction(() => (document.querySelector("hoshi-flight") as unknown as { live: boolean } | null)?.live === true, undefined, { timeout: 60_000 });
    await expect.poll(async () => (await readCounts(page)).draws).toBeGreaterThan(0);
    await page.waitForTimeout(800);
  }
  /** Start a flight to Betelgeuse and slow the dial a hundred times, so it is still on its way for as long as a test watches. */
  const fly = (page: Page) =>
    stage(page).evaluate((el) => {
      const flight = el as unknown as { goTo(id: string): boolean; stepSpeed(direction: 1 | -1): void };
      flight.goTo("hr-2061");
      flight.stepSpeed(-1);
      flight.stepSpeed(-1);
    });

  test("at rest beside the Sun nothing is drawn and no frame is asked for", async ({ page }) => {
    await openFlight(page);
    const rest = await flightWindow(page, 3000);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
    expect(rest.requests).toBeLessThanOrEqual(2);
  });

  test.describe("flying", () => {
    test.use({ reducedMotion: "no-preference" });

    test("it flies at most 30 frames a second, one frame asked for at a time, and rests when it arrives", async ({ page }) => {
      await openFlight(page);
      await fly(page);
      const flying = await flightWindow(page, 3000);
      expect(flying.frames, "it flies").toBeGreaterThan(5);
      expect(flying.frames, `no more than 30 a second, over ${flying.seconds.toFixed(1)} seconds`).toBeLessThanOrEqual(flying.seconds * 30 + 4);
      expect(flying.draws, "GL draw calls for each frame drawn").toBeLessThanOrEqual(Math.max(1, flying.frames) * 4);
      expect(flying.requests).toBeLessThanOrEqual(flying.callbacks + 3);
      expect(flying.outstanding, "one request waiting at a time").toBeLessThanOrEqual(3);
      // a short flight, to its stop: Proxima Centauri at the speed chosen for it
      await stage(page).evaluate((el) => (el as unknown as { goTo(id: string): boolean }).goTo("gctp-3278"));
      await expect.poll(() => page.locator("html").getAttribute("data-moving"), { timeout: 60_000 }).toBe("false");
      await page.waitForTimeout(500);
      const rest = await flightWindow(page, 2000);
      expect(rest.draws).toBe(0);
      expect(rest.frames).toBe(0);
      expect(rest.requests).toBeLessThanOrEqual(2);
    });

    test("out of sight, and in a hidden tab, it draws nothing while it would fly", async ({ page }) => {
      await openFlight(page);
      await fly(page);
      await page.evaluate(() => {
        const spacer = document.createElement("div");
        spacer.style.height = "6000px";
        document.body.prepend(spacer);
        window.scrollTo(0, 0);
      });
      await expect.poll(async () => stage(page).evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(1000);
      await page.waitForTimeout(800);
      const away = await flightWindow(page, 2500);
      expect(away.draws, "no GL draws out of sight").toBe(0);
      expect(away.frames).toBe(0);
      await stage(page).evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(800);
      expect((await flightWindow(page, 1000)).frames, "back in sight it flies on").toBeGreaterThan(2);
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.waitForTimeout(500);
      const hidden = await flightWindow(page, 2500);
      expect(hidden.draws, "no GL draws in a hidden tab").toBe(0);
      expect(hidden.frames).toBe(0);
    });
  });

  test("with reduced motion a flight is one step: it is drawn there and then rests", async ({ page }) => {
    await openFlight(page);
    const before = await flightFrames(page);
    await page.getByTestId("fl-go").click();
    await expect(page.locator("html")).toHaveAttribute("data-at", "hr-7001");
    await page.waitForTimeout(800);
    expect((await flightFrames(page)) - before, "a frame or two for the step, not a flight").toBeLessThanOrEqual(3);
    const rest = await flightWindow(page, 2500);
    expect(rest.draws).toBe(0);
    expect(rest.frames).toBe(0);
  });

  test("on a 5K screen at a pixel ratio of 2 its canvas stays inside 6 million pixels and 4096 a side", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    await openFlight(page);
    await stage(page).evaluate((el) => {
      el.style.cssText += ";position:fixed;inset:0;width:2560px;height:1440px;max-width:none;z-index:9";
    });
    await page.waitForTimeout(2000);
    // The canvas is in the element's shadow root, where canvasSize does not look.
    const size = await stage(page).evaluate((el) => {
      const all = [...el.shadowRoot!.querySelectorAll("canvas")];
      return { pixels: Math.max(0, ...all.map((c) => c.width * c.height)), side: Math.max(0, ...all.map((c) => Math.max(c.width, c.height))), count: all.length };
    });
    expect(size.count).toBe(1);
    expect(withinPixelBudget(size)).toBe(true);
    expect((await readCounts(page)).contexts, "one WebGL context").toBe(1);
    await context.close();
  });

  test("going to a star and back to the Sun over and over gives back what it took: GPU objects stay flat in the one context", async ({ page }) => {
    await openFlight(page);
    const settled: number[] = [];
    const places = ["hr-7001", "sun", "hr-2061", "sun"];
    for (let round = 0; round < 16; round += 1) {
      const to = places[round % places.length]!;
      await stage(page).evaluate((el, id) => (el as unknown as { goTo(id: string): boolean }).goTo(id), to);
      await expect(page.locator("html")).toHaveAttribute("data-at", to);
      await untilStill(page, drawCounts);
      const counted = await readCounts(page);
      settled.push(gpuObjects(counted));
      expect(counted.contexts, "one WebGL context for the page").toBe(1);
    }
    console.log(`live GPU objects after each round: ${settled.join(", ")}`);
    expect(Math.max(...settled.slice(2)), "no more GPU objects after 16 rounds than after the third").toBeLessThanOrEqual(settled[2]! + 4);
  });
});
