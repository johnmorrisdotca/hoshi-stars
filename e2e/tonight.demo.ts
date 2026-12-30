// The Tonight page: a place and a moment give the stars above its horizon that can be seen (Sirius on a November night over Vancouver, nothing in its daylight, Polaris gone from Sydney), by country and region or by
// location, in English and Japanese, and the page fits a phone.
import { expect, type Page, test } from "@playwright/test";

const PAGE = "/hoshi-stars/tonight.html";
const NIGHT = "t=2026-11-08T10:00:00Z";
const DAY = "t=2026-11-08T20:00:00Z";
const param = (page: Page, name: string): string | null => new URL(page.url()).searchParams.get(name);
const summary = (page: Page) => page.getByTestId("tn-summary");
const polaris = (page: Page) => page.locator('[data-testid="tn-stars"] circle[data-hr="424"]');
const names = (page: Page) => page.locator("#tn-rows tr td:first-child");

test("pick Canada and British Columbia and see Sirius on a night, no stars in the day, and Use my location moves the sky to Sydney", async ({ page, context, browserName }) => {
  await page.goto(`${PAGE}?${NIGHT}`);
  await expect(summary(page)).toHaveText("Pick a country to see its sky.");
  await page.locator("#country").selectOption("CA");
  await expect(page.locator("#field-region")).toBeVisible();
  await page.locator("#region").selectOption({ label: "British Columbia" });
  await expect(summary(page)).toContainText("Night at British Columbia");
  await expect(summary(page)).toContainText("the brightest is Sirius");
  await expect(names(page).first()).toHaveText("Sirius");
  expect(await page.locator('[data-testid="tn-stars"] circle').count()).toBeGreaterThan(300);
  await expect(polaris(page)).toHaveCount(1);
  await expect.poll(() => param(page, "country")).toBe("CA");
  await expect.poll(() => param(page, "region")).toBe("CA-BC");
  // the same place by an address, in the day: the Sun is up and there is nothing to see
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${DAY}`);
  await expect(summary(page)).toContainText("Day at British Columbia");
  await expect(summary(page)).toContainText("no stars visible now");
  await expect(polaris(page)).toHaveAttribute("fill-opacity", "0.25");
  await expect(names(page)).toHaveCount(0);
  await expect(page.getByTestId("tn-list")).toBeHidden();
  // Use my location: Sydney, where Polaris never rises; the place is not put in the address
  test.skip(browserName === "webkit", "WebKit has no switch for a test location");
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: -33.87, longitude: 151.2 });
  await page.goto(`${PAGE}?t=2026-11-08T12:00:00Z`);
  await page.locator("#here").click();
  await expect(summary(page)).toContainText("Night at your place");
  await expect(polaris(page)).toHaveCount(0);
  await expect(page.locator("#where-note")).toContainText("never stored, sent or added to the URL");
  await page.waitForTimeout(500);
  expect(param(page, "lat")).toBeNull();
  expect(page.url()).not.toContain("151");
});

test("the list is back at night, and HR 5958 goes by T CrB", async ({ page }) => {
  await page.goto(`${PAGE}?country=CA&region=CA-BC&t=2026-06-22T08:20:00Z`);
  await expect(page.getByTestId("tn-list")).toBeVisible();
  await expect(page.locator('#tn-rows tr[data-hr="5958"] td').first()).toHaveText("T CrB");
});

test("Japanese words, the star in katakana, and the page fits the width of the screen", async ({ page }) => {
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}&lang=ja`);
  await expect(page.locator("#tn-heading")).toHaveText("今夜見える星");
  await expect(summary(page)).toContainText("夜です");
  await expect(summary(page)).toContainText("シリウス");
  await expect(names(page).first()).toHaveText("シリウス");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(wide).toBeLessThanOrEqual(0);
  const chart = (await page.getByTestId("tn-chart").boundingBox())!;
  expect(chart.x).toBeGreaterThanOrEqual(0);
  expect(chart.x + chart.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  // the page's own buttons are 48 px; the family's replay bar is 44 px high for a finger and 30 for a mouse
  const small = await page.locator(".kids-picks button").evaluateAll((els) => {
    const shared = matchMedia("(pointer: coarse)").matches ? 43.5 : 29.5;
    return els.filter((el) => (el as HTMLElement).offsetParent !== null).filter((el) => {
      const [box, least] = [el.getBoundingClientRect(), el.getRootNode() instanceof ShadowRoot ? shared : 47.5];
      return box.height < least || box.width < least;
    }).map((el) => el.textContent);
  });
  expect(small).toEqual([]);
});

