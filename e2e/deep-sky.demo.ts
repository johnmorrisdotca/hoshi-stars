// Deep-sky objects at their true size, and their pictures: an outline that grows with the zoom, a picture that is fetched and shown only when zoomed in, a card that says what is measured and
// credits the picture, a layer toggle kept in the address, the bright stars inside a cluster, and the NGC and IC objects once zoomed in. The embed page draws them too.
import { expect, test, type Page } from "@playwright/test";
import { deepSkyPicture, deepSkyPictures } from "../src/deep-sky-pictures.ts";

const param = (page: Page, name: string): string | null => new URL(page.url()).searchParams.get(name);
const webp = (page: Page): string[] => {
  const found: string[] = [];
  page.on("request", (request) => /\/pictures\/[^/]+\.webp$/.test(request.url()) && found.push(request.url()));
  return found;
};
/** The width in pixels of an object's mark. */
const widthOf = (page: Page, id: string): Promise<number> => page.locator(`#chart [data-deep="${id}"]`).first().evaluate((node) => node.getBoundingClientRect().width);
/** The middle of an element on the page. */
const middleOf = (page: Page, selector: string): Promise<{ x: number; y: number; width: number }> =>
  page.locator(selector).first().evaluate((node) => {
    const box = node.getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
  });
async function fly(page: Page, text: string): Promise<void> {
  await page.fill("#search", text);
  await page.locator("#results button").first().click();
}

test("a galaxy is drawn at its true size and grows with the zoom", async ({ page }) => {
  const measured = async (zoom: number): Promise<number> => {
    await page.goto(`/hoshi-stars/?layers=milky,deep,names&ra=10.68&dec=41.27&zoom=${zoom}`);
    await expect(page.locator('#chart [data-deep="M31"]')).toHaveCount(1);
    // the chart is laid out a frame after it is drawn, and may draw again as it settles: take the width once two reads 150 ms apart agree, and return that
    // very read (reading again after the wait could catch the outline mid-redraw, at 0)
    let width = 0;
    await expect
      .poll(async () => {
        const first = await widthOf(page, "M31");
        await page.waitForTimeout(150);
        width = await widthOf(page, "M31");
        return first === width && width > 20;
      }, { timeout: 15_000, intervals: [0] })
      .toBe(true);
    return width;
  };
  const near = await measured(20);
  const closer = await measured(40);
  expect(closer / near).toBeGreaterThan(1.6);
  expect(closer / near).toBeLessThan(2.4);
});

test("a picture is not fetched at the opening view; zoomed in on a galaxy it is fetched once, shown, and kept in step with the sky", async ({ page }) => {
  const asked = webp(page);
  await page.goto("/hoshi-stars/");
  await expect(page.locator("#chart circle").first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  expect(await page.locator("#chart image").count()).toBe(0);
  await fly(page, "M51");
  await expect(page.locator("#chart image[data-pic='M51']")).toHaveCount(1, { timeout: 20_000 });
  expect(Number(await page.locator("#chart image[data-pic='M51']").getAttribute("opacity"))).toBeGreaterThan(0.4);
  const mine = asked.filter((url) => url.includes("M51"));
  expect(mine.length).toBeGreaterThanOrEqual(1);
  expect(new Set(mine).size, "each picture is fetched once").toBe(mine.length);
  expect(asked.length).toBeLessThanOrEqual(6);
  // the picture is centred on the object it shows: its middle is within a tenth of its width of the outline's. The flight is over when the address has taken the new zoom (the page writes it as the
  // flight settles); the chart draws on the next frame and WebKit lays a moved picture out a frame after that, so the two middles are read together, in one task after two frames, no draw can fall
  // between them, until they agree. A picture that is really off its object never does.
  await expect.poll(() => param(page, "zoom"), { message: "the flight to M51 settled and the address has its zoom" }).not.toBeNull();
  await expect
    .poll(async () => {
      const { apart, width } = await page.evaluate(
        () =>
          new Promise<{ apart: number; width: number }>((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const middle = (selector: string): { x: number; y: number; width: number } => {
                  const box = document.querySelector(selector)!.getBoundingClientRect();
                  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
                };
                const picture = middle("#chart image[data-pic='M51']");
                const outline = middle('#chart [data-deep="M51"]');
                resolve({ apart: Math.hypot(picture.x - outline.x, picture.y - outline.y), width: picture.width });
              }),
            ),
          ),
      );
      return apart < width * 0.1 + 30;
    }, { message: "the picture's middle is on the outline's" })
    .toBe(true);
});

