---
title: Sky charts
section: how-to
order: 5
description: Draw stars, constellation lines and boundaries on a flat chart with any of the seven projections, and convert a point on the chart back into sky coordinates.
---

[日本語](ja/sky-charts.md)

The package provides the data and calculations for a chart, and you do the drawing (SVG, canvas or print). The [demo](https://johnmorrisdotca.github.io/hoshi-stars/) is one example. Its source is in `demo/demo.ts` and `src/chart/` in the repository.

## Sky conditions

In the demo, choose **Twilight colours** and move **Sun altitude** to see the sky change from night to day. The Bortle scale runs from 1 for a dark site to 9 for a city centre. It sets an estimated limit for faint stars and fades the Milky Way and zodiacal light. Turn on **Milky Way** to adjust its brightness.

**Horizon** and **Zodiacal light** show a sample sky at the equator, 0° longitude, on 12 November 2026 at 00:00 UTC. The glow uses the smooth dust cloud described by Kelsall et al. (1998, ApJ 508, 44, table 2). The drawing assumes that dust scatters sunlight equally in every direction. These controls are local to the page.

## At the telescope

Turn on **Red night mode** below the chart in the demo to dim the page and show it in red. Choose **Save PNG** or **Save SVG** to keep the view in its current colours. If the chart shows photos, the file includes them and their credits.

Choose **A4** or **Letter** under **Paper**, then **Print chart**. The printout uses black ink on white paper and adds the coordinate grid and names. It leaves out the photos and the Milky Way. The demo picks the paper orientation to match the chart.

## The seven projections

`/projection` has `stereographic`, `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide` and `hammer`. `project(kind, point, { centre, scale })` returns the chart position of a point in the sky, and `unproject` does the reverse:

```js
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };
const betelgeuse = { rightAscension: 88.79, declination: 7.41 };
const at = project("stereographic", betelgeuse, options);
console.log(at.x < 0, at.y > 0);
console.log(unproject("stereographic", at, options).declination.toFixed(2));
// true true
// 7.41
```

The chart shows the sky as you see it looking up: north is up and east is to the left, so `x` is smaller for a larger right ascension. `y` increases upward, so flip it for a screen (`200 - at.y`). A point that is not on the visible side returns `undefined`: the far hemisphere for `orthographic` and `gnomonic`, and the antipode (the opposite point) for `stereographic`. `mirror: true` uses the map convention with east on the right, and `rotation` rotates the chart.

## A chart as SVG

```js
import { starColour, stars } from "@johnmorrisdotca/hoshi-stars";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const view = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };
const place = (star) => {
  const at = project("stereographic", star, view);
  return at && { x: 200 + at.x, y: 200 - at.y };
};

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
console.log((svg + "</svg>").length > 1000);
// true
```

That is all there is to it. [Plain HTML and a CDN](html-and-cdn.md), [Bundlers](bundlers.md) and [Frameworks](frameworks.md) show how to put the same drawing in a page.

## The Milky Way

`/milky-way` is a small brightness map of the Milky Way (about 11 kB of numbers) made from star counts and a dust map, with the bright core toward Sagittarius and the dust lanes (the Great Rift, the Coalsack, the Cygnus Rift) as darker areas. `milkyWayBrightness(point)` returns the brightness toward a point, from 0 (dark sky) to 1 (the core). `milkyWayBands(levels)` cuts the map into ribbons of sky points, one set for each level, which you fill as soft bands under the stars:

```js
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const core = milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 });
const pole = milkyWayBrightness({ rightAscension: 192.9, declination: 27.1 });
console.log(core > pole);

let paths = "";
for (const band of milkyWayBands([0.15, 0.35, 0.6])) {
  for (const strip of band.strips) {
    const edge = [...strip.upper, ...strip.lower.slice().reverse()].map((p) => project("hammer", p, { centre: { rightAscension: 0, declination: 0 }, scale: 100 }));
    if (edge.every(Boolean)) paths += `<path d="M${edge.map((p) => `${200 + p.x} ${150 - p.y}`).join("L")}Z" fill="#9fb0e6" fill-opacity=".2"/>`;
  }
}
console.log(paths.length > 1000);
// true
// true
```

Each strip is the polygon formed by `upper` forward and then `lower` backward. Fill the levels one after another at low opacity so that they build up, and blur the group a little for soft edges. You have to cut a strip that crosses the edge of an `equirectangular`, `mollweide` or `hammer` map, or that reaches the far side of a hemisphere (`milkyWay` in `src/chart/milky-layer.ts` shows how). The demo's **Milky Way** button turns the layer on and off, and `layers=milky` appears in the address, also on the embed page. The bands are pale on a dark background by default.

The grid has cells of 1 degree of galactic longitude by 0.5 degrees of latitude, with 32 brightness levels. It is meant for shading, not measurement. `toGalactic` and `fromGalactic` convert between right ascension and declination and galactic longitude and latitude. [Data and licences](data-and-licences.md) says where the data comes from.

### A texture for a WebGL sky

`milkyWayTexture(options)` draws the map as an image of the whole sky, twice as wide as it is high, for a WebGL sky sphere or a canvas. The horizontal axis is right ascension (0 at the left) and the vertical axis is declination (+90 at the top), or galactic longitude and latitude with `frame: "galactic"`. A colour ramp turns brightness into colour (`MILKY_WAY_NIGHT_RAMP` by default: transparent where there is no Milky Way, then a faint blue glow, a grey-white band and a warm core, becoming more opaque as it brightens), so you can lay it directly over a dark sky:

```js
import { milkyWayTexture } from "@johnmorrisdotca/hoshi-stars/milky-way";

const { width, height, data } = milkyWayTexture({ width: 1024 });
console.log(width, height, data.length === width * height * 4);
// 1024 512 true
```

`data` has red, green, blue and alpha values for each pixel, from the top row down, the format that `ImageData` and WebGL textures use (three.js: `new DataTexture(data, width, height)` with `flipY` true and `colorSpace` `SRGBColorSpace`). Seen from inside a sphere, the sky is mirrored compared with a map, so flip the texture horizontally (`wrapS = RepeatWrapping`, `repeat.x = -1`). `width` is an even number from 16 to 4096, 2048 by default (about 0.18 degrees per pixel). Painting it takes a few tenths of a second, so do it once and keep the result.

The texture reads the map with a `detail` setting (0 to 2, 1 by default; `milkyWayBrightness(point, { detail })` takes the same). The grid is interpolated with smooth curves, and each value is pushed away from the average of the surrounding degree or two, so the Great Rift, the Coalsack and the Cygnus Rift look narrower and darker and the neighbouring star clouds brighter. This only sharpens what is in the grid. It adds no noise or invented detail, so the lanes are no finer than the grid's 0.5 degrees.

## Design decisions

- **Wide charts.** `equirectangular`, `mollweide` and `hammer` charts have an edge where right ascension wraps around. A line between two stars on opposite sides of it would cross the whole chart, so skip segments whose ends are more than half the chart apart.
- **Zoom and scale.** `scale` is the radius of the sky in your units. To drag the sky with a finger, use `unproject` to find the sky point under the pointer before and after (the demo does this). The demo zooms from 0.1 to 8000, where 1 fits the whole projection (the whole sky, or a hemisphere) in view. At 0.1 the whole sky is a small cluster in the middle, and zooming out further only leaves a dot.
  - **Upper limit.** The limit is 8000, chosen for the smallest deep-sky object with a picture, the Ring Nebula (M57, 1 arc-minute across in the package's table). In pixels, one arc-minute is 0.000073 × the zoom × the chart's shorter side, so at 8000 the Ring fills about 0.58 of the shorter side on any size of chart, and the chart is about 3 arc-minutes across.
  - **Pictures.** A picture is never enlarged beyond its own resolution. (An address can still ask for more zoom, and the picture is then drawn dimmed rather than left out.) Where a picture is under the point you zoom about, the demo stops at the zoom where one pixel of the finest picture there equals one pixel of the chart (`pictureZoomCap` in `src/chart/view-math.ts`), and zooming out starts from there. Survey pictures, at 1 to 3 arc-seconds per pixel, limit the zoom to between about 300 and 2,000 (M91 about 600 to 1,000, M51 about 2,000, depending on the chart size). With the Ring's Hubble picture, at 0.16 arc-seconds per pixel, zooming does not stop until about 7,000 to 8,000.
  - **Stars.** Past about 200, no new faint stars appear, because UCAC4 goes only to magnitude 12, so zooming further shows a smaller part of the same stars and tiles.
  - **Long lines.** Allow for lines that run far off screen. A segment between two stars 20 degrees apart is 24,000 pixels long at 500 and 380,000 at 8000, so cull lines by whether they cross the chart, not by how far away their ends are.
- **Controls.** The demo and embed page use this family's shared view controller (`@johnmorrisdotca/kazoku-ui/view-controls`). Drag to turn the sky, pinch or use Ctrl or Command with the mouse wheel to zoom about the pointer, and use `+`, `-`, the arrow keys and `0` when the chart has focus. In the opening view, the wheel alone scrolls the page. Once zoomed in, it moves the sky.
- **Which stars.** `stars({ magnitude })` takes the faintest magnitude to include. Draw fewer when the chart is small and more as you zoom in. The demo's slider goes from 2 to 6.
- **Your sky tonight.** `/sky` returns altitude and azimuth for a place and time, with optional refraction, for a chart of the sky overhead (`horizontal`). `horizontalFrom` does the same for another planet.
- **Which constellation was tapped.** `unproject` the tap and pass the result to `constellationAt`.
