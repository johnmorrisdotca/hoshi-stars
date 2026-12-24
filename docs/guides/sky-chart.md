---
title: A sky chart in your page
section: how-to
order: 13
description: "Add the demo's sky chart to your own page, as the <hoshi-chart> element with pan and zoom controls or as an SVG string from chartSvg for a server, a build or printing. Covers attributes, events, bundle sizes and frameworks."
---

[日本語](ja/sky-chart.md)

The demo's sky chart is part of the package. It draws the 5,080 bright stars of the Yale Bright Star Catalogue in any of seven projections, with the Milky Way, constellation lines, names, constellation boundaries, deep-sky objects, black holes and a grid. It is available in English and Japanese, and shows the Western, Japanese or Chinese sky. You can use it in two ways:

- `<hoshi-chart>` (from `@johnmorrisdotca/hoshi-stars/chart/element`, registered by `/chart/define`): an element that fills its container, pans and zooms, and reports what was tapped.
- `chartSvg` (from `@johnmorrisdotca/hoshi-stars/chart`): the same drawing as an SVG string, with no DOM or clock, for a server, a build, printing or a page that cannot run a script element.

## The element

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

Drag to move the sky. Pinch, or use Ctrl (Command) with the mouse wheel, to zoom about the pointer. The arrow keys pan, `+` and `-` zoom, and Home or `0` returns to the opening view. Tapping a star, a deep-sky object, a black hole or a constellation selects it and fires `hoshi-pick`. The element redraws only when something changes, so it does no work while at rest.

| Attribute | Meaning |
|---|---|
| `projection` | `stereographic` (the default), `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide` or `hammer`. |
| `ra`, `dec` | The centre of the chart in degrees: right ascension and declination, the sky's longitude and latitude. The default is 84 and 0 (Orion). |
| `zoom` | The chart's zoom level. Unlike other controls in this package family, 1 is not the opening view (Fit). At 1, the projection's whole sky (or a hemisphere) fits the shorter side, and larger values are closer. If omitted, the projection's opening zoom for the element's size is used: about 90 degrees of sky across (60 under 600 pixels wide), which is 3.86 for a 640 by 400 stereographic chart. Home and `0` return to it. |
| `zoom-min`, `zoom-max` | The zoom range on the same scale, 0.1 to 500. `zoom-max` can be raised to 8000, the range that the deep-sky pictures need (they come in a later version). |
| `magnitude` | The faintest star shown at the opening zoom (default 5). Zooming in shows fainter stars, as a telescope does. |
| `layers` | The layers to draw, separated by spaces: `milky lines boundaries names deep holes ecliptic grid`. The default is `milky lines names grid`, and an empty value draws only the stars. |
| `constellation` | A constellation to highlight, with its boundary: `Ori`, or a figure's id in the Japanese and Chinese skies. Changing it overrides a selection made by tapping. |
| `culture` | `western` (the default), `japanese` or `chinese`. The Japanese and Chinese figures are loaded only when requested. |
| `picked` | A selected star (HR number, `2491` for Sirius) or Messier object (`M42`). Changing it overrides a selection made by tapping. |
| `lang` | `en` or `ja`. If omitted, the nearest `lang` attribute above the element is used, and changes to it are followed. |
| `theme` | `light` or `dark`, for the focus ring. The sky is dark in both. |
| `show-uncertainty` | Draws grade C stars (rough or missing distance; see [How well a star is known](accuracy.md)) dimmer, so that well-measured stars stand out. Off by default. The property is `showUncertainty`. It only changes how a star is drawn. |
| `controls="none"` | No pan or zoom controls: a still picture. |
| `bodies` | Planets, the Moon and other bodies whose positions your page has calculated, drawn by magnitude, and the Moon with its phase (see [Planets and the Moon on the chart](sky-chart-bodies.md)). The `ecliptic` layer draws the Sun's yearly path. |
| `markers`, `time-from`, `time-to`, `time-fade`, `tracks` | Your own dated points on the chart, the range of days shown and the lines that join a group (see [Your own points on the chart](sky-chart-markers.md)). |

| Event | `detail` |
|---|---|
| `hoshi-pick` | `ChartPick`: `{ kind, id, abbreviation? }`. The values of `kind` are listed below. |
| `hoshi-view` | `ChartViewDetail`: `{ projection, ra, dec, zoom, final }`, fired as the view changes. `final` is `true` once the movement has stopped. |
| `hoshi-marker` | `ChartMarkerDetail`: `{ marker, id, index, source }`, fired when one of your `markers` is clicked, tapped or chosen with Enter or Space. |

