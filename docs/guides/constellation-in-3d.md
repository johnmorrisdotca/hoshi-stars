---
title: A constellation in 3D
section: how-to
order: 9
description: Place a constellation's stars in space using their parallaxes, with the range each error allows, and draw it from the side or embed the demo's rotatable 3D view.
---

[日本語](ja/constellation-in-3d.md)

Seen from Earth, a constellation looks flat, but its stars are at very different distances. `@johnmorrisdotca/hoshi-stars/constellation-3d` places the stars of a figure in space, each with the range that its parallax error allows, so a page can draw the figure from the side, rotate it or show how well each distance is known. (Parallax is the small shift in a star's apparent position as the Earth orbits the Sun, and gives its distance.) The demo's `constellation-3d.html` does this with WebGL, and its embed page, `embed-3d.html`, puts the same rotatable view in your page. Choose **By distance** on the same page to see stars and galaxies in layers around Earth.

## Distance quality

The distances come from ground-based parallaxes in the Yale catalogue (the General Catalogue of Trigonometric Stellar Parallaxes), many of whose errors are as large as the parallax itself. Each star therefore has a quality rating:

| Quality | Meaning |
|---|---|
| `good` | error under 5% of the parallax |
| `fair` | 5% to 20% |
| `rough` | over 20%, or a parallax with no stated error |
| `none` | no parallax, so no distance |

- A star with **no parallax** is never placed at a guessed distance. It has no `position`, only the line of sight from Earth (`sight`), and the demo draws it as a dotted ray labelled "distance unknown". Alnilam, the middle star of Orion's belt, is an example.
- A star whose error bar is **wider than its distance** (`wide`: the error is over 41% of the parallax, or reaches it) is not placed at a point either. Its range covers everywhere it could be, and the demo draws a faint streak with no dot in the middle. If the error reaches the parallax, the far end is `Infinity`: the star could be any distance beyond the near end.
- Most bright stars are uncertain: of the 593 stars in the 88 figures, 25 have a good distance, 108 fair, 370 rough and 90 none. So only some constellations (the Great Bear, Cepheus, Cetus, Virgo, Aries) look meaningful in 3D today. `distanceQualityTable()` lists them all.

## Using the data

```js
import { constellationIn3D } from "@johnmorrisdotca/hoshi-stars/constellation-3d";

// Orion in space: every star of the figure with the range its parallax error allows. A star with no parallax has no distance and no place; it is never given a guess.
const orion = constellationIn3D("Ori");
for (const { star, lightYears, range, quality } of orion.stars) {
  const far = range === undefined ? "" : Number.isFinite(range[1]) ? `, between ${Math.round(range[0])} and ${Math.round(range[1])}` : `, at least ${Math.round(range[0])}`;
  console.log(`${star.name} (${quality}): ${lightYears === undefined ? "distance unknown" : `${Math.round(lightYears)} ly${far}`}`);
}
console.log(orion.counts);
```

`constellationIn3D(abbreviation)` returns the figure's stars and its lines (`segments`, pairs of indexes into `stars`). The positions are in light-years on the J2000 equatorial axes (x toward right ascension 0, y toward 6 hours, z toward the north celestial pole), with the viewpoint at the origin. Each star has:

| Field | Meaning |
|---|---|
| `position` | where the star is |
| `nearPosition`, `farPosition` | the ends of the range |
| `lightYears`, `range` | distance and range from the viewpoint |
| `sight` | the line of sight from Earth, which the star lies on |
| `quality`, `relativeError`, `wide` | how well the distance is known |

`frame` gives the direction of the middle of the figure and a north direction perpendicular to it. Looking along `centre` with `up` upward, east is on the left, as on a sky chart. Seen from Earth every star is where the chart shows it, whatever its distance, so the demo's first view matches the sky chart.

With `{ from }`, the viewpoint moves to another star (a name, a star or a point `{ x, y, z }` in parsecs, as in `skyFrom`). For example, `constellationIn3D("Ori", { from: "Rigil Kentaurus" })` is Orion seen from Alpha Centauri, and the Earth is at `viewpoint.earth`. A star with no parallax cannot be placed from there, but its line of sight from Earth is still a line in space.

`distanceQuality(star)` returns the quality of any star, `DISTANCE_QUALITIES` lists the four ratings in order and `QUALITY_LIMITS` has the two error thresholds between them (`{ good: 0.05, rough: 0.2 }`). `positionIn3D(rightAscension, declination, lightYears)` calculates a star's position from its direction and distance, on the J2000 equatorial axes.

## Side view as SVG

Without WebGL, a page can draw the figure from the side using the same numbers: the Earth on the left, distance to the right, the sky's width vertically and a bar for each range.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The Great Bear from the side</title>
  </head>
  <body>
    <div id="space"></div>
    <script type="module">
      import { starColour } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/index.js";
      import { constellationIn3D } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/constellation-3d.js";

      // The Earth on the left, distance to the right (light-years), the sky sideways. A bar is the range the parallax error allows.
      const figure = constellationIn3D("UMa");
      const { centre, up } = figure.frame;
      const side = [centre[1] * up[2] - centre[2] * up[1], centre[2] * up[0] - centre[0] * up[2], centre[0] * up[1] - centre[1] * up[0]];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const placed = figure.stars.filter((star) => star.position);
      const reach = Math.max(...placed.map((star) => dot(star.farPosition ?? star.position, centre)));
      const k = 360 / reach;
      const x = (p) => 20 + dot(p, centre) * k;
      const y = (p) => 100 - dot(p, side) * k;

      let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" role="img" aria-label="The Great Bear from the side"><rect width="400" height="200" fill="#0b1020"/>`;
      for (const [a, b] of figure.segments) {
        const from = figure.stars[a].position;
        const to = figure.stars[b].position;
        if (from && to) svg += `<line x1="${x(from)}" y1="${y(from)}" x2="${x(to)}" y2="${y(to)}" stroke="#6f93e0"/>`;
      }
      for (const star of placed) {
        if (star.nearPosition && star.farPosition) svg += `<line x1="${x(star.nearPosition)}" y1="${y(star.nearPosition)}" x2="${x(star.farPosition)}" y2="${y(star.farPosition)}" stroke="${starColour(star.star)}" stroke-opacity=".6"/>`;
        svg += `<circle cx="${x(star.position)}" cy="${y(star.position)}" r="${Math.max(1.5, 4.5 - star.star.magnitude)}" fill="${starColour(star.star)}"/>`;
      }
      document.querySelector("#space").innerHTML = svg + "</svg>";
    </script>
  </body>
</html>
```

## The live 3D view in an iframe

The demo page's **View from** list has ten bright stars and Proxima Centauri, the nearest star to the Sun (4.2 light-years), which is not among the bright stars: `{ from: nearbyStarByName("Proxima Centauri") }`, with `nearbyStarByName` from `@johnmorrisdotca/hoshi-stars/nearby`. The page loads that table only when you choose Proxima. The choice is stored in the address as `from=GCTP3278` (the Yale catalogue number; `from=HR5459` is Alpha Centauri), and the embed page accepts the same.

The **Wide** button at the top right of the view (or the T key) is theatre mode, as on the sky map. The view takes the full width of the page column at 16:9, no taller than 80% of the window, and the star table moves below it. It is stored in the address as `wide=on`.

Zoom in (with the plus button, Ctrl with the mouse wheel, or a pinch, up to 10 times) and centre a star. From 5 times zoom, it is drawn in the style of the 3D star on the `/profile` page: a ball in the colour of its temperature, darker toward the edge, with the generic surface cells of its type. The ball is created when you zoom in and freed when you zoom out or move away, using the same shared renderer, so nothing is kept or drawn while at rest. The surface does not move on its own, so it needs no reduced-motion handling. A star with no temperature in the catalogue keeps its glow. The view's `data-close` attribute names the star drawn close up (`s:hr-2061` for Betelgeuse).

The demo's embed page draws the figure with kazoku-ui's shared renderer (one WebGL context, drawn only when something moves, at most 30 frames a second). Drag to rotate, pinch or use Ctrl with the mouse wheel to zoom, and use the Play, Pause, Turn 90°, From Earth and zoom buttons. It starts rotating, one turn every 30 seconds, as the demo page does. For a user who prefers reduced motion, it starts still with Play available. Its address says what to draw:

| Parameter | Meaning |
|---|---|
| `c` | the constellation (`Ori` if omitted) |
| `from` | the viewpoint star (`HR5459` for Alpha Centauri) |
| `yaw`, `tilt` | angles in degrees |
| `spin=off` | no rotation |
| `lang` | `ja` |
| `theme` | `light` or `dark` |

On the demo page, pausing is stored in the address as `spin=off`.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars in 3D in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed-3d.html?c=UMa&yaw=-90"
      title="The Great Bear in 3D, turned to the side"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

The demo page has a code panel for each of these options, filled in with your chosen constellation, viewpoint and rotation.