test("the Pictures layer is a toggle kept in the address", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await fly(page, "M13");
  await expect(page.locator("#chart image[data-pic='M13']")).toHaveCount(1, { timeout: 20_000 });
  await page.locator('#seg-layers button[data-value="pictures"]').click();
  await expect(page.locator("#chart image")).toHaveCount(0);
  await expect.poll(() => param(page, "layers")).not.toContain("pictures");
  await page.reload();
  await expect(page.locator("#chart g").first()).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.locator("#chart image")).toHaveCount(0);
  await page.locator('#seg-layers button[data-value="pictures"]').click();
  await expect(page.locator("#chart image[data-pic='M13']")).toHaveCount(1, { timeout: 20_000 });
});

test("the card says what is measured and what is drawn, and credits the picture", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await fly(page, "M31");
  const card = page.locator("#picked");
  await expect(card.locator("h3")).toContainText("M31");
  await expect(card).toContainText("190.5 × 61.7 arc-minutes");
  await expect(card).toContainText("35° east of north");
  await expect(card).toContainText("RC3");
  await expect(card).toContainText("An ellipse at the measured size, axis ratio and angle.");
  // Andromeda's widest picture is a photograph in true colour (NOIRLab's), credited with its own words and licence
  await expect(card.getByTestId("picture-credit").first()).toContainText("NSF NOIRLab");
  await expect(card.getByTestId("picture-credit").first()).toContainText("A photograph in true colour");
  await expect(card.getByTestId("picture-credit").first()).toContainText("Credit: Local Group Survey Team and T.A. Rector");
  await expect(card.getByTestId("picture-credit").first()).toContainText("Licence: CC BY 4.0");
  await expect(card.getByTestId("picture-credit").first()).not.toContainText(/WISE|false colour/);
  await fly(page, "M51");
  await expect(card.getByTestId("picture-credit").first()).toContainText(/SDSS/);
  await expect(card.getByTestId("picture-credit").first()).toContainText("Licence:");
  await fly(page, "M42");
  await expect(card).toContainText("66 arc-minutes across (one diameter)");
  await expect(card).toContainText("not measured");
  await expect(card).toContainText("A circle across the major diameter");
});

test("the card is in Japanese when the page is", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await page.evaluate(() => document.documentElement.setAttribute("lang", "ja"));
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("hoshi-language")));
  await fly(page, "M31");
  await expect(page.locator("#picked")).toContainText("北から東回りに 35°");
  await expect(page.locator("#picked")).toContainText("クレジット:");
});

test("the bright stars inside an open cluster are ringed and listed, and said not to be checked", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await fly(page, "M45");
  await expect(page.locator("#chart [data-inside]").first()).toBeVisible({ timeout: 20_000 });
  expect(await page.locator("#chart [data-inside]").count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator("#picked")).toContainText("Alcyone");
  await expect(page.getByTestId("inside-note")).toContainText("not checked");
});

test("the NGC and IC objects arrive when the map is zoomed in, can be searched and picked, and have their card", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await page.fill("#search", "NGC 253");
  await expect(page.locator("#results button").first()).toContainText("NGC 253", { timeout: 20_000 });
  await page.locator("#results button").first().click();
  await expect(page.locator("#picked h3")).toContainText("NGC 253");
  await expect(page.locator("#picked")).toContainText("RC3");
  await expect(page.locator('#chart [data-deep="NGC 253"]')).toHaveCount(1);
});

test("an object with no measured size is a dotted symbol, and says so", async ({ page }) => {
  await page.goto("/hoshi-stars/?layers=deep&ra=300&dec=-5&zoom=3");
  await fly(page, "M40");
  await expect(page.locator("#picked")).toContainText("not measured");
  await expect(page.locator("#picked")).toContainText("A dotted symbol of fixed size");
  await expect(page.locator('#chart [data-deep="M40"] [stroke-dasharray]')).not.toHaveCount(0);
});