| `kind` | `id` and other fields |
|---|---|
| `star` | the HR number, with `accuracy`: `{ grade, lightYearsRange, positionResolutionArcsec }`, which are the grade (A, B or C), the distance range in light-years (`null` if there is none) and the size of the last digit of the position in arc-seconds |
| `deep` | a designation such as `M42` |
| `hole` | an id such as `cygnus-x-1` |
| `figure` | the figure's id, with `abbreviation` for a constellation |
| `body` | the `id` of one of your `bodies`, with its `names` |
| `none` | nothing was hit |

`element.setView({ ra, dec, zoom })` moves the view from code, and `element.view` returns the current view (type `View`). `HoshiChartElement` is the class, `CHART_TAG` is the tag name and `defineChart(registry?)` registers it. It registers only once, so loading it twice, or loading two copies of the package, does not throw.

**The controls come from kazoku-ui.** `@johnmorrisdotca/kazoku-ui`, which has the view controls shared by this family of packages, is the only dependency. npm installs it with this package, and jsDelivr's `/+esm` loads it automatically. Only `/chart/element` and `/chart/define` use it. `chartSvg` and the other entry points do not load it.

## How well a star is known

Tapping a star reports how reliable its data is. The `accuracy` field of the `hoshi-pick` detail has its grade, its minimum and maximum distance (one standard error of the parallax either way; the maximum is `Infinity` if the error is as large as the parallax) and the resolution of its position. The grades are those of `/accuracy` (see [How well a star is known](accuracy.md)). The `show-uncertainty` attribute (or `showUncertainty` in `chartSvg`) draws grade C stars at 45% opacity (`UNCERTAIN_OPACITY`) and marks each with `data-uncertain="C"`. Grades A and B are drawn normally. The pure functions behind this, `pickAccuracy(star)` and `dimsForUncertainty(star)`, are exported from `/chart`.

```js
import { writeFileSync } from "node:fs";
import { chartSvg, pickAccuracy } from "@johnmorrisdotca/hoshi-stars/chart";
import { starByName } from "@johnmorrisdotca/hoshi-stars";

// Orion with the stars of grade C (a rough or missing distance) drawn dimmer.
const svg = chartSvg({ width: 640, height: 400, constellation: "Ori", showUncertainty: true });
writeFileSync(new URL("orion-uncertain.svg", import.meta.url), svg);

// What a pick says of Betelgeuse: its grade, the distance range in light-years and the position resolution in arc-seconds.
const { grade, lightYearsRange, positionResolutionArcsec } = pickAccuracy(starByName("Betelgeuse"));
console.log("orion-uncertain.svg", svg.includes('data-uncertain="C"'), grade, lightYearsRange.map(Math.round).join("-"), Math.round(positionResolutionArcsec * 10) / 10);
// orion-uncertain.svg true B 480-640 1.5
```

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>How well is the star known?</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart ra="88.79" dec="7.41" zoom="12" show-uncertainty style="width: 640px; height: 400px"></hoshi-chart>
    <p id="card">Tap a star.</p>
    <script type="module">
      document.querySelector("hoshi-chart").addEventListener("hoshi-pick", (event) => {
        const { kind, id, accuracy } = event.detail;
        if (kind !== "star") return;
        const [low, high] = accuracy.lightYearsRange ?? [];
        const range = low === undefined ? "no stated range" : `${Math.round(low)} to ${Math.round(high)} light-years`;
        document.getElementById("card").textContent = `HR ${id}: grade ${accuracy.grade}, ${range}, position to ${accuracy.positionResolutionArcsec} arc-seconds`;
      });
    </script>
  </body>
</html>
```

## Filter by distance and brightness

Two filters limit which stars are shown: a **distance** range in light-years and a **brightness** limit, which is the faintest apparent magnitude to keep (smaller is brighter, and the naked eye reaches about 6). They work on every sky view in the package: `<hoshi-chart>`, `<hoshi-my-sky>`, `<hoshi-flight>` (where distance and magnitude are as seen from the camera) and `chartSvg`, which takes them as options. Only star dots and star names are filtered. Constellation lines and names stay.

```js
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { starFilterFromText, starPasses } from "@johnmorrisdotca/hoshi-stars/star-filter";

// Orion with only the stars within 100 light-years that are no fainter than magnitude 4.5: the lines of the figures stay.
const all = chartSvg({ width: 640, height: 400, constellation: "Ori" });
const near = chartSvg({ width: 640, height: 400, constellation: "Ori", distanceMax: 100, magnitudeLimit: 4.5 });
const dots = (svg) => (svg.match(/<circle/g) ?? []).length;
console.log(dots(near) < dots(all), near.includes("<path"));

