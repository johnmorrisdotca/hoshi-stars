// The life of a star page: a Hertzsprung-Russell diagram of the graded stars. It draws its dots once, the axes switch between colour with brightness and temperature with luminosity, a click or Enter picks a star
// and its card links to the sky map, the address keeps the axes and the pick, the two lives list their examples, and it reads in Japanese and fits a phone.
import { expect, test, type Page } from "@playwright/test";

const PAGE = "/hoshi-stars/life.html";
const param = (page: Page, name: string): string | null => new URL(page.url()).searchParams.get(name);
const dots = (page: Page) => page.locator('[data-testid="hr-dots"] circle[data-hr]');
const SIRIUS = "2491";

test("the diagram draws the graded stars as dots, with the Sun as a reference, and a count that matches", async ({ page }) => {
  await page.goto(PAGE);
  const n = await dots(page).count();
  expect(n).toBeGreaterThan(450);
  await expect(page.getByTestId("hr-count")).toContainText(`${n} stars drawn`);
  await expect(page.getByTestId("hr-sun")).toHaveCount(1);
  await expect(page.getByTestId("hr-card")).toContainText("Click a dot");
});

test("clicking a named star picks it, rings it, fills its card and keeps it, with the axes, in the address", async ({ page }) => {
  await page.goto(PAGE);
  // a dot is 3 pixels across and its neighbours overlap it, so the click is sent to the dot itself
  await page.locator(`[data-testid="hr-dots"] circle[data-hr="${SIRIUS}"]`).dispatchEvent("click");
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Sirius");
  await expect(page.getByTestId("hr-card")).toContainText("A1Vm");
  await expect(page.getByTestId("hr-ring")).not.toHaveAttribute("display", "none");
  await expect.poll(() => param(page, "star")).toBe(SIRIUS);
  expect(param(page, "axes")).toBeNull();
  await page.locator('#axes button[data-value="physical"]').click();
  await expect.poll(() => param(page, "axes")).toBe("physical");
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Sirius");
  // the same state from the address alone
  await page.goto(`${PAGE}?axes=physical&star=${SIRIUS}`);
  await expect(page.locator('#axes button[aria-pressed="true"]')).toHaveAttribute("data-value", "physical");
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Sirius");
  await expect(page.getByTestId("hr-ring")).not.toHaveAttribute("display", "none");
  await expect(page.locator("#hr-chart svg")).toHaveAttribute("aria-label", /Temperature in kelvin/);
});

test("the card links to the star on the sky map, and the map opens on it", async ({ page }) => {
  await page.goto(`${PAGE}?star=${SIRIUS}`);
  const link = page.getByTestId("hr-map");
  await expect(link).toHaveAttribute("href", /index\.html\?pick=S:2491&ra=101\.\d+&dec=-16\.\d+&zoom=6/);
  await link.click();
  await expect.poll(() => param(page, "pick")).toBe(`S:${SIRIUS}`);
  await expect(page.locator("#picked")).toContainText("Sirius");
});

test("the axes change the drawing, and the stars that fall off one view are said", async ({ page }) => {
  await page.goto(PAGE);
  const sirius = page.locator(`[data-testid="hr-dots"] circle[data-hr="${SIRIUS}"]`);
  const colour = [await sirius.getAttribute("cx"), await sirius.getAttribute("cy")];
  await page.locator('#axes button[data-value="physical"]').click();
  await expect(page.getByTestId("hr-count")).toContainText("temperature and luminosity");
  expect([await sirius.getAttribute("cx"), await sirius.getAttribute("cy")]).not.toEqual(colour);
  await page.locator('#shows button[data-value="named"]').click();
  await expect.poll(() => param(page, "show")).toBe("named");
  const named = await dots(page).count();
  expect(named).toBeGreaterThan(20);
  expect(named).toBeLessThan(250);
  await page.locator('#shows button[data-value="a"]').click();
  await expect.poll(() => param(page, "show")).toBe("a");
  const grade = await dots(page).count();
  expect(grade).toBeGreaterThan(30);
  expect(grade).toBeLessThan(150);
});

