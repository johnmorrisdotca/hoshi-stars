import { expect, test } from "@playwright/test";

test("the Orion chart and the whole-sky map keep their appearance", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desk" || process.platform !== "linux" || process.arch !== "x64", "Baselines use Chromium on the Linux x64 CI image.");
  await page.clock.setFixedTime(new Date("2026-01-15T21:00:00Z"));

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/hoshi-stars/?lang=en");
  await expect(page.locator("#chart text", { hasText: /^Orion$/ })).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.getByTestId("chart")).toHaveScreenshot("orion-dark.png", { animations: "disabled" });

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/hoshi-stars/whole-sky.html?lang=en");
  await expect(page.locator("#ws-sky a.c")).toHaveCount(88);
  await expect(page.locator("#ws-labels text").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.getByTestId("ws-box")).toHaveScreenshot("whole-sky-light.png", { animations: "disabled" });
});