// The same limits as the text of the attributes, and the rule for one star: with a distance limit set, a star with no known distance is hidden.
const filter = starFilterFromText("20", "any", "4.5");
console.log(JSON.stringify(filter), starPasses(filter, 3, 40), starPasses(filter, 3, undefined));
// true true
// {"distanceMin":20,"magnitudeLimit":4.5} true false
```

| Attribute | Property | Meaning |
| --- | --- | --- |
| `distance-min` | `distanceMin` | Show only stars at least this far away, in light-years. No limit if omitted (property: 0). |
| `distance-max` | `distanceMax` | Show only stars no farther than this, in light-years. No limit if omitted (property: `Infinity`). |
| `magnitude-limit` | `magnitudeLimit` | Hide stars fainter than this, however far you zoom in. `magnitude` sets the faintest star at the opening zoom and goes fainter as you zoom. This is a fixed limit on top of that. |
| `filter-bar` | | Shows two sliders over the sky, one for the distance range (nearest and farthest) and one for the brightness limit. They are labelled range inputs, in English and Japanese. In a container narrower than 520 pixels they start collapsed, and `filter-bar="open"` keeps them open. |

- **Stars with no known distance.** About half of the bright stars have no measured distance. They are shown while there is no distance limit, and **hidden as soon as `distance-min` or `distance-max` is set**, because a star with an unknown distance cannot be shown to be in the range. The filter bar says how many stars this is. A magnitude limit alone never hides them.
- **Values in a URL.** The attributes are plain numbers (`distance-max="100"`, `magnitude-limit="4.5"`), rounded to 3 significant figures. `any`, `off` or an empty value means no limit. `starFilterToText` and `starFilterFromText`, from `@johnmorrisdotca/hoshi-stars/star-filter`, write and read them, for a site that stores the filter in its address.
- **Event.** A filter bar sets the attributes, and the element fires `hoshi-filter` with `{ distanceMin, distanceMax, magnitudeLimit, final }`. `final` is `false` while a slider is being dragged and `true` when it is released (update your address then, as the demo does with `dmin`, `dmax` and `mlim`). Screen readers announce the slider's value (for example "100 ly" or "4.5 mag"), and a line below shows how many stars match.
- **Performance.** The filter is applied to the data, not to each star on each frame. The matching stars are calculated once per filter (in the flight view, once per position and filter), and a redraw just looks them up. A page that does not use the filters does not load the code.
- **Your own filter bar.** The parts of the built-in bar are exported:

  | Module | Exports |
  |---|---|
  | `@johnmorrisdotca/hoshi-stars/star-filter` | `STAR_FILTER_ATTRIBUTES` (attribute names), `DISTANCE_STOPS` and `MAGNITUDE_STOPS` (the values the sliders snap to), `distanceStep`, `distanceOfStep`, `magnitudeStep` and `magnitudeOfStep` (convert between values and slider positions), `normaliseStarFilter` (drops limits that have no effect), `starFilterActive` (whether any limit is set), `distanceNarrowed` (whether distance is limited, which hides stars of unknown distance) and `starFilterKey` (a string for each filter, to use as a cache key) |
  | `/star-filter/bright` | `brightCount` (how many stars a filter keeps and how many have no distance), `brightShown` and `brightWithoutDistance` |
  | `/star-filter/bar` | `mountFilterBar` (adds the sliders to any element), `FILTER_BAR_STYLE` (their CSS), `filterOf` and `setFilterOf` (read and write the filter on an element's attributes), `starFilterWords` and `starFilterSummary` (labels and the count line, in English and Japanese) |

## As an SVG string

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const svg = chartSvg({ width: 800, height: 500, ra: 56.9, dec: 24.1, zoom: 8, culture: japanese, lang: "ja", constellation: "subaru" });
writeFileSync(new URL("subaru.svg", import.meta.url), svg);
console.log("subaru.svg", svg.length > 10000, svg.includes('aria-label="星図"'));
// subaru.svg true true
```

`chartSvg(options)` takes these options:

| Option | Meaning |
|---|---|
| `width`, `height` | the size of the drawing |
| `projection`, `ra`, `dec`, `zoom`, `magnitude` | as for the element's attributes |
| `layers` | a list of `CHART_LAYERS` |
| `lang` | `en` or `ja` |
| `culture` | the culture object, imported from `@johnmorrisdotca/hoshi-stars/cultures/japanese` or `/chinese`, so a page loads only the one it draws |
| `constellation`, `picked`, `showUncertainty` | as for the element |
| `bodies` | planets and the Moon (see [Planets and the Moon on the chart](sky-chart-bodies.md)) |
| `markers`, `timeRange`, `tracks` | your own points (see [Your own points on the chart](sky-chart-markers.md)) |
| `label` | the accessible name, "Star chart" or 星図 |

