import { expect, type Page, test } from "@playwright/test";

const guide = "/hoshi-stars/docs/guides/sky-accuracy.html";
const japanese = "/hoshi-stars/docs/ja/guides/sky-accuracy.html";
const charts = (page: Page) => page.locator("#sky-comparison figure");

async function slide(page: Page, id: string, value: number): Promise<void> {
  const input = page.locator(id);
  await input.evaluate((range: HTMLInputElement, number) => {
    range.valueAsNumber = number;
  }, value);
  await input.dispatchEvent("input");
}

test("the same moment changes Perth's clock and the difference in rotation", async ({ page }) => {
  await page.goto(guide);
  const left = charts(page).first();
  const right = charts(page).last();
  const turn = page.locator("#turn");
  await expect(charts(page)).toHaveCount(2);
  await expect(left).toContainText("Sydney");
  await expect(right).toContainText("Perth");
  await expect(left).toContainText("22:00");
  await expect(right).toContainText("22:00");
  await expect(turn).toContainText("5.3°");
  await expect(turn).toContainText("30.1°");

  await page.locator("#comparison").selectOption("moment");
  await expect(right).toContainText("20:00");
  await expect(left).toContainText("22:00");
  await expect(turn).toContainText("35.4°");

  const july = await left.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await slide(page, "#date", 0);
  await expect(right).toContainText("19:00");
  await expect(turn).toContainText("45.1°");
  await expect(left).toContainText(/Sirius 4[67]\.\d°/);
  const january = await left.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  expect(january === july).toBe(false);
  await page.locator("#comparison").selectOption("local");
  await expect(turn).toContainText("9.8°");
  await expect(right).toContainText("22:00");

  await page.locator("#cities").selectOption("america");
  await expect(left).toContainText("New York");
  await expect(right).toContainText("Washington, DC");
  await expect(turn).toContainText("3.0°");
  await expect(left).toContainText("22:00");
  await expect(right).toContainText("22:00");
  await expect(turn).toContainText("0.0°");
  await page.locator("#comparison").selectOption("moment");
  await expect(page.locator("#comparison")).toHaveValue("moment");
  await expect(turn).toContainText("3.0°");
  await expect(left).toContainText("22:00");
  await expect(right).toContainText("22:00");
  await page.locator("#cities").selectOption("australia");
  await expect(right).toContainText("Perth");
  await expect(right).toContainText("19:00");
});

test("city lights hide stars and the daytime chart draws the Sun", async ({ page }) => {
  await page.goto(guide);
  const left = charts(page).first();
  const caption = left.locator("figcaption");
  await slide(page, "#date", 0);
  await expect(caption).toContainText("Sirius");
  const count = async () => Number((await caption.innerText()).match(/(\d+) stars/)?.[1]);
  const rural = await count();
  expect(rural).toBeGreaterThan(0);
  await page.locator("#brightness").selectOption("city");
  await expect.poll(count).toBeLessThan(rural);
  await slide(page, "#hour", 12);
  await expect(caption).toContainText("Day");
  await expect.poll(count).toBe(0);
  const sun = await left.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")!.getImageData(200, 180, 80, 80).data;
    return pixels.some((red, i) => i % 4 === 0 && red === 255 && pixels[i + 1] === 220 && pixels[i + 2] === 112);
  });
  expect(sun).toBe(true);
});

test("the Japanese guide compares both skies side by side at phone width", async ({ page }) => {
  await page.goto(japanese);
  await expect(charts(page)).toHaveCount(2);
  await expect(charts(page).first()).toContainText("シドニー");
  await expect(charts(page).last()).toContainText("パース");
  await page.getByLabel("時刻の合わせ方").selectOption({ label: "同じ瞬間" });
  await expect(charts(page).last()).toContainText("20:00");
  await expect(page.locator("#turn")).toContainText("35.4°");
  await slide(page, "#hour", 12);
  await expect(charts(page).first()).toContainText("昼");
  await expect(charts(page).first()).toContainText("星 0個");
  const [left, right] = await charts(page).evaluateAll((figures) => figures.map((figure) => figure.getBoundingClientRect().left));
  expect(right).toBeGreaterThan(left);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
