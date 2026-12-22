---
title: Sheets, charts and labels
section: how-to
order: 42
description: Printable sheets, See my sky, a chart in your page, names and lines, the sky by distance and the filters.
---

[日本語](ja/tour-charts.md)

## Printable sheets

`@johnmorrisdotca/hoshi-stars/sheets` draws four printable things as SVG strings measured in millimetres: connect-the-dots constellations (`dotsSvg`: dots sized by brightness and numbered in drawing order, at three levels, with an answer page), the constellations that suit a latitude (`skyForLatitude`, `regionGuideSvg`), a cut-out star wheel for a latitude (`starWheelDisc`, `starWheelPlate`, `starWheelPoster`) and a sky map for a month (`skyMapSvg`), with `DOT_LEVELS`, `WHEEL_LATITUDES` (20 to 70), `dotsSubtitle` (a constellation's name meaning for a title) and `whyFamous` (a note on a few famous ones). English and Japanese, a `kid` type (large, thick lines) and a `normal` one, and no dependency: the [demo](https://johnmorrisdotca.github.io/hoshi-stars/kids.html) puts them in kazoku-ui's print layout (header with the brand and a Name box, footer with credits, version and a QR code) on A4 or US Letter, with a country and region picker, and [ready-made PDFs](https://johnmorrisdotca.github.io/hoshi-stars/pdf/) are built with the site. [The guide](printable-sheets.md) has the details.

Hoshi Stars renders the sky as pictures and pages only. It has no ordering, checkout, print-lab or engraving code.

```ts
import { dotsSvg, skyForLatitude } from "@johnmorrisdotca/hoshi-stars/sheets";

const page = dotsSvg("Cru", { level: "easy", widthMm: 184.6, heightMm: 190, lang: "en" });
const sydney = skyForLatitude(-33.9);
console.log(page.includes("Join the dots from 1 to"), sydney.find((one) => one.constellation.abbreviation === "UMi")?.standing); // true never
```

## See my sky

`<hoshi-my-sky>` is the sky as someone standing outside sees it, at a place and a moment: a horizon with N, E, S and W, stars and constellations where they really are, the Moon in its real phase with its % lit and its rise and set, the planets that are up, and a dark ground under the horizon. A drag turns you round and up. With no `time` it is live. The maths is pure and tested, and is its own import:

```js
import { skyReport } from "@johnmorrisdotca/hoshi-stars/my-sky";

const report = skyReport({ latitude: 49.28, longitude: -123.12 }, new Date("2026-11-17T04:00:00Z"));
console.log(Math.round(report.moon.phase.illuminated * 100), report.moon.phase.name, report.planets.filter((p) => p.up).map((p) => p.id).join()); // 47 first-quarter saturn
```

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm"></script>
<hoshi-my-sky latitude="49.28" longitude="-123.12" style="height: 80vh"></hoshi-my-sky>
```

Set `target` (`planet:mars`, `moon`, `constellation:Ori`, a star's id or a point of your own) and it turns to the thing, rings it and says whether it is up; `marks` draws a page's own points. The attributes, the events, the Moon, planet and camera functions and how to open it from a button are in [See my sky](my-sky.md), and the [My sky page](https://johnmorrisdotca.github.io/hoshi-stars/my-sky.html) of the demo is the element with a place and a time to choose.

## Put a chart in a page

The demo's sky chart is an element: `<hoshi-chart>` draws the bright stars on any of seven projections, with the Milky Way, the figures' lines, the names, the boundaries, the deep-sky objects and the black holes, in English or Japanese and in the Western, Japanese or Chinese sky. A drag moves it, a pinch or Ctrl and the wheel zoom, and a tap says what it landed on (`hoshi-pick`).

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

The same drawing as one SVG string, with no DOM and no clock, for a server, a build or a print:

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const svg = chartSvg({ width: 800, height: 500, ra: 56.9, dec: 24.1, zoom: 8, culture: japanese, lang: "ja", constellation: "subaru" });
writeFileSync(new URL("subaru.svg", import.meta.url), svg);
console.log("subaru.svg", svg.length > 10000, svg.includes('aria-label="星図"'));
// subaru.svg true true
```

`@johnmorrisdotca/hoshi-stars/chart` (`chartSvg`) is 224.2 kB minified and gzipped, and `/chart/element` and `/chart/define` 245.4 kB: the bright catalogue (146.7 kB) with the boundaries, the figures, the Milky Way and the black holes, and none of the NGC and IC, nearby or faint stars. The custom elements for the chart, My sky and flight use the family's view controls, `@johnmorrisdotca/kazoku-ui`, this package's one dependency. The attributes, the events and the frameworks are in [A sky chart in your page](sky-chart.md).

Your own dated points go on it too (an observing log, a comet's track), with a time range, a track joining a group and a click that says which: see [Your own points on the chart](sky-chart-markers.md) and the [markers page](https://johnmorrisdotca.github.io/hoshi-stars/markers.html) of the demo.

The Moon and the planets your page has worked out go on it as a plain `bodies` list (each by its magnitude, the Moon with its phase, named in English or Japanese, with an optional ecliptic line), and the package imports no planet package: see [Planets and the Moon on the chart](sky-chart-bodies.md).

To draw your own from the numbers, a chart is a few lines of SVG. In React, for example (Vue, Svelte, Angular, Vite, webpack, a plain `<script type="module">` from a CDN, Node and TypeScript are in the [guides](https://johnmorrisdotca.github.io/hoshi-stars/docs/)):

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

For a page that cannot run script, use the embed page in an iframe; the demo's "Put it in your page" panel writes the address for the chart you are looking at:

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

## Names on the stars and faint constellation lines

For a sky your page draws itself, `@johnmorrisdotca/hoshi-stars/sky-labels` chooses which of the brightest stars get a name (a count or a magnitude, in English or katakana, only those in view and not behind a body you say covers them) and lays out the 88 constellation figures as very faint lines, with the figure the pointer is on (a line or a star of it), or that is touched, at full strength and its name clear above it. The names use Microma JP for Latin letters and kana, with Latin small capitals, a thin ring and the catalogue letter underneath. Load `MicromaJP-Regular.woff2` with kazoku-ui's `loadBodyLabelFont` (1.9.0 or later). If you host the font, keep both SIL Open Font License 1.1 notices beside it. [Font credits](../../NOTICE.md).

Both are off until asked for (`star-names="12"`, `star-names-magnitude="1.5"`, `constellation-lines="0.16"`), the look is a setting (`LabelStyle`, or CSS custom properties `--hoshi-label-*`), nothing is redrawn at rest and nothing is allocated while it moves. The embed page reads the same attributes from its address. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has every setting.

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

`createFigureLines({ culture: japanese })` lays out a sky culture's figures instead of the 88 (the Japanese sky's 昴, named すばる in Japanese; the Chinese sky's mansions), with the same `update`, `point` and name; the [guide](sky-names-and-lines.md) has an example.

## The sky by distance

`@johnmorrisdotca/hoshi-stars/distance` gives the stars and galaxies out to a limit (10, 50, 100, 500 or 1,000 light-years, or all), each in the band of its distance. A star whose distance is uncertain is kept apart, with the range its error allows, and one with no distance is counted and never placed. The demo draws the layers on the sky map (a **Distance** row, a colour for each band, a legend with the counts, `dist=100` in the address) and in 3D (`layers-3d.html`, the Earth in the middle, shells round it, stepped out one at a time). Nothing here adds data. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the rules.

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

## Filter the stars by distance and brightness

Every sky the package draws (`<hoshi-chart>`, `<hoshi-my-sky>`, `<hoshi-flight>` and `chartSvg`) can keep only the stars inside a distance range in light-years (`distance-min`, `distance-max`) and no fainter than an apparent magnitude (`magnitude-limit`); `filter-bar` shows the two bars. A star with no known distance is hidden while a distance is set; the constellation lines and names stay. The values are short numbers, so a site can keep them in its address; the element sends `hoshi-filter` as a bar moves. See [A sky chart in your page](sky-chart.md).

```html
<hoshi-chart constellation="Ori" distance-max="100" magnitude-limit="4.5" filter-bar></hoshi-chart>
```
