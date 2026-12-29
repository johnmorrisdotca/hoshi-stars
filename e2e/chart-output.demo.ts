import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

async function save(page: Page, format: "PNG" | "SVG"): Promise<Buffer> {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: `Save ${format}` }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe(`hoshi-stars.${format.toLowerCase()}`);
  return readFileSync((await file.path())!);
}

async function onlyRed(page: Page, png: Buffer): Promise<boolean> {
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let lit = false;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 1] || pixels[i + 2]) return false;
      if (pixels[i]) lit = true;
    }
    return lit;
  }, png.toString("base64"));
}

test("red night mode tints the chart and both downloads until switched off", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en");
  const chart = page.locator("#chart");
  await expect(chart.locator("text").first()).toBeAttached();
  const night = page.getByRole("button", { name: "Red night mode" });
  await expect(night).toHaveAttribute("aria-pressed", "false");
  await night.click();
  await expect(night).toHaveAttribute("aria-pressed", "true");
  expect(await onlyRed(page, await chart.screenshot())).toBe(true);
  expect(await onlyRed(page, await save(page, "PNG"))).toBe(true);
  const svg = (await save(page, "SVG")).toString("utf8");
  expect(svg).toContain('filter="url(#red-light)"');
  expect(svg).toContain("<feColorMatrix");
  expect(svg).toContain("<text");
  await night.click();
  await expect(night).toHaveAttribute("aria-pressed", "false");
  const normal = (await save(page, "SVG")).toString("utf8");
  expect(normal).toContain('fill="#0b1020"');
  expect(normal).not.toContain("red-light");
});

test("a saved galaxy has its picture and credit inside the SVG", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en&ra=202.47&dec=47.195&zoom=500&pick=D:M51");
  await expect(page.locator("#chart image[data-pic='M51']")).toHaveCount(1, { timeout: 20_000 });
  await page.locator("#red-night").click();
  const svg = (await save(page, "SVG")).toString("utf8");
  expect(svg).toContain('href="data:image/');
  expect(svg).not.toContain('href="blob:');
  expect(svg).toContain("Pictures:");
  expect(svg).toContain("Shown in red.");
  expect(svg).toContain("NOTICE.md");
});

for (const [paper, short, long] of [["a4", 210, 297], ["letter", 215.9, 279.4]] as const) {
  test(`${paper} prints one black and white chart with a grid and labels in night mode`, async ({ page, browserName }) => {
    await page.addInitScript(() => {
      window.print = () => { document.documentElement.setAttribute("data-printed", ""); };
    });
    await page.goto("/hoshi-stars/?lang=en&ra=84&dec=0&layers=none");
    await expect(page.locator("#chart circle").first()).toBeVisible();
    await page.locator("#red-night").click();
    await page.getByLabel("Paper").selectOption(paper);
    await page.getByRole("button", { name: "Print chart" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-printed", "");
    const sheet = page.locator(".kazoku-print-root .kazoku-sheet");
    await expect(sheet).toHaveAttribute("data-page", paper);
    await expect(sheet.locator(".kazoku-page")).toHaveCount(1);
    const chart = sheet.locator(".kazoku-body svg");
    await expect(chart.locator("rect").first()).toHaveAttribute("fill", "#fff");
    await expect(chart.locator("path[stroke='#000'][stroke-width='0.5']")).toHaveCount(2);
    await expect(chart.locator("circle[fill='#000']").first()).toBeAttached();
    await expect(chart.locator("text[fill='#000']").first()).toBeAttached();
    await expect(chart.locator("image, filter")).toHaveCount(0);
    await page.emulateMedia({ media: "print" });
    await expect(chart).toBeVisible();
    await expect(page.locator("#chart")).toBeHidden();
    if (browserName === "chromium") {
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      const boxes = [...pdf.toString("latin1").matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)];
      expect(boxes).toHaveLength(1);
      const sides = [Number(boxes[0]![1]), Number(boxes[0]![2])];
      expect(Math.abs(Math.min(...sides) - short * 72 / 25.4)).toBeLessThan(1.5);
      expect(Math.abs(Math.max(...sides) - long * 72 / 25.4)).toBeLessThan(1.5);
    }
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.emulateMedia({ media: "screen" });
    await expect(sheet).toHaveCount(0);
    await expect(page.locator("#red-night")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#chart text, #chart path[stroke='#25304f']")).toHaveCount(0);
  });
}

test("the chart controls follow the Japanese page", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=ja");
  await expect(page.getByRole("button", { name: "夜間の赤い表示" })).toBeVisible();
  await expect(page.getByRole("button", { name: "PNGで保存" })).toBeVisible();
  await expect(page.getByRole("button", { name: "SVGで保存" })).toBeVisible();
  await expect(page.getByLabel("用紙").locator("option[value='letter']")).toHaveText("レター");
  await expect(page.getByRole("button", { name: "星図を印刷" })).toBeVisible();
});