It returns an `<svg>` with a `viewBox` of that size and its own dark background. It reads no clock and fetches nothing.

Names are positioned according to the width of their text, measured with a canvas where there is a document and otherwise with a built-in table, so a browser and a server may place a name a pixel or two apart. To get the same SVG everywhere, pass `measure: (text, font) => width` (using a font's metrics, or a fixed width per character). The types are `ChartSvgOptions` and `ChartLayer`.

## With a bundler or framework

The element uses only the DOM. Import `/chart/define` once, then use `<hoshi-chart>` like any other element.

With Vite or another bundler:

```ts no-run
import "@johnmorrisdotca/hoshi-stars/chart/define";
import type { ChartPick } from "@johnmorrisdotca/hoshi-stars/chart/element";

document.querySelector("hoshi-chart")!.addEventListener("hoshi-pick", (event) => {
  const { kind, id } = (event as CustomEvent<ChartPick>).detail;
  document.getElementById("picked")!.textContent = `${kind} ${id ?? ""}`;
});
```

React:

```tsx
import "@johnmorrisdotca/hoshi-stars/chart/define";
import type { ChartPick } from "@johnmorrisdotca/hoshi-stars/chart/element";
import { createElement, useEffect, useRef, useState } from "react";

export function SkyChart() {
  const chart = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState("Tap a star.");
  useEffect(() => {
    const element = chart.current!;
    const onPick = (event: Event) => {
      const { kind, id } = (event as CustomEvent<ChartPick>).detail;
      setPicked(`${kind} ${id ?? ""}`);
    };
    element.addEventListener("hoshi-pick", onPick);
    return () => element.removeEventListener("hoshi-pick", onPick);
  }, []);
  return (
    <>
      {createElement("hoshi-chart", { ref: chart, constellation: "Cyg", layers: "milky lines names" })}
      <p>{picked}</p>
    </>
  );
}
```

Vue: set `isCustomElement` in the plugin options so that Vue leaves the tag to the browser (`vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("hoshi-") } } })`):

```vue
<script setup lang="ts">
import "@johnmorrisdotca/hoshi-stars/chart/define";
import type { ChartPick } from "@johnmorrisdotca/hoshi-stars/chart/element";
import { ref } from "vue";

const picked = ref("Tap a star.");
const onPick = (event: Event) => {
  const { kind, id } = (event as CustomEvent<ChartPick>).detail;
  picked.value = `${kind} ${id ?? ""}`;
};
</script>

<template>
  <hoshi-chart constellation="Lyr" layers="milky lines names" @hoshi-pick="onPick"></hoshi-chart>
  <p>{{ picked }}</p>
</template>
```

Svelte:

```svelte
<script lang="ts">
  import "@johnmorrisdotca/hoshi-stars/chart/define";
  import type { ChartPick } from "@johnmorrisdotca/hoshi-stars/chart/element";

  let picked = $state("Tap a star.");
  const onPick = (event: Event) => {
    const { kind, id } = (event as CustomEvent<ChartPick>).detail;
    picked = `${kind} ${id ?? ""}`;
  };
</script>

<hoshi-chart constellation="Sco" layers="milky lines names" onhoshi-pick={onPick}></hoshi-chart>
<p>{picked}</p>
```

Angular, with `CUSTOM_ELEMENTS_SCHEMA`:

```ts no-run
import "@johnmorrisdotca/hoshi-stars/chart/define";
import type { ChartPick } from "@johnmorrisdotca/hoshi-stars/chart/element";
import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core";

@Component({
  selector: "app-sky-chart",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<hoshi-chart constellation="Cas" layers="milky lines names" (hoshi-pick)="onPick($event)"></hoshi-chart><p>{{ picked() }}</p>`,
})
export class SkyChartComponent {
  readonly picked = signal("Tap a star.");
  onPick(event: Event): void {
    const { kind, id } = (event as CustomEvent<ChartPick>).detail;
    this.picked.set(`${kind} ${id ?? ""}`);
  }
}
```

## Bundle size

| Entry | Minified and gzipped |
|---|---|
| `@johnmorrisdotca/hoshi-stars/chart` | 224.2 kB |
| `@johnmorrisdotca/hoshi-stars/chart/element` | 245.4 kB |
| `@johnmorrisdotca/hoshi-stars/chart/define` | 245.4 kB |

Most of this is the bright star catalogue (the package's main entry is 146.7 kB), plus the boundaries, constellation figures, Milky Way and black holes that the layers draw. The NGC and IC objects, nearby stars and faint stars are not included, and the Japanese and Chinese figures load only when a chart needs them (about 8 kB each). The sizes are measured as described in `docs/bundle-size.json`.