test("the dots lie where the physics puts them, on both pairs of axes: hot on the left, bright above, the Sun between Sirius and Betelgeuse", async ({ page }) => {
  await page.goto(PAGE);
  const place = async (selector: string): Promise<{ x: number; y: number }> => {
    const node = page.locator(selector);
    const tag = await node.evaluate((n) => n.tagName);
    if (tag === "circle") return { x: Number(await node.getAttribute("cx")), y: Number(await node.getAttribute("cy")) };
    return node.evaluate((n) => {
      const box = (n as SVGGraphicsElement).getBBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
  };
  for (const axes of ["colour", "physical"] as const) {
    if (axes === "physical") await page.locator('#axes button[data-value="physical"]').click();
    await expect(page.locator("#axes button[aria-pressed=\"true\"]")).toHaveAttribute("data-value", axes);
    const sun = await place('[data-testid="hr-sun"]');
    const sirius = await place(`[data-testid="hr-dots"] circle[data-hr="${SIRIUS}"]`);
    const betelgeuse = await place('[data-testid="hr-dots"] circle[data-hr="2061"]');
    // Sirius is hotter (further left) and brighter (higher, so a smaller y) than the Sun; Betelgeuse is cooler (right) and brighter than the Sun
    expect(sirius.x).toBeLessThan(sun.x);
    expect(sirius.y).toBeLessThan(sun.y);
    expect(betelgeuse.x).toBeGreaterThan(sun.x);
    expect(betelgeuse.y).toBeLessThan(sun.y);
    // the Adhara point is not drawn: its parallax is a rounded 1 mas
    await expect(page.locator('[data-testid="hr-dots"] circle[data-hr="2618"]')).toHaveCount(0);
  }
});

test("a tap near a dot picks a dot, and a star left off the diagram says so", async ({ page }) => {
  await page.goto(PAGE);
  const target = page.locator(`[data-testid="hr-dots"] circle[data-hr="${SIRIUS}"]`);
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  // six pixels to the side of the dot, where nothing is drawn under the finger
  await page.mouse.click(box.x + box.width / 2 + 6, box.y + box.height / 2);
  await expect.poll(() => param(page, "star")).not.toBeNull();
  // Adhara's rounded 1 mas parallax now grades it C, so the finder (the graded stars) no longer reaches it (MODULES-1221): a B star that the A-only filter leaves off is the example
  await page.locator('#shows button[data-value="a"]').click();
  await expect.poll(() => param(page, "show")).toBe("a");
  await page.getByTestId("hr-find").fill("Betelgeuse");
  await page.getByTestId("hr-find").press("Enter");
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Betelgeuse");
  await expect(page.getByTestId("hr-card")).toContainText("not drawn here");
  await expect(page.getByTestId("hr-ring")).toHaveAttribute("display", "none");
});

test("the dots are reached by keyboard: Tab to the diagram, arrows between dots, Enter to pick; and a star is found by name", async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-testid="hr-dots"]').focus();
  await page.keyboard.press("ArrowRight");
  const first = await page.evaluate(() => document.activeElement?.getAttribute("data-hr"));
  expect(first).not.toBeNull();
  await page.keyboard.press("ArrowRight");
  const second = await page.evaluate(() => document.activeElement?.getAttribute("data-hr"));
  expect(second).not.toBe(first);
  await page.keyboard.press("Enter");
  await expect.poll(() => param(page, "star")).toBe(second);
  await page.getByTestId("hr-find").fill("Betelgeuse");
  await page.getByTestId("hr-find").press("Enter");
  await page.getByTestId("hr-find").blur();
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Betelgeuse");
  await page.getByTestId("hr-find").fill("Nowhere");
  await page.getByTestId("hr-find").blur();
  await expect(page.locator("#hr-found")).toContainText("No star of that name");
});

test("the two lives name their examples: stars pick on the diagram and objects open on the sky map", async ({ page }) => {
  await page.goto(PAGE);
  const lives = page.getByTestId("hr-lives");
  await expect(lives.locator("[data-stage]")).toHaveCount(12);
  await expect(lives.locator("[data-stage] svg")).toHaveCount(12);
  await lives.locator('[data-stage="giant"] button').click();
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Aldebaran");
  await lives.locator('[data-stage="supergiant"] button').click();
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("Betelgeuse");
  await lives.locator('[data-stage="main"] button[data-pick="0"]').click();
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("The Sun");
  await expect.poll(() => param(page, "star")).toBe("sun");
  await expect(lives.locator('[data-stage="planetary"] a')).toHaveAttribute("href", /pick=D:M57/);
  await expect(lives.locator('[data-stage="supernova"] a')).toHaveAttribute("href", /pick=D:M1&/);
  await expect(lives.locator('[data-stage="nebula"] a')).toHaveAttribute("href", /pick=D:M42&/);
  await expect(lives.locator('[data-stage="neutron"] a')).toHaveAttribute("href", /pick=D:M1&/);
  await expect(lives.locator('[data-stage="hole"] a')).toHaveAttribute("href", /pick=B:cygnus-x-1&/);
  await expect(lives.locator('[data-stage="giant"]')).toContainText("44 times");
  await lives.locator('[data-stage="hole"] a').click();
  await expect(page.locator("#picked h3")).toHaveText("Cygnus X-1");
  await expect(page.locator('#chart [data-hole="cygnus-x-1"] circle')).toHaveAttribute("stroke", "#ff7a59");
});

test("the young star and the white dwarf each open their own card and ring on the map", async ({ page }) => {
  for (const [stage, name] of [["ttauri", "T Tauri"], ["dwarf", "Sirius B"]] as const) {
    await page.goto(PAGE);
    await page.locator(`[data-stage="${stage}"] a`).click();
    await expect(page.locator("#picked h3")).toHaveText(name);
    await expect(page.locator("#chart [data-example]")).toHaveAttribute("data-example", param(page, "pick")!);
    if (stage === "dwarf") await expect(page.locator("#picked")).toContainText("Sirius system");
    await page.getByTestId("from").selectOption("HR5459");
    await expect.poll(() => param(page, "pick")).toBeNull();
    await expect(page.locator("#chart [data-example]")).toHaveCount(0);
    await expect(page.locator("#picked")).toContainText("Tap the chart");
  }
});

