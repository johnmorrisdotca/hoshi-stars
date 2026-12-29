import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const views = [
  { name: "sky chart", path: "?lang=en", ready: "#chart circle" },
  { name: "Explore tab", path: "?lang=en#explore", ready: ".site-pages a" },
  { name: "Use it tab", path: "?lang=en#use", ready: "kazoku-embed-panel" },
  { name: "Milky Way planner", path: "milky-way.html?lang=en", ready: "#mw-core" },
  { name: "whole-sky map", path: "whole-sky.html?lang=en", ready: "#ws-sky a.c" },
  { name: "constellation gallery", path: "constellations.html?lang=ja", ready: "#gl-grid a" },
];

for (const view of views) {
  test(`${view.name} has no untracked axe violations`, async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== "chromium", "The accessibility checks cover both layouts in Chromium.");
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(`/hoshi-stars/${view.path}`);
    await expect(page.locator(view.ready).first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const { violations } = await new AxeBuilder({ page }).analyze();
    const findings = [];
    for (const { id, nodes } of violations) {
      for (const { target, failureSummary } of nodes) {
        // Shared components are fixed in Kazoku UI. Keep checking all other colour pairs and ARIA targets.
        if (id === "color-contrast" && failureSummary?.includes("foreground color: #6b6f68, background color: #f4efe4,")) {
          if (!testInfo.annotations.some(({ type }) => type === "KAZOKU-UI-180")) {
            testInfo.annotations.push({ type: "KAZOKU-UI-180", description: "Shared light text measures 4.46:1." });
          }
        } else if (id === "aria-prohibited-attr" && JSON.stringify(target) === '[["#embed-panel",".preview"]]' && failureSummary?.includes('aria-label attribute cannot be used on "div" elements with no valid role attribute')) {
          testInfo.annotations.push({ type: "KAZOKU-UI-184", description: "The shared embed preview has an accessible name without a role that permits it." });
        } else {
          findings.push({ rule: id, target, failureSummary });
        }
      }
    }
    expect(findings).toEqual([]);
  });
}
