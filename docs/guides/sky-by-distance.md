---
title: The sky by distance
section: how-to
order: 13
description: Show the stars and galaxies out to 10, 50, 100, 500 or 1,000 light-years, each distance band in its own colour, on the sky map and in 3D, with uncertain distances kept apart and nothing placed by guesswork.
---

[日本語](ja/sky-by-distance.md)

`@johnmorrisdotca/hoshi-stars/distance` answers the question "what is in the sky out to X light-years?" It takes the stars, nearby stars and galaxies your page has already loaded, so you pay only for the tables you use, and returns those closer than a limit, each with its distance band. The demo uses it twice: on the sky map (a **Distance** row of choices, a colour for each band and a legend with counts) and in 3D (`constellation-3d.html?mode=distance`: the Earth in the middle and shells at 10, 50, 100, 500 and 1,000 light-years, which you step out one at a time).

## How things are placed in bands

- **The bands** are 0 to 10 light-years, 10 to 50, 50 to 100, 100 to 500, 500 to 1,000 and beyond (`bandOf`, and `DISTANCE_LIMITS` for the edges). A distance exactly at an edge is in the nearer band.
- **A well-known distance** places the object at its best distance, in that band. Such a distance comes from a parallax (the small shift in a star's position as the Earth goes round the Sun) with an error of 20% or less. It is `good` under 5% and `fair` from 5% to 20% (`certaintyOf` and `CERTAINTY_LIMITS`, the limits the 3D constellation view also uses).
- **An uncertain distance** (`rough`: the parallax error is over 20% or not stated, or a galaxy's sources differ by more than 1.2 times) places it in no band. It is counted separately as **uncertain**, with the nearest and farthest distances its error allows. On the map it is a ring at its position on the sky. In 3D it is a streak along the line of sight covering that range, with no dot, because its exact position is unknown. It is included under a limit if the nearest distance its error allows is within the limit.
- **A thing with no distance** is counted (`unknown`) and never drawn. No position is guessed.

## Use

`starInput` (for a bright star), `nearbyInput` (for a star from `/nearby`) and `deepSkyInput` (for a deep-sky object and its distance from `galaxyDistance`, or `null`) turn your data into the `DistanceInput` that `layersByDistance` takes; its `LayerKind` says which of the three it was. The result is `DistanceLayers`: the things within the limit as `LayeredThing`s, nearest first (each with its band, its range and whether it is uncertain), the count in each band, the uncertain count and the count with no distance.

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

`stepLimit(limit, 1)` steps through 10, 50, 100, 500, 1,000 and then everything (`Infinity`); `-1` steps back. For a continuous slider use `limitAtSlider(position)` and `sliderOfLimit(limit)`: a log scale over `SLIDER_RANGE` (4 light-years to 3 million) whose far end means everything. The limit is stored in the address as `dist`. `limitFromText` reads it (a number of light-years or `all`; missing, `off` or anything else means no layers) and `limitText` writes it. A page that takes it as an attribute calls it `distance-limit` (`DISTANCE_ATTRIBUTE`). It is off unless asked for.

## On the sky map

The demo's map has a **Distance** row: Off, 10, 50, 100, 500, 1,000, All, with Nearer and Farther buttons and a slider for your own limit. A choice draws only the things within it, each in the colour of its band (warm gold nearest, then orange, coral, magenta, violet and blue farthest), with a diamond for a galaxy and a ring for an uncertain distance. The legend gives the count for each band and the number left out for having no distance. While a distance is chosen, the faintest-star setting and the faint layer are not used, because many of the nearest stars are faint. The choice is stored as `dist=` in the address, and the embed page (`embed.html?dist=100`) and the code to copy use it too.

## In 3D

Choose **By distance** on the 3D page to see the same layers around Earth. Choose **Constellation** to return to the figure you were viewing. Out to 1,000 light-years the scale is linear and true. Beyond that it is compressed, with each ring standing for ten times the distance of the one inside it. The page says which you are seeing. Drag to turn the view, step the limit out to fill the sky shell by shell, and use the shared view controls. It starts out turning, and Pause stops it (`spin=off`); a reader who prefers reduced motion gets it still, with a Play button. It uses one WebGL context, draws at most 30 frames a second, and draws nothing while idle or out of sight. The embed page (`embed-layers.html?dist=100`) has the same view with Nearer and Farther buttons and a legend.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars by distance</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?dist=100&proj=hammer&ra=180&dec=0&zoom=1&layers=milky"
      title="The sky out to 100 light-years, each distance band in its own colour"
      width="480"
      height="240"
      loading="lazy"
      style="border: 0"
    ></iframe>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed-layers.html?dist=100"
      title="The sky out to 100 light-years in 3D"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## Where the distances come from

A star's distance in light-years is 3,261.56 divided by its parallax in milliarcseconds, with the parallax's error. `starInput` uses the data from the Yale catalogue of bright stars and `nearbyInput` the Yale catalogue of trigonometric parallaxes. A galaxy's distance is the median of the distances Wikidata gives, with their spread (`deepSkyInput`). No data was added for this feature; the sources and their licences are in `NOTICE.md`.