test("dimming stars below the horizon is one control, off until it is turned on", async ({ page }) => {
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}`);
  const toggle = page.locator("#below");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveText("Dim stars below the horizon");
  await expect(page.locator('[data-testid="tn-below"]')).toHaveCount(0);
  await expect(page.getByText("Nothing is copied from that scale.")).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => param(page, "below")).toBe("1");
  await expect.poll(async () => page.locator('[data-testid="tn-below"] circle').count()).toBeGreaterThan(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => param(page, "below")).toBeNull();
  await expect(page.locator('[data-testid="tn-below"]')).toHaveCount(0);
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}&lang=ja`);
  await expect(page.locator("#below")).toHaveText("地平線の下の星を薄くする");
  await expect(page.getByText("その等級表からは何も写していません。")).toBeVisible();
});

test("the shower layer follows the time drawn and the darkness of the site", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${PAGE}?country=CA&region=CA-BC&t=2026-08-13T10:00:00Z`);
  const toggle = page.locator("#meteors");
  const note = page.locator("#meteor-note");
  const layer = page.locator(".meteor-layer");
  await expect(summary(page)).toContainText("British Columbia");
  await expect(layer).toHaveCount(0);
  await toggle.click();
  await expect(note).toContainText("Illustration, not a forecast");
  await expect(note).toContainText(/Perseids, (about \d+|1 or 2) an hour/);
  await expect(layer.locator("text").filter({ hasText: "Perseids" })).toHaveCount(1);
  await expect(page.locator("#streaks")).toBeHidden();
  const before = await note.innerText();
  await page.locator("#limits button").first().click();
  await expect(note).not.toHaveText(before);
  await toggle.click();
  await expect(layer).toHaveCount(0);
  await expect(note).toHaveText("");
  await page.goto(`${PAGE}?country=CA&region=CA-BC&t=2026-12-14T20:00:00Z`);
  await expect(summary(page)).toContainText("Day");
  await toggle.click();
  await expect(note).toHaveText("No shower meteors visible here at this time.");
  await page.locator("#daylights button").nth(1).click();
  await expect(note).toContainText("Geminids, ");
});

test("Play moves the moment, Pause holds it, and Back returns to the chosen time", async ({ page }) => {
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}`);
  const moment = page.locator("#moment");
  await expect(moment).not.toHaveValue("");
  const start = await moment.inputValue();
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => param(page, "play")).toBe("on");
  expect(param(page, "speed")).toBeNull();
  await expect.poll(async () => moment.inputValue()).not.toBe(start);
  await page.getByRole("button", { name: "Pause" }).click();
  await expect.poll(() => param(page, "play")).toBeNull();
  await expect.poll(() => param(page, "t")).not.toBe("2026-11-08T10:00Z");
  // the held moment is the one Pause left, not the one read before the click: on a slow runner Play moves during the click
  const held = await moment.inputValue();
  let same = 0;
  await expect.poll(async () => {
    const value = await moment.inputValue();
    const playing = await param(page, "play");
    same = playing === null && value === held ? same + 1 : 0;
    return same;
  }, { timeout: 5_000 }).toBeGreaterThanOrEqual(3);
  await page.getByRole("button", { name: "Back" }).click();
  await expect(moment).toHaveValue(start);
  await expect.poll(() => param(page, "t")).toBe("2026-11-08T10:00Z");
});