test("the embed page draws the picture of the object it is aimed at", async ({ page }) => {
  await page.goto("/hoshi-stars/embed.html?ra=202.47&dec=47.2&zoom=300&layers=milky,deep,pictures");
  await expect(page.locator("#frame image[data-pic='M51']")).toHaveCount(1, { timeout: 20_000 });
  await expect(page.locator('#frame [data-deep="M51"]')).toHaveCount(1);
});

/** How many chart pixels one pixel of a picture is on the chart now (the scale of its matrix). */
const pixelOf = (page: Page, id: string): Promise<number> =>
  page.locator(`#chart image[data-pic='${id}']`).first().evaluate((node) => {
    const [a = 0, b = 0] = (node.getAttribute("transform") ?? "").replace(/matrix\(|\)/g, "").split(" ").map(Number);
    return Math.hypot(a, b);
  });

test("the Ring Nebula, the smallest object with a picture, can be zoomed in on until it fills the view, its Hubble picture still sharp", async ({ page }) => {
  await page.goto("/hoshi-stars/?ra=283.396&dec=33.029&zoom=7000&pick=D:M57");
  await expect(page.locator("#chart image[data-pic='M57-heic1310a']")).toHaveCount(1, { timeout: 20_000 });
  for (let i = 0; i < 3; i += 1) await page.getByTestId("zoom-in").click();
  await expect.poll(() => Number(param(page, "zoom"))).toBeGreaterThanOrEqual(7000);
  expect(Number(param(page, "zoom"))).toBeLessThanOrEqual(8000);
  // the ring (1 arc-minute) fills over a third of the smaller side of the chart
  const chart = (await page.locator("#chart").boundingBox())!;
  await expect.poll(() => widthOf(page, "M57")).toBeGreaterThan(Math.min(chart.width, chart.height) * 0.35);
  expect(await pixelOf(page, "M57-heic1310a")).toBeLessThanOrEqual(1.01);
  expect(await pixelOf(page, "M57-heic1310a")).toBeGreaterThan(0.5);
  // the survey picture under it (1.4 arc-seconds a pixel) is stretched about eight times: it is drawn, softened (dimmed), round the Hubble picture, never left out
  await expect(page.locator("#chart image[data-pic='M57']")).toHaveCount(1, { timeout: 20_000 });
  expect(Number(await page.locator("#chart image[data-pic='M57']").getAttribute("opacity"))).toBeLessThan(0.7);
  expect(Number(await page.locator("#chart image[data-pic='M57']").getAttribute("opacity"))).toBeGreaterThan(0.4);
  // the zoom readout holds a number of four digits
  const readout = page.getByTestId("zoom-readout");
  await expect(readout).toHaveText(/^\d[\d,]*×$/);
  expect(await readout.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
});

test("a picture with less detail stops the zoom where its own pixels run out, and a step out starts from there", async ({ page }) => {
  const phone = page.viewportSize()!.width < 600;
  // M91's survey picture is 2 arc-seconds a pixel: one of its pixels is one chart pixel at a zoom of about 1,100 on a phone and about 600 to 700 on a desk, well short of 8000
  await page.goto(`/hoshi-stars/?ra=188.86&dec=14.496&zoom=${phone ? 900 : 450}&pick=D:M91`);
  await expect(page.locator("#chart image[data-pic='M91']")).toHaveCount(1, { timeout: 20_000 });
  for (let i = 0; i < 8; i += 1) await page.getByTestId("zoom-in").click();
  await page.waitForTimeout(300);
  await expect.poll(() => Number(param(page, "zoom"))).toBeGreaterThan(500);
  const stopped = Number(param(page, "zoom"));
  expect(stopped).toBeLessThan(1300);
  expect(await pixelOf(page, "M91")).toBeLessThanOrEqual(1.01);
  await page.getByTestId("zoom-out").click();
  await expect.poll(() => Number(param(page, "zoom"))).toBeLessThan(stopped * 0.7);
  await page.getByTestId("zoom-in").click();
  await expect.poll(() => Number(param(page, "zoom"))).toBeGreaterThan(stopped * 0.9);
  expect(await pixelOf(page, "M91")).toBeLessThanOrEqual(1.01);
});

test("flying to a small object with a picture never draws the picture past its pixels", async ({ page }) => {
  await page.goto("/hoshi-stars/");
  await expect(page.locator("#chart circle").first()).toBeVisible();
  await fly(page, "M72");
  await expect(page.locator("#chart image[data-pic='M72']")).toHaveCount(1, { timeout: 20_000 });
  await expect.poll(() => pixelOf(page, "M72")).toBeLessThanOrEqual(1.01);
  // and it is there to see, not faded away
  expect(Number(await page.locator("#chart image[data-pic='M72']").first().getAttribute("opacity"))).toBeGreaterThan(0.4);
});

test("at the top of the zoom the faint stars ask for no more tiles than the view needs, and nothing more at rest", async ({ page }) => {
  const tiles: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/faint-tiles/")) tiles.push(request.url());
  });
  await page.goto("/hoshi-stars/?ra=283.396&dec=33.029&zoom=8000");
  await expect(page.getByTestId("faint-note")).toContainText("Stars to magnitude");
  await page.waitForTimeout(1500);
  const asked = tiles.length;
  expect(asked).toBeLessThanOrEqual(6);
  await page.waitForTimeout(1500);
  expect(tiles.length).toBe(asked);
});

