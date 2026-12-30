import { expect, test, type Page } from "@playwright/test";

async function slide(page: Page, id: string, value: number): Promise<void> {
  const input = page.locator(id);
  await input.evaluate((range: HTMLInputElement, number) => {
    range.valueAsNumber = number;
  }, value);
  await input.dispatchEvent("input");
}

test("the chart compares a dark sky, a city and twilight without changing the link", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en&layers=milky&mag=6");
  const stars = page.locator("#chart circle");
  const milky = page.locator('#chart [data-layer="milky"]');
  const ground = page.locator("#chart rect").first();
  await expect(stars.first()).toBeVisible();
  await expect(page.locator("#bortle-out")).toHaveText("Off");
  await expect(page.locator("#twilight")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#sun-altitude")).toBeHidden();
  await expect(page.locator("#twinkle")).toHaveCount(0);
  await expect(ground).toHaveAttribute("fill", "#0b1020");
  const original = await stars.count();
  const url = page.url();
  await slide(page, "#bortle", 4);
  await expect(milky).toHaveAttribute("opacity", "0.5");
  await slide(page, "#bortle", 9);
  await expect(page.locator("#bortle-out")).toHaveText("9 · City centre · to mag 3.5");
  await expect(milky).toHaveAttribute("opacity", "0");
  expect(await stars.count()).toBeLessThan(original);
  await slide(page, "#bortle", 0);
  await expect(stars).toHaveCount(original);
  await page.locator("#twilight").click();
  await expect(page.locator("#sun-altitude")).toBeVisible();
  await expect(ground).toHaveAttribute("fill", "url(#hoshi-twilight)");
  const sunset = await page.locator("#hoshi-twilight").innerHTML();
  await slide(page, "#sun-altitude", 12);
  await expect.poll(() => page.locator("#hoshi-twilight").innerHTML()).not.toBe(sunset);
  await page.locator("#twilight").click();
  await expect(ground).toHaveAttribute("fill", "#0b1020");
  await expect(stars).toHaveCount(original);
  expect(page.url()).toBe(url);
});

test("the count uses both the brightness and distance limits in a city sky", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en&layers=milky&mag=6&mlim=1");
  await expect(page.locator("#shown")).toHaveText("15 stars shown");
  await slide(page, "#bortle", 9);
  await expect(page.locator("#bortle-out")).toContainText("3.5");
  await expect(page.locator("#shown")).toHaveText("15 stars shown");
  await page.goto("/hoshi-stars/?lang=en&layers=milky&mag=6&mlim=1&dmax=1");
  await expect(page.locator("#shown")).toHaveText("0 stars shown");
});

test("the ridge hides Arcturus from both hover and taps", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en&ra=213.915&dec=19.18&mag=6&layers=milky");
  const chart = page.locator("#chart");
  await expect(chart.locator("circle").first()).toBeVisible();
  await page.locator("#horizon").click();
  await expect(chart.locator('image[data-layer="horizon"]')).toHaveCount(1);
  await chart.hover();
  await expect(page.locator("#under")).toHaveText("");
  await chart.click();
  expect(new URL(page.url()).searchParams.get("pick")).toBeNull();
  await page.locator("#horizon").click();
  await expect(chart.locator('image[data-layer="horizon"]')).toHaveCount(0);
  await chart.click();
  await expect.poll(() => new URL(page.url()).searchParams.get("pick")).toBe("S:5340");
});

test("the chart keeps the sample sky behind the stars and the ridge in front", async ({ page }) => {
  await page.goto("/hoshi-stars/?lang=en&layers=milky&mag=6&ra=90&dec=23.44&zoom=1");
  const url = page.url();
  const glow = page.locator('#chart image[data-layer="zodiacal"]');
  const ridge = page.locator('#chart image[data-layer="horizon"]');
  await expect(page.locator("#sky-sample")).toBeHidden();
  await slide(page, "#milky-strength", 25);
  await expect(page.locator('#chart [data-layer="milky"]')).toHaveAttribute("opacity", "0.25");
  await page.locator("#zodiacal").click();
  await page.locator("#horizon").click();
  await expect(page.locator("#sky-sample")).toBeVisible();
  await expect(glow).toHaveAttribute("href", /^data:image\/png;base64,/);
  await expect(ridge).toHaveAttribute("href", /^data:image\/png;base64,/);
  await expect(page.locator('#chart image[data-layer="zodiacal"] ~ g > circle').first()).toBeVisible();
  await expect(page.locator("#chart > :last-child")).toHaveAttribute("data-layer", "horizon");
  // The centre is on the ecliptic. The left edge looks east, below the ridge.
  const alpha = (href: string) => page.evaluate(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const row = Math.floor(canvas.height / 2);
    return {
      centre: ctx.getImageData(Math.floor(canvas.width / 2), row, 1, 1).data[3],
      left: ctx.getImageData(Math.floor(canvas.width / 10), row, 1, 1).data[3],
    };
  }, href);
  expect(await alpha((await ridge.getAttribute("href"))!)).toEqual({ centre: 0, left: 255 });
  const light = await alpha((await glow.getAttribute("href"))!);
  expect(light.centre).toBeGreaterThan(0);
  expect(light.left).toBe(0);
  await slide(page, "#bortle", 9);
  await expect(glow).toHaveCount(0);
  await expect(ridge).toHaveCount(1);
  await slide(page, "#bortle", 0);
  await expect(glow).toHaveCount(1);
  await page.locator("#zodiacal").click();
  await page.locator("#horizon").click();
  await expect(ridge).toHaveCount(0);
  await expect(glow).toHaveCount(0);
  expect(page.url()).toBe(url);
});

test("a fixed sky can show the ridge and zodiacal light independently", async ({ page }) => {
  await page.goto("/hoshi-stars/my-sky.html?lang=en&place=vancouver&t=2026-11-12T00:00:00Z");
  const sky = page.locator("#sky");
  await sky.evaluate((el) => {
    el.setAttribute("latitude", "0");
    el.setAttribute("longitude", "0");
    el.setAttribute("heading", "90");
    el.setAttribute("pitch", "25");
    el.setAttribute("fov", "90");
  });
  const canvas = sky.locator("canvas.sky");
  await expect(canvas).toBeVisible();
  const picture = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await expect(sky.locator(".drawn")).not.toHaveText("");
  await page.waitForTimeout(400);
  const plain = await picture();
  await page.locator("#horizon").click();
  await expect.poll(picture).not.toBe(plain);
  const ridge = await picture();
  await page.locator("#zodiacal").click();
  await expect.poll(picture).not.toBe(ridge);
  await page.locator("#horizon").click();
  await page.locator("#zodiacal").click();
  await expect.poll(picture).toBe(plain);
  await slide(page, "#milky-strength", 100);
  await expect.poll(picture).not.toBe(plain);
  await slide(page, "#milky-strength", 0);
  await expect.poll(picture).toBe(plain);
});

test("a fixed sky in Japanese can change its light pollution but cannot twinkle", async ({ page }) => {
  await page.goto("/hoshi-stars/my-sky.html?lang=ja&place=vancouver&t=2026-11-17T04:00:00Z");
  await expect(page.locator("#twinkle")).toBeDisabled();
  await expect(page.locator("#twinkle")).toHaveText("星のまたたき");
  await expect(page.locator("#bortle-out")).toHaveText("なし");
  await slide(page, "#bortle", 9);
  await expect(page.locator("#bortle-out")).toHaveText("9 · 都心 · 3.5等まで");
  await expect(page.locator("#sky")).toHaveAttribute("data-bortle", "9");
});
