---
title: Planets and the Moon on the chart
section: how-to
order: 15
description: "Show the Moon and the planets on the sky chart from a list your page passes in: each is sized by its magnitude, the Moon shows its phase, names are in English or Japanese, a tap tells you which body it was, and an optional ecliptic line shows the Sun's yearly path."
---

[日本語](ja/sky-chart-bodies.md)

`<hoshi-chart>` and `chartSvg` can show the Moon, the planets and any other body whose position you have. This package calculates no positions and imports no package that does: **your page calculates where each body is** (with an ephemeris library of your choice, or your own code) and passes the chart a plain list. The chart draws each body at its position, sized by its magnitude, names it in the chart's language and shows the Moon's phase.

## A body

`SkyBody` is a plain object. You supply every field:

| Field | Means |
|---|---|
| `id` | What a tap reports. The Moon is `moon`, which is drawn as a disc with its phase. |
| `names` | `{ en, ja }`: the name written beside it, in English and in Japanese. The chart's language decides which; a missing one falls back to the other. |
| `ra`, `dec` | The position in degrees: right ascension 0 to 360 and declination -90 to 90 (the sky's longitude and latitude), in the same J2000 coordinates as the stars. A body whose position is not a finite number is not drawn. |
| `magnitude` | The apparent visual magnitude: how bright it looks, where a smaller number is brighter. A brighter body is drawn larger, up to magnitude -4.6 (Venus is larger than Sirius). A body fainter than the chart's faintest star at the current zoom (magnitude 5 at the opening zoom, 2.5 fainter for each tenfold zoom) is left out, except the Moon. |
| `phase` | The lit fraction of the disc, from 0 (new) to 1 (full, or a planet with no phase to show). A value outside that range is clamped to it. |
| `brightLimb` | Optional. Which side is lit: the position angle of the middle of the bright limb, in degrees from celestial north through east (the almanac convention). If omitted, the right side of the chart is lit. |
| `size` | Optional. The apparent diameter in arc-seconds. Without it, a body is a dot sized by its magnitude. With it, the disc is drawn at its true size when that is larger than the dot, and a disc at least 4 pixels wide shows its phase. |

The Moon is always a disc at least 7 pixels wide, even when its true size is smaller, so that its phase shows on a wide chart. The lit part is a crescent below half and gibbous above, facing the bright limb.

## In a page

Set the `bodies` property (an array) or the `bodies` attribute (JSON text); the last one set wins. Either list is [cleaned](#cleaning-a-list). A tap on a body sends `hoshi-pick` with `kind` `body`, its `id` and its `names`. To show the ecliptic, add `ecliptic` to `layers`.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The Moon and a planet on the chart</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart projection="equirectangular" ra="230" dec="-15" zoom="1.5" layers="milky lines names ecliptic" style="max-width: 640px"></hoshi-chart>
    <label><input id="line" type="checkbox" checked /> Ecliptic</label>
    <p id="card">Tap the Moon or Venus.</p>
    <script type="module">
      const chart = document.querySelector("hoshi-chart");
      chart.bodies = [
        { id: "moon", names: { en: "Moon", ja: "月" }, ra: 258.14, dec: -27.57, magnitude: -6.9, phase: 0.07, brightLimb: 282.5, size: 1773 },
        { id: "venus", names: { en: "Venus", ja: "金星" }, ra: 200.07, dec: -10.76, magnitude: -4.5, phase: 0.11 },
      ];
      chart.addEventListener("hoshi-pick", (event) => {
        const { kind, id, names } = event.detail;
        if (kind === "body") document.getElementById("card").textContent = `${names.en} (${names.ja}), ${id}`;
      });
      document.getElementById("line").addEventListener("change", (event) => {
        chart.setAttribute("layers", event.target.checked ? "milky lines names ecliptic" : "milky lines names");
      });
    </script>
  </body>
</html>
```

`hoshi-pick` sends a `ChartPick`, which for a body is `{ kind: "body", id, names }`. Taps elsewhere work as before.

| Attribute or property | Means |
|---|---|
| `bodies` | The bodies: an array (property) or JSON text (attribute). |
| `layers` | Include `ecliptic` to draw the ecliptic, the Sun's yearly path, as a dashed line. |

The chart redraws only when the list, the layers or the view change.

## As one SVG string

`chartSvg` takes the same `bodies` option, and `layers: ["ecliptic"]` adds the ecliptic. It does not read the clock.

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";

// The Moon and a planet as your own code worked them out: where (right ascension and declination, in degrees), how bright, and how much is lit.
const bodies = [
  { id: "moon", names: { en: "Moon", ja: "月" }, ra: 258.14, dec: -27.57, magnitude: -6.9, phase: 0.07, brightLimb: 282.5, size: 1773 },
  { id: "venus", names: { en: "Venus", ja: "金星" }, ra: 200.07, dec: -10.76, magnitude: -4.5, phase: 0.11 },
];

// A wide view with the Sun's yearly path, the ecliptic, drawn dashed under them.
const svg = chartSvg({ width: 640, height: 400, projection: "equirectangular", ra: 230, dec: -15, zoom: 1.5, layers: ["milky", "lines", "names", "ecliptic"], bodies });
writeFileSync(new URL("planets.svg", import.meta.url), svg);

console.log("planets.svg", (svg.match(/data-body=/g) ?? []).length, "bodies,", svg.includes('data-layer="ecliptic"') ? "with" : "without", "the ecliptic");
// planets.svg 2 bodies, with the ecliptic
```

## The ecliptic

The ecliptic is the great circle the Sun appears to follow over a year. The chart calculates it itself by tilting the equator about the March equinox by the mean obliquity of the ecliptic at J2000, 84,381.406 arc-seconds (23.4393 degrees), the constant published with the IAU 2006 precession model. It is the J2000 ecliptic, in the same coordinates as the stars, so it does not move. `eclipticToEquatorial(longitude, latitude)` and `eclipticLine(step)` give the same line as numbers, and `OBLIQUITY_J2000` is the constant.

## How big a body is drawn

`bodyRadius(magnitude, limit, grow)` returns the radius in pixels of a body's dot, as the chart calculates it: the rule for stars (brighter is larger), extended to magnitude -4.6 so that Venus is larger than Sirius. `limit` is the chart's `magnitude` setting (the faintest star at the opening zoom) and `grow` is how much the zoom enlarges a dot (1 at the opening zoom). Before zoom enlargement, a dot is never smaller than 1.4 pixels. A body with a `size` is drawn at its true size when that is larger than this radius.

```js
import { bodyRadius } from "@johnmorrisdotca/hoshi-stars/chart";

console.log(bodyRadius(-4.4, 5, 1) > bodyRadius(1.2, 5, 1)); // true
console.log(bodyRadius(20, 5, 1)); // 1.4
console.log(bodyRadius(1.2, 5, 2) / bodyRadius(1.2, 5, 1)); // 2
```

## Cleaning a list

`normaliseBodies(list)` cleans a list from `JSON.parse` as the `bodies` attribute does: an entry with no id, position or magnitude is dropped, a missing name falls back to the other language (then to the id), an invalid `phase` counts as full, an invalid `size` is dropped, and where two entries have the same id the first is kept. The property and `chartSvg` clean lists the same way, so a messy list never throws.

## The demo

The [chart demo](https://johnmorrisdotca.github.io/hoshi-stars/) has a **Planets and Moon** control. It shows **a fixed sample, not live positions**: the Moon and the bright planets at 00:00 UTC on 12 November 2026, calculated once with our own formulas and typed in, so that you can see the Moon's phase and the planets sized by magnitude. The **Ecliptic** layer is in the same row as the other layers. The sample never changes; your own page passes in current values.