test("the pictures are not blocked by the page's Content-Security-Policy (the map draws them from blob addresses)", async ({ page }) => {
  const blocked: string[] = [];
  page.on("console", (message) => message.text().includes("Content Security Policy") && blocked.push(message.text()));
  await page.goto("/hoshi-stars/?ra=202.47&dec=47.195&zoom=500&pick=D:M51");
  await expect(page.locator("#chart image[data-pic='M51']")).toHaveCount(1, { timeout: 20_000 });
  // the picture itself is loaded: an image element given the same address decodes
  const size = await page.evaluate(async () => {
    const href = document.querySelector("#chart image[data-pic='M51']")!.getAttribute("href")!;
    const image = new Image();
    image.src = href;
    await image.decode();
    return image.naturalWidth;
  });
  expect(size).toBeGreaterThan(100);
  await page.goto("/hoshi-stars/embed.html?ra=202.47&dec=47.2&zoom=300&layers=milky,deep,pictures");
  await expect(page.locator("#frame image[data-pic='M51']")).toHaveCount(1, { timeout: 20_000 });
  expect(blocked).toEqual([]);
});

test("each picture is drawn on its object: its middle is within a twentieth of its width of the outline's, for objects of every kind", async ({ page }) => {
  for (const id of ["M31", "M51", "M81", "M1", "M104", "M13", "M45", "M42"]) {
    const picture = deepSkyPicture(id)!;
    const fov = (picture.width * picture.arcsecPerPixel) / 60;
    await page.goto(`/hoshi-stars/?pick=D:${id}&ra=${picture.centre.rightAscension}&dec=${picture.centre.declination}&zoom=1`);
    await expect(page.locator("#chart circle").first()).toBeVisible();
    const box = (await page.locator("#chart").boundingBox())!;
    // a zoom that puts the picture about 400 pixels across (a chart's pixels for an arc-minute are its smaller side times 0.000073 times the zoom)
    const zoom = Math.round(400 / (fov * 0.000073 * Math.min(box.width, box.height)));
    await page.goto(`/hoshi-stars/?pick=D:${id}&ra=${picture.centre.rightAscension}&dec=${picture.centre.declination}&zoom=${zoom}`);
    await expect(page.locator(`#chart image[data-pic='${id}']`), id).toHaveCount(1, { timeout: 20_000 });
    // a photograph is framed by the person who took it, not about the catalogue's centre (the Pleiades' photograph is cut about the bright stars): the object's middle is on it, within 0.3 of its width of the picture's.
    // The map is laid out a frame after it is drawn and may settle again (WebKit reads the picture's box mid-move): the two middles are read together until they agree.
    const photograph = ["NSF NOIRLab", "ESO"].includes(picture.source.name);
    await expect
      .poll(
        async () => {
          const shown = await middleOf(page, `#chart image[data-pic='${id}']`);
          const mark = await middleOf(page, `#chart [data-deep="${id}"]`);
          return Math.hypot(shown.x - mark.x, shown.y - mark.y) < shown.width * (photograph ? 0.3 : 0.05) + 6;
        },
        { message: id, timeout: 10_000 },
      )
      .toBe(true);
  }
});

