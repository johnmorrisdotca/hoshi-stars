---
title: Plain HTML and a CDN
section: how-to
order: 10
description: Draw a sky chart on a page with no build step, using jsDelivr or unpkg, and show a star's facts with a single small import.
---

[日本語](ja/html-and-cdn.md)

A page without a bundler can import the package's ES modules straight from a CDN. jsDelivr and unpkg both serve the files in the npm package as they are, so each address below is a file in the package's `dist` folder.

## A chart, from jsDelivr

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Orion from jsDelivr</title>
  </head>
  <body>
    <div id="sky"></div>
    <script type="module">
      import { starColour, stars } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/index.js";
      import { figureOf } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/lines.js";
      import { project } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/projection.js";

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
      document.querySelector("#sky").innerHTML = svg + "</svg>";
    </script>
  </body>
</html>
```

Each part is a separate file, so this page loads the bright stars, the figures and the projections, but not the boundaries or the Messier objects. Your code decides what to draw; the package never reads the clock or the page.

## A star's facts, from unpkg

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A star's facts from unpkg</title>
  </head>
  <body>
    <p id="facts"></p>
    <script type="module">
      import { starByName, starColour, starDistanceLightYears } from "https://unpkg.com/@johnmorrisdotca/hoshi-stars/dist/index.js";

      const sirius = starByName("Sirius");
      document.querySelector("#facts").textContent = `${sirius.name}: magnitude ${sirius.magnitude}, ${starDistanceLightYears(sirius).toFixed(1)} light-years, colour ${starColour(sirius)}`;
    </script>
  </body>
</html>
```

If you import only `dist/index.js`, the page loads none of the other parts. The bright-star table is the only large file, about 100 kB gzipped. Put a version in the address (`.../hoshi-stars@1.4.1/dist/index.js`) if you do not want a later release to change your page.

## Other parts

The files are `dist/constellations.js`, `dist/lines.js`, `dist/boundaries.js`, `dist/deep-sky.js`, `dist/deep-sky-ngc-ic.js`, `dist/projection.js` and `dist/sky.js`. A file may import another (the lines need the stars), and the CDN serves that one too.