test("the darkness of the site changes how many stars show, and the moment is kept in the address", async ({ page }) => {
  await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}`);
  const stars = page.locator('[data-testid="tn-stars"] circle');
  // the chart draws after the page has loaded: read the rural count once stars are drawn and the count holds, not before (a slow page read 0)
  let rural = 0;
  await expect.poll(async () => { const now = await stars.count(); const steady = now > 0 && now === rural; rural = now; return steady; }, { intervals: [250] }).toBe(true);
  await page.locator('#limits button[data-value="city"]').click();
  await expect(page.locator('#limits button[data-value="city"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => stars.count()).toBeLessThan(rural / 3);
  await expect.poll(() => param(page, "limit")).toBe("city");
  await expect.poll(() => param(page, "t")).toBe("2026-11-08T10:00Z");
  await page.locator("#now").click();
  await expect.poll(() => param(page, "t")).toBeNull();
});

test.describe("the sky drawn for that moment, that night or the stars anyway", () => {
  // the device's time is fixed to UTC-8 with no daylight saving, so the clock words are the same on every machine
  test.use({ timezoneId: "Etc/GMT+8" });
  const row = (page: Page) => page.locator("#daylights button");
  const drawnLine = (page: Page) => page.getByTestId("tn-drawn");

  test("a row of three buttons: the exact moment by default, then the darkest moment of that night, then the stars in daylight, each said in the caption", async ({ page }) => {
    await page.goto(`${PAGE}?country=CA&region=CA-BC&${DAY}`);
    await expect(row(page)).toHaveText(["That moment", "That night", "Show stars anyway"]);
    await expect(row(page).first()).toHaveAttribute("aria-pressed", "true");
    // The chart shows where the stars are even when none are visible.
    await expect(drawnLine(page)).toHaveText("Drawn at 12:00 on Nov 8, your device's time (GMT-8).");
    await expect(summary(page)).toContainText("Day at British Columbia");
    await expect(summary(page)).toContainText("Faint dots");
    await expect(polaris(page)).toHaveAttribute("fill-opacity", "0.25");
    await expect(names(page)).toHaveCount(0);
    expect(param(page, "daylight")).toBeNull();
    // the stars anyway: the same moment, the stars drawn, and the caption says the Sun is up
    await row(page).nth(2).click();
    await expect.poll(() => param(page, "daylight")).toBe("stars");
    await expect(drawnLine(page)).toContainText("Drawn at 12:00 on Nov 8, your device's time (GMT-8).");
    await expect(drawnLine(page)).toContainText("they are drawn anyway");
    await expect(summary(page)).toContainText("The chart shows");
    expect(await page.locator('[data-testid="tn-stars"] circle').count()).toBeGreaterThan(300);
    await expect(polaris(page)).toHaveAttribute("fill-opacity", "1");
    // that night: the darkest moment of the night after that date, about solar midnight and not noon; Sirius is only just up then and dimmed by the air, so Capella is the brightest
    await row(page).nth(1).click();
    await expect.poll(() => param(page, "daylight")).toBe("night");
    await expect(row(page).nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(drawnLine(page)).toHaveText(/^Drawn at (23|00):\d\d on Nov (8|9), your device's time \(GMT-8\)\.$/);
    await expect(summary(page)).toContainText("Night at British Columbia");
    await expect(names(page).first()).toHaveText("Capella");
    // the choice is in the address and comes back with it; "That moment" takes it out again
    await page.reload();
    await expect(row(page).nth(1)).toHaveAttribute("aria-pressed", "true");
    await row(page).first().click();
    await expect.poll(() => param(page, "daylight")).toBeNull();
    await expect(drawnLine(page)).toContainText("Drawn at 12:00 on Nov 8");
  });

  test("that night keeps the selected time when the Sun is already down", async ({ page }) => {
    await page.goto(`${PAGE}?country=CA&region=CA-BC&${NIGHT}&daylight=night`);
    await expect(drawnLine(page)).toHaveText("Drawn at 02:00 on Nov 8, your device's time (GMT-8).");
    await expect(names(page).first()).toHaveText("Sirius");
  });

  test("summer twilight on either side of midnight uses the same darkest moment", async ({ page }) => {
    await page.goto(`${PAGE}?country=CA&region=CA-BC&t=2026-06-21T20:00:00Z&daylight=night`);
    await expect(drawnLine(page)).toContainText("this is the darkest it gets");
    const darkest = await drawnLine(page).innerText();
    for (const time of ["2026-06-22T07:00:00Z", "2026-06-22T10:00:00Z"]) {
      await page.goto(`${PAGE}?country=CA&region=CA-BC&t=${time}&daylight=night`);
      await expect(drawnLine(page)).toHaveText(darkest);
    }
  });

  test("in Japanese the three buttons and the caption are in Japanese, and where the Sun never gets low the caption says so", async ({ page }) => {
    await page.goto(`${PAGE}?country=CA&region=CA-BC&${DAY}&lang=ja`);
    await expect(row(page)).toHaveText(["その時刻", "その夜", "星だけ見る"]);
    await expect(drawnLine(page)).toHaveText("11月8日 12:00 の空です（この端末の時刻、GMT-8）。");
    await expect(summary(page)).toContainText("薄い点は星の位置を示しています");
    // Svalbard at midsummer: the midnight Sun, so the darkest moment is still day
    await page.goto(`${PAGE}?country=SJ&t=2026-06-21T12:00:00Z&daylight=night`);
    await expect(drawnLine(page)).toContainText("this is the darkest it gets");
    await expect(summary(page)).toContainText("Day at");
  });
});