test("past where a picture's pixels run out an address still draws it, softened, over the object, and the wheel and the buttons stop at the cap", async ({ page }) => {
  // M31's survey picture is 21 arc-seconds a pixel: at 800 it is blown up about 14 times, and still the galaxy, not bare sky
  await page.goto("/hoshi-stars/?pick=D:M31&ra=10.685&dec=41.269&zoom=800");
  await expect(page.locator("#chart image[data-pic='M31']")).toHaveCount(1, { timeout: 20_000 });
  const opacity = Number(await page.locator("#chart image[data-pic='M31']").getAttribute("opacity"));
  expect(opacity).toBeGreaterThan(0.3);
  expect(opacity).toBeLessThan(1);
  for (let i = 0; i < 3; i += 1) await page.getByTestId("zoom-in").click();
  await page.waitForTimeout(300);
  // the buttons do not push it further in
  expect(Number(param(page, "zoom") ?? 800)).toBeLessThanOrEqual(800.5);
});

test("every laid-over picture fades to nothing at its corners and the middle of its sides, so no straight edge is left to show", async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== "chromium" || isMobile, "the files are the same on every browser: read once");
  // the photographs in true colour and the finer pictures; Andromeda's panorama fades from the edge of its data only, as the galaxy fills it from end to end
  const laid = deepSkyPictures().filter((p) => p.id !== "M31" && (p.id !== p.object || ["NSF NOIRLab", "ESO"].includes(p.source.name)));
  expect(laid.length).toBeGreaterThanOrEqual(30);
  await page.goto("/hoshi-stars/?layers=milky");
  const edges = await page.evaluate(async (files) => {
    const out: Record<string, number> = {};
    for (const file of files) {
      const bitmap = await createImageBitmap(await (await fetch(file)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const w = bitmap.width - 1;
      const h = bitmap.height - 1;
      const spots: Array<[number, number]> = [[0, 0], [w, 0], [0, h], [w, h], [w >> 1, 0], [w >> 1, h], [0, h >> 1], [w, h >> 1]];
      out[file] = Math.max(...spots.map(([x, y]) => context.getImageData(x, y, 1, 1).data[3]!));
      bitmap.close();
    }
    return out;
  }, laid.map((p) => p.file));
  for (const [file, alpha] of Object.entries(edges)) expect(alpha, `${file}: the most opaque corner or side middle`).toBeLessThanOrEqual(3);
});

test("on a phone the picture credits take at most three lines of the chart and scroll within themselves, every word kept, on the page and in the embed, in English and Japanese", async ({ page }, info) => {
  test.skip(!info.project.name.endsWith("phone"), "the long line is a phone's");
  // Orion close in: the photograph, its Hubble picture and the survey picture of M43, three credits of 345 characters, which wrapped to eight lines on a phone and covered a quarter of the chart
  const VIEW = "layers=milky,deep,names,pictures&ra=83.8&dec=-5.45&zoom=300";
  const credits = deepSkyPictures().filter((p) => ["M42", "M42-heic0601a", "M43"].includes(p.id)).map((p) => p.credit);
  for (const [address, box, all] of [
    [`/hoshi-stars/?${VIEW}`, "#chart-box", "All credits"],
    [`/hoshi-stars/embed.html?${VIEW}`, "#frame", "All credits"],
    [`/hoshi-stars/?lang=ja&${VIEW}`, "#chart-box", "出典一覧"],
    [`/hoshi-stars/embed.html?lang=ja&${VIEW}`, "#frame", "出典一覧"],
  ] as const) {
    await page.goto(address);
    await page.locator(box).scrollIntoViewIfNeeded();
    await expect(page.locator("[data-pic='M42-heic0601a']")).toHaveCount(1, { timeout: 20_000 });
    const line = page.getByTestId("picture-credits");
    await expect(line).toBeVisible();
    for (const credit of credits) await expect(line, `${address}: word for word`).toContainText(credit);
    const sizes = await line.evaluate((el) => ({ height: el.getBoundingClientRect().height, client: el.clientHeight, scroll: el.scrollHeight, lineHeight: parseFloat(getComputedStyle(el).lineHeight) }));
    expect(sizes.height, `${address}: at most three lines and its padding`).toBeLessThanOrEqual(3 * sizes.lineHeight + 6);
    expect(sizes.scroll, `${address}: the rest is there, to scroll to`).toBeGreaterThan(sizes.client);
    // the last words, the link to every credit, come into the line when it is scrolled to its end
    await line.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    const last = line.getByRole("link", { name: all });
    const inside = await last.evaluate((link) => {
      const a = link.getBoundingClientRect();
      const b = link.parentElement!.getBoundingClientRect();
      return a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
    });
    expect(inside, `${address}: scrolled to its end, the line shows its last link`).toBe(true);
  }
});

