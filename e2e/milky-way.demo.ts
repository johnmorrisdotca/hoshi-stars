import { expect, test } from "@playwright/test";

const PAGE = "/hoshi-stars/milky-way.html";

test("the best view, the next morning and the full Moon use the chosen place and night", async ({ page, browserName }, info) => {
  await page.goto(`${PAGE}?lang=en`);
  const sky = page.locator("#mw-view");
  await expect(sky).toHaveAttribute("data-live", /true|false/, { timeout: 60_000 });
  await expect(page.locator("#mw-core")).toContainText("S 180°");
  for (const bar of ["up", "dark", "moon"]) expect((await page.locator(`#mw-${bar}`).boundingBox())!.width, `${bar} has the width of the timeline`).toBeGreaterThan(200);
  await expect(page.locator("#mw-moon-now")).toContainText("Below horizon");
  const slider = page.locator("#mw-minute");
  const best = await slider.inputValue();
  const clock = page.locator("#mw-clock");
  const bestTime = await clock.innerText();
  if (browserName === "chromium" && info.project.name === "chromium-desk") {
    await expect(sky).toHaveAttribute("data-live", "true");
    await sky.scrollIntoViewIfNeeded();
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await info.attach("Tokyo, June 15", { body: await page.locator(".mw-sky").screenshot(), contentType: "image/png" });
  }
  await slider.press("End");
  await expect(clock).toHaveText("2026-06-16 12:00");
  await expect(page.locator("#mw-lights g circle")).toHaveCount(0);
  await expect(page.locator('#mw-lights circle[fill="url(#moon-glow)"]')).toHaveCount(1);
  await page.locator("#mw-best").click();
  await expect(slider).toHaveValue(best);
  await expect(clock).toHaveText(bestTime);
  await expect(page.locator("#mw-lights g circle").first()).toBeAttached();
  await page.locator("#mw-date").fill("2026-06-29");
  await slider.fill("720");
  await expect(page.locator("#mw-moon-now")).toContainText(/(99|100)% lit/);
  await expect(page.locator("#mw-moon-now")).not.toContainText("Below horizon");
  await expect(page.locator('#mw-lights circle[fill="url(#moon-glow)"]')).toHaveCount(1);
  await page.locator("#mw-place").selectOption("reykjavik");
  await expect(page.locator("#mw-note")).toContainText("below the horizon");
  await expect(page.locator("#mw-best")).toBeHidden();
});

test("changing language with an empty offset keeps the warning visible", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PAGE}?lang=en`);
  await expect(page.locator("#mw-clock")).not.toBeEmpty();
  const offset = page.locator("#mw-offset");
  await offset.fill("");
  await offset.press("Tab");
  await expect(page.locator("#mw-error")).toBeVisible();
  await page.locator("kazoku-language-picker").getByRole("button").first().click();
  await page.getByText("日本語", { exact: true }).filter({ visible: true }).first().click();
  await expect(page.locator("#mw-error")).toHaveText("日付、緯度、経度、UTCとの時差を確認してください。");
  await expect(page.locator("#mw-plan")).toBeHidden();
  expect(errors).toEqual([]);
});

test("without a graphics context the Japanese page still draws the sky and accepts coordinates", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: unknown) {
      return kind.includes("webgl") ? null : Reflect.apply(get, this, [kind, options]);
    } as typeof get;
  });
  await page.goto(`${PAGE}?lang=ja`);
  await expect(page.locator("#mw-heading")).toHaveText("天の川の撮影プラン");
  await expect(page.locator("#mw-view")).toHaveAttribute("data-live", "false");
  await expect(page.locator("#mw-flat path").first()).toHaveAttribute("d", /^M/);
  await page.locator("#mw-lat").fill("91");
  await page.locator("#mw-lat").press("Tab");
  await expect(page.locator("#mw-error")).toBeVisible();
  await page.locator("#mw-lat").fill("-80");
  await page.locator("#mw-lat").press("Tab");
  await expect(page.locator("#mw-place")).toHaveValue("own");
  await expect(page.locator("#mw-up-times")).toHaveText("12:00–12:00");
  await expect(page.locator("#mw-lights circle").first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