test("an unknown nearby star opens the empty card", async ({ page }) => {
  await page.goto("/hoshi-stars/?pick=N:unknown");
  await expect.poll(() => param(page, "pick")).toBeNull();
  await expect(page.locator("#picked")).toContainText("Tap the chart");
  await expect(page.locator("#picked h3, #picked dl")).toHaveCount(0);
});

test("both paths fit the full catalogue view and the count accounts for all 5,080 stars", async ({ page }) => {
  await page.goto(`${PAGE}?axes=physical&show=all`);
  const n = await dots(page).count();
  await expect(page.getByTestId("hr-count")).toContainText(`${n} of 5080 stars drawn. ${5080 - n}`);
  const lines = page.locator("#hr-chart polyline[data-track]");
  await expect(lines).toHaveCount(2);
  await expect(lines.first()).toHaveAttribute("stroke-dasharray", "none");
  await expect(lines.last()).toHaveAttribute("stroke-dasharray", "8 5");
  await expect(lines.first()).toHaveAttribute("points", /^(\S+ ){5}\S+$/);
  await expect(lines.last()).toHaveAttribute("points", /^\S+ \S+$/);
});

test("play advances the star without replacing the dots and stops when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-11-10T08:59:00Z") });
  await page.clock.pauseAt(new Date("2026-11-10T09:00:00Z"));
  await page.goto(PAGE);
  const first = await dots(page).first().elementHandle();
  await page.locator("#hr-play").click();
  await page.clock.runFor(2400);
  await expect(page.locator("#hr-now")).toContainText("T Tauri");
  await expect(page.getByTestId("hr-marker")).toHaveAttribute("display", "inline");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#hr-play")).toBeHidden();
  await expect(page.locator(".hr-player")).not.toHaveClass(/playing/);
  await page.clock.runFor(2500);
  await expect(page.locator("#hr-now")).toContainText("T Tauri");
  const path = page.locator('polyline[data-track="average"]');
  const vertices = (await path.getAttribute("points"))!.split(" ");
  const checkMarker = async (index: number) => {
    const [x, y] = vertices[index]!.split(",").map(Number);
    const centre = await page.getByTestId("hr-marker").evaluate((ring) => {
      const transform = new DOMMatrix(getComputedStyle(ring).transform);
      return { x: transform.e, y: transform.f };
    });
    expect(centre.x).toBeCloseTo(x!, 2);
    expect(centre.y).toBeCloseTo(y!, 2);
  };
  await checkMarker(0);
  await page.locator("#hr-next").click();
  await expect(page.locator("#hr-now")).toContainText("main sequence");
  await checkMarker(1);
  await expect(page.locator("#hr-core")).toHaveAttribute("style", /scale\(0\.24\)/);
  expect(await first!.evaluate((dot) => dot.isConnected)).toBe(true);
});

test("the cutaway names visible layers and the exposed core shrinks to a white dwarf", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);
  const next = page.locator("#hr-next");
  const legend = page.locator("#hr-layers");
  await next.click();
  await expect(legend).toContainText(/\bred\b/i);
  await expect(legend).not.toContainText(/\b(white|gold)\b/i);
  for (let i = 0; i < 4; i++) await next.click();
  await expect(page.locator("#hr-now")).toContainText("planetary nebula");
  const core = page.locator("#hr-surface");
  const before = (await core.boundingBox())!.width;
  await next.click();
  await expect(page.locator("#hr-now")).toContainText("white dwarf");
  const after = (await core.boundingBox())!.width;
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThan(before);
  await expect(page.locator("#hr-event ellipse")).toHaveCount(0);
  await page.locator("#hr-path").selectOption("neutron");
  await expect(legend).toContainText(/\bwhite\b/i);
  await expect(legend).toContainText(/\bgold\b/i);
  await expect(legend).not.toContainText(/\bred\b/i);
});

test("the massive star can be stepped to either ending without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);
  await expect(page.locator("#hr-play")).toBeHidden();
  for (const [path, end] of [["neutron", "A neutron star"], ["hole", "A black hole"]] as const) {
    await page.locator("#hr-path").selectOption(path);
    await expect(page.locator("#hr-now")).toContainText("hot main-sequence");
    await page.locator("#hr-next").click();
    await expect(page.locator("#hr-now")).toContainText("red supergiant");
    await page.locator("#hr-next").click();
    await expect(page.locator("#hr-now")).toContainText("supernova");
    await expect(page.getByTestId("hr-marker")).toHaveAttribute("display", "none");
    await page.locator("#hr-next").click();
    await expect(page.locator("#hr-now")).toContainText(end);
    await expect(page.locator("#hr-next")).toBeDisabled();
  }
});

test("Japanese words, and the page keeps to the width of a phone", async ({ page }) => {
  await page.goto(`${PAGE}?lang=ja&star=1457`);
  await expect(page.getByTestId("hr-card").locator("h2")).toHaveText("アルデバラン");
  await expect(page.locator("#hr-heading")).toContainText("星の一生");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  for (const button of await page.locator('#axes button, #shows button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(40);
});
