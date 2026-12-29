---
title: Sheets, charts and labels
section: how-to
order: 42
description: Printable sheets, See my sky, a chart in your page, star names and constellation lines, the sky by distance and the filters.
---

[日本語](ja/tour-charts.md)

## Printable sheets

`@johnmorrisdotca/hoshi-stars/sheets` draws four kinds of printable sheet as SVG strings measured in millimetres:

- **Connect-the-dots constellations** (`dotsSvg`): dots sized by brightness and numbered in drawing order, at three levels, with an answer page.
- **Constellations for a latitude** (`skyForLatitude`, `regionGuideSvg`).
- **A cut-out star wheel** for a latitude (`starWheelDisc`, `starWheelPlate`, `starWheelPoster`).
- **A sky map for a month** (`skyMapSvg`).

It also exports `DOT_LEVELS`, `WHEEL_LATITUDES` (20 to 70), `dotsSubtitle` (the meaning of a constellation's name, for a title) and `whyFamous` (a note on a few famous ones). The sheets come in English and Japanese, in a `kid` style (large, thick lines) and a `normal` one, and need no dependencies. The [demo](https://johnmorrisdotca.github.io/hoshi-stars/kids.html) puts them in kazoku-ui's print layout (a header with the brand and a Name box, and a footer with credits, version and QR code) on A4 or US Letter, with a country and region picker. The site also builds [PDFs you can download](https://johnmorrisdotca.github.io/hoshi-stars/pdf/). [The guide](printable-sheets.md) has the details.

Hoshi Stars only draws the sky, as pictures and pages. It has no ordering, checkout, print-lab or engraving code.

```ts
import { dotsSvg, skyForLatitude } from "@johnmorrisdotca/hoshi-stars/sheets";

const page = dotsSvg("Cru", { level: "easy", widthMm: 184.6, heightMm: 190, lang: "en" });
const sydney = skyForLatitude(-33.9);
console.log(page.includes("Join the dots from 1 to"), sydney.find((one) => one.constellation.abbreviation === "UMi")?.standing); // true never
```

## See my sky

`<hoshi-my-sky>` shows the sky as a person standing at a given place and time sees it: a horizon marked N, E, S and W, stars and constellations in their true positions, the Moon in its current phase with the percentage lit and its rise and set times, the planets that are up and dark ground below the horizon. Drag to turn and look up. Without `time` it is live. The calculations are pure, tested functions in a separate import:

```js
import { skyReport } from "@johnmorrisdotca/hoshi-stars/my-sky";

const report = skyReport({ latitude: 49.28, longitude: -123.12 }, new Date("2026-11-17T04:00:00Z"));
console.log(Math.round(report.moon.phase.illuminated * 100), report.moon.phase.name, report.planets.filter((p) => p.up).map((p) => p.id).join()); // 47 first-quarter saturn
```

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm"></script>
<hoshi-my-sky latitude="49.28" longitude="-123.12" style="height: 80vh"></hoshi-my-sky>
```

Set `target` (`planet:mars`, `moon`, `constellation:Ori`, a star's id or a point of your own) and the view turns to it, circles it and says whether it is up. `marks` draws your page's own points. [See my sky](my-sky.md) covers the attributes, events, Moon, planet and camera functions, and how to open the element from a button. The [My sky page](https://johnmorrisdotca.github.io/hoshi-stars/my-sky.html) of the demo is this element with controls for choosing a place and time.

## A chart in your page

The demo's sky chart is an element. `<hoshi-chart>` draws the bright stars in any of seven projections, with the Milky Way, constellation lines, names, boundaries, deep-sky objects and black holes, in English or Japanese and with the Western, Japanese or Chinese sky. Drag to move, pinch or use Ctrl with the mouse wheel to zoom, and tap to learn what is there (`hoshi-pick`).

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A sky chart from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart constellation="Ori" layers="milky lines names boundaries" style="max-width: 640px"></hoshi-chart>
    <p id="picked">Tap a star.</p>
    <script type="module">
      document.querySelector("hoshi-chart").addEventListener("hoshi-pick", (event) => {
        const { kind, id } = event.detail;
        document.getElementById("picked").textContent = kind === "none" ? "Nothing there." : `${kind} ${id}`;
      });
    </script>
  </body>
</html>
```

You can also get the same drawing as an SVG string, with no DOM or clock, for a server, a build or printing:

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const svg = chartSvg({ width: 800, height: 500, ra: 56.9, dec: 24.1, zoom: 8, culture: japanese, lang: "ja", constellation: "subaru" });
writeFileSync(new URL("subaru.svg", import.meta.url), svg);
console.log("subaru.svg", svg.length > 10000, svg.includes('aria-label="星図"'));
// subaru.svg true true
```

`@johnmorrisdotca/hoshi-stars/chart` (`chartSvg`) is 228.0 kB minified and gzipped, and `/chart/element` and `/chart/define` are 243.1 kB. Most of that is the bright star catalogue (147.9 kB). The rest is the boundaries, figures, Milky Way and black holes. The NGC and IC, nearby and faint stars are not included. The chart, My sky and flight elements use this family's view controls, `@johnmorrisdotca/kazoku-ui`, which is the package's only dependency. See [A sky chart in your page](sky-chart.md) for attributes, events and frameworks.

You can add your own dated points (an observing log or a comet's path), with a time range, a line joining a group and an event that tells you which one was clicked. See [Your own points on the chart](sky-chart-markers.md) and the demo's [markers page](https://johnmorrisdotca.github.io/hoshi-stars/markers.html).

You can also add the Moon and planets, at positions your page has calculated, as a plain `bodies` list. Each is drawn by its magnitude (the Moon with its phase) and named in English or Japanese, with an optional ecliptic line. The package imports no planet library. See [Planets and the Moon on the chart](sky-chart-bodies.md).

To draw your own chart from the data, a few lines of SVG are enough. Here is an example in React. The [guides](https://johnmorrisdotca.github.io/hoshi-stars/docs/) also cover Vue, Svelte, Angular, Vite, webpack, a plain `<script type="module">` from a CDN, Node and TypeScript.

```tsx
import { starColour, stars, type Star } from "@johnmorrisdotca/hoshi-stars";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const view = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };

function place(star: Star): { x: number; y: number } | undefined {
  const at = project("stereographic", star, view);
  return at && { x: 200 + at.x, y: 200 - at.y };
}

function orionSvg(): string {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Orion"><rect width="400" height="400" fill="#0b1020"/>`;
  for (const [a, b] of figureOf("Ori").segments) {
    const from = place(a);
    const to = place(b);
    if (from && to) svg += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#6f93e0"/>`;
  }
  for (const star of stars({ magnitude: 4 })) {
    const at = place(star);
    if (at) svg += `<circle cx="${at.x}" cy="${at.y}" r="${Math.max(1, 4.2 - star.magnitude * 0.7)}" fill="${starColour(star)}"/>`;
  }
  return svg + "</svg>";
}

export function Orion() {
  return <div dangerouslySetInnerHTML={{ __html: orionSvg() }} />;
}
```

If your page cannot run scripts, put the embed page in an iframe. The demo's "Put it in your page" panel writes the address for the chart you are viewing:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?proj=stereographic&ra=84&dec=0&zoom=1.5&mag=5&layers=lines,names&c=Ori"
      title="A chart of the sky around Orion"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## Star names and faint constellation lines

For a sky that your page draws itself, `@johnmorrisdotca/hoshi-stars/sky-labels` does two things:

- It chooses which of the brightest stars to name (by count or magnitude, in English or katakana), considering only stars in view and not covered by an object you describe.
- It lays out the 88 constellations as very faint lines. The figure under the pointer (over a line or star) or touched is drawn at full strength, with its name above it.

Names use Microma JP for Latin letters and kana, in small capitals, with a thin ring and the star's catalogue letter below. Load `MicromaJP-Regular.woff2` with `loadBodyLabelFont` from kazoku-ui (1.9.0 or later). If you host the font, keep both SIL Open Font License 1.1 notices with it. [Font credits](../../NOTICE.md).

Both are off until you turn them on (`star-names="12"`, `star-names-magnitude="1.5"`, `constellation-lines="0.16"`). The style is a setting (`LabelStyle`, or the CSS custom properties `--hoshi-label-*`). Nothing is redrawn at rest, and no memory is allocated while the view moves. The embed page reads the same attributes from its address. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) lists every setting.

```js
import { createFigureLines, createStarNames, discCover, labelStyleVars, lineStrengthFromAttribute, starNamesFromAttributes } from "@johnmorrisdotca/hoshi-stars/sky-labels";

// Your own sky: this one looks at Orion, 8 pixels to the degree, in a view 1280 by 720.
const project = (ra, dec, out) => {
  const across = ((ra - 84 + 540) % 360) - 180;
  out.x = 640 - across * 8;
  out.y = 360 - dec * 8;
  return Math.abs(across) < 80;
};
const view = { width: 1280, height: 720 };

// The names. The settings come from the page's attributes, star-names="5" here, and a look is a setting too.
const names = createStarNames({ ...starNamesFromAttributes("5", null), style: { case: "upper" } });
names.update(project, view);
console.log(names.labels.map((label) => label.text).join(", "));

// A body in front of the sky hides the stars behind it: here a disc over Sirius, and the next star is named instead.
const sirius = names.labels[0];
names.update(project, view, discCover(sirius.x, sirius.y, 30));
console.log(names.labels.map((label) => label.text).join(", "));

// The lines, from constellation-lines="0.3": every figure at that strength, the one under the pointer at full strength.
const lines = createFigureLines({ strength: lineStrengthFromAttribute("0.3") });
lines.update(project, view);
const orion = lines.figures.find((figure) => figure.abbreviation === "Ori");
lines.point(lines.segments[orion.start * 4], lines.segments[orion.start * 4 + 1]);
const other = lines.figures.find((figure) => figure !== lines.picked);
console.log(lines.picked.abbreviation, lines.name.text, lines.opacityOf(lines.picked), lines.opacityOf(other));

// The look as CSS custom properties, to set on the element that holds the labels.
console.log(labelStyleVars({ size: 14, case: "upper" })["--hoshi-label-size"]);

// SIRIUS, RIGEL, PROCYON, BETELGEUSE, ALDEBARAN
// RIGEL, PROCYON, BETELGEUSE, ALDEBARAN, POLLUX
// Ori Orion 1 0.3
// 14
```

`createFigureLines({ culture: japanese })` draws the figures of a sky culture instead of the 88 (昴 in the Japanese sky, labelled すばる in Japanese, or the mansions of the Chinese sky), with the same `update`, `point` and name. The [guide](sky-names-and-lines.md) has an example.

## The sky by distance

`@johnmorrisdotca/hoshi-stars/distance` returns the stars and galaxies within a limit (10, 50, 100, 500 or 1,000 light-years, or all), grouped into distance bands. Stars with uncertain distances are listed separately, with the range that their error allows, and stars with no distance are counted but not placed. The demo shows these layers on the sky map (a **Distance** row, a colour for each band, a legend with counts and `dist=100` in the address) and in 3D (`constellation-3d.html?mode=distance`, with the Earth in the middle and shells around it that you step through one at a time). This module adds no data. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the rules.

```js
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { galaxyDistance, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyInput, layersByDistance, nearbyInput, starInput, stepLimit } from "@johnmorrisdotca/hoshi-stars/distance";
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";

// Everything that has a place on the sky: the bright stars, the nearby stars and the Messier objects, each with the distance its table gives (or none).
const everything = [...stars().map(starInput), ...nearbyStars().map(nearbyInput), ...messier().map((object) => deepSkyInput(object, galaxyDistance(object)))];

// Step the limit out, 10 light-years at a time to start with, and see the sky fill shell by shell.
let limit = 10;
for (let step = 0; step < 6; step += 1) {
  const layers = layersByDistance(everything, { limit });
  console.log(`${limit}: ${layers.things.length} things; bands ${layers.counts.join(" ")}; ${layers.uncertain} uncertain; ${layers.unknown} with no distance`);
  limit = stepLimit(limit, 1);
}

// A star whose distance is uncertain is in no band: it is kept apart, with the range its error allows.
const rigel = layersByDistance(everything, { limit: 700 }).things.find((thing) => thing.name === "Rigel");
console.log(rigel.uncertain, Math.round(rigel.low), Math.round(rigel.high));

// 10: 9 things; bands 9 0 0 0 0 0; 0 uncertain; 3084 with no distance
// 50: 899 things; bands 9 667 0 0 0 0; 223 uncertain; 3084 with no distance
// 100: 4140 things; bands 9 667 877 0 0 0; 2587 uncertain; 3084 with no distance
// 500: 7525 things; bands 9 667 877 330 0 0; 5642 uncertain; 3084 with no distance
// 1000: 7595 things; bands 9 667 877 330 10 0; 5702 uncertain; 3084 with no distance
// Infinity: 7699 things; bands 9 667 877 330 10 37; 5769 uncertain; 3084 with no distance
// true 593 1483
```

## Filtering stars by distance and brightness

Every sky view in the package (`<hoshi-chart>`, `<hoshi-my-sky>`, `<hoshi-flight>` and `chartSvg`) can show only stars within a distance range in light-years (`distance-min`, `distance-max`) and no fainter than an apparent magnitude (`magnitude-limit`). `filter-bar` adds sliders for both. While a distance limit is set, stars with no known distance are hidden. Constellation lines and names stay. The values are short numbers that a site can keep in its address, and the element fires `hoshi-filter` as a slider moves. See [A sky chart in your page](sky-chart.md).

```html
<hoshi-chart constellation="Ori" distance-max="100" magnitude-limit="4.5" filter-bar></hoshi-chart>
```