test("a picture drawn with nothing picked has its credit on the chart, with its licence, clear of the buttons and of every name, on the page, in wide mode and in the embed, and the credit goes when the picture does", async ({ page }) => {
  const VIEW = "layers=milky,deep,names,pictures&ra=83.82&dec=-5.39&zoom=150";
  const overlaps = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  for (const [address, box, tools, names] of [
    [`/hoshi-stars/?${VIEW}`, "#chart-box", ".chart-tools", "#chart-box svg text"],
    [`/hoshi-stars/?wide=on&${VIEW}`, "#chart-box", ".chart-tools", "#chart-box svg text"],
    [`/hoshi-stars/embed.html?${VIEW}`, "#frame", "#tools", "#frame svg text"],
  ] as const) {
    await page.goto(address);
    await expect(page.locator("[data-pic='M42']")).toHaveCount(1, { timeout: 20_000 });
    const credits = page.getByTestId("picture-credits");
    await expect(credits).toBeVisible();
    await expect(credits).toContainText("ESO/G. Beccari (CC BY 4.0)");
    await expect(credits.getByRole("link", { name: "CC BY 4.0" }).first()).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
    await expect(credits.getByRole("link", { name: "All credits" })).toHaveAttribute("href", /NOTICE\.md$/);
    // the line is laid out a frame after the chart, and the chart draws once more to keep its names clear of it: wait for what the page shows
    await expect
      .poll(async () => {
        const line = (await credits.boundingBox())!;
        const buttons = await page.locator(`${tools} button`).evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON() as DOMRect));
        const words = await page.locator(names).evaluateAll((nodes) => nodes.map((n) => ({ text: n.textContent, box: n.getBoundingClientRect().toJSON() as DOMRect })));
        const hit = [...buttons.map((b) => ({ text: "a button", box: b })), ...words].filter((one) => one.box.width > 0 && overlaps(line, one.box));
        return hit.map((one) => one.text).join(", ");
      }, { message: `${address}: the credit line covers nothing`, timeout: 10_000 })
      .toBe("");
    const inside = await page.evaluate(([c, b]) => {
      const one = document.querySelector(c)!.getBoundingClientRect();
      const two = document.querySelector(b)!.getBoundingClientRect();
      return one.left >= two.left && one.right <= two.right + 0.5 && one.top >= two.top && one.bottom <= two.bottom + 0.5;
    }, ["[data-testid='picture-credits']", box] as const);
    expect(inside, `${address}: on the chart`).toBe(true);
  }
  // a tap on the line's words is not a tap on the sky under it: what is picked stays picked
  await page.goto(`/hoshi-stars/?pick=D:M42&${VIEW}`);
  await expect(page.getByTestId("picture-credits")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("picture-credits").click({ position: { x: 4, y: 4 } });
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect.poll(() => param(page, "pick")).toBe("D:M42");
  // zoomed out until no picture is drawn (M42's field is then under 90 pixels across), the line is gone
  for (let i = 0; i < 7; i += 1) await page.getByTestId("zoom-out").click();
  await expect(page.locator("#chart image[data-pic]")).toHaveCount(0);
  await expect(page.getByTestId("picture-credits")).toBeHidden();
});
