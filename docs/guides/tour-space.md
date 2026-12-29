---
title: Out among the stars
section: explanation
order: 33
description: Nearby stars, the sky from another star, flight, constellations in 3D, faint stars and near stars with planets.
---

[日本語](ja/tour-space.md)

## Nearby stars

`@johnmorrisdotca/hoshi-stars/nearby` adds the 5,593 stars of the Yale parallax catalogue that are not among the bright stars, including Proxima Centauri, Barnard's Star and Wolf 359, each with its distance and the distance error. It is a separate import (about 240 kB gzipped), so the bright star import stays the same size.

```ts
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStarByName, nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const barnard = nearbyStarByName("Barnard's Star")!;
console.log(`${barnard.lightYears!.toFixed(2)} ${barnard.lightYearsError!.toFixed(2)}`);        // 5.98 0.01
const close = nearest({ x: 0, y: 0, z: 0 }, { by: "space", among: [...stars(), ...nearbyStars()], count: 1 });
console.log(`${(close[0]!.thing as { name?: string }).name} ${close[0]!.distance.toFixed(2)}`); // Proxima Centauri 4.24
```

The distance is good (error under 5%) for 332 of these stars, fair (5% to 20%) for 1,195 and rough (over 20%) for 3,569. 497 have a parallax of 0 or less and no distance. 4,371 positions come from 2MASS and 133 from UCAC4 (found in the faint tiles). The other 1,089 are the Yale catalogue's own and are flagged as coarse. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## The sky from another star

`@johnmorrisdotca/hoshi-stars/sky-from` calculates where every star with a distance would appear from another star, or from any point in space, with its new right ascension, declination, distance and apparent magnitude (`m' = M + 5 log10(d' / 10 pc)`). The Sun is included: from Alpha Centauri, it is a star of magnitude 0.45 in Cassiopeia. Nearby stars move a lot and distant ones barely at all. Directions use the Earth's axes, so the charts and projections work as usual. The 2,517 bright stars with no parallax cannot be moved and are left out, as is the star you are viewing from (`skipped` counts them). `/sky-from/nearby`, a separate import, adds the nearby stars.

```ts
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sun = sky.find((star) => star.id === "sun")!;
console.log(`${(sun.rightAscension / 15).toFixed(2)} h ${sun.declination.toFixed(1)} ${sun.magnitude.toFixed(2)}`); // 2.66 h 60.8 0.45
console.log(sky.length, sky.skipped);                                                                        // 2562 2518
```

| Function | Returns |
|---|---|
| `skyFrom(viewpoint, { magnitude?, among? })` | a `SeenSky`: the `SeenStar`s, brightest first, each with `rightAscension`, `declination`, `lightYears`, `parsecs`, `magnitude`, `absoluteMagnitude`, `colourIndex` and its `star`, plus `skipped`. The viewpoint is a star, a name or a point `{ x, y, z }` in parsecs |
| `skyFromWithNearby(viewpoint, { magnitude? })` (`/sky-from/nearby`) | the same for the bright and nearby stars together |

The demo has a **View from** setting (the Earth, Alpha Centauri, Sirius and more, or the star you picked) that redraws the chart, constellation lines and Nearby panel from there, and keeps it in the address as `from=HR5459`. `scripts/check-sky-from.py` compares the results with astropy when run by hand. [The sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## A flight through the stars

`@johnmorrisdotca/hoshi-stars/flight` does the calculations for a flying camera: a position in parsecs with the Sun at the origin (the kind of point `skyFrom` takes, so `skyFrom(state.position)` is the sky from where the flight is), a heading and a speed as a multiple of the speed of light. `/flight/places` turns a star, a nearby star or a Messier galaxy into a destination, with how well its distance is known. Neither draws anything.

```ts
import { flightReadout, flightSpeedFor, flightStart, flyToward } from "@johnmorrisdotca/hoshi-stars/flight";
import { flightAddress, flightPlaceById } from "@johnmorrisdotca/hoshi-stars/flight/places";

const vega = flightPlaceById("hr-7001")!;
let flight = { ...flightStart(), speed: flightSpeedFor(vega.lightYears / 3.2616, 4) };
let seconds = 0;
for (;;) {
  const leg = flyToward(flight, vega.position, 1 / 30, { stopAt: 1e-6, easeSeconds: 0.25 });
  flight = leg.state;
  seconds += 1 / 30;
  if (leg.arrived) break;
}
console.log(flight.speed, seconds.toFixed(1), flightReadout(flight.position).lightYears.toFixed(1)); // 1000000000 6.0 25.1
console.log(flightAddress("HR-7001")?.at);                                                           // hr-7001
```

| Function | Returns |
|---|---|
| `flightStart()` | a `FlightState` at the Sun: `position`, `heading`, `speed` |
| `flyStep(state, seconds)` | the state after moving along its heading |
| `flyToward(state, target, seconds, { stopAt?, easeSeconds? })` | a `FlightLeg`: the `state` after turning to the target and moving, plus `arrived`, `remaining` and `moved`. It never overshoots the stop, and with `easeSeconds` it slows down on arrival |
| `FLIGHT_SPEEDS`, `stepFlightSpeed(speed, 1 or -1)`, `flightSpeedFor(parsecs, seconds)` | the speed settings, 1 c to 10 million million c in powers of ten; one step up or down; the slowest setting that covers a distance in a given time |
| `LIGHT_SPEED`, `flightTime(parsecs, speed)` | parsecs per second at 1 c; the number of seconds a leg takes |
| `flightReadout(position)` | the distance from the Sun in `parsecs`, `lightYears`, `astronomicalUnits`, `kilometres` and `lightSeconds`, and the best `scale` to show |
| `flightPoint(rightAscension, declination, lightYears)` | the point at a direction and distance |
| `fromCamera(place, camera, unit?)` | the position relative to the camera, subtracted in 64-bit first (a floating origin) |
| `flightPointText(position)`, `flightPointOf(text)` | a point as `pc_<x>_<y>_<z>` for an address, and back |
| `flightPlace(thing)`, `flightPlaceById(id)`, `flightPlaces()` (`/flight/places`) | a `FlightPlace` (`id`, `name`, `kind`, `position`, `lightYears`, `lightYearsError`, `certainty`) from a star, nearby star or Messier galaxy; by its id (`sun`, `hr-7001`, `gctp-3278`, `M31`); or a short list, nearest first |
| `flightAddress(text)` (`/flight/places`) | the camera position read from an address (a place's id or a point), with `at`, the standard form to write back |

The demo's [flight page](https://johnmorrisdotca.github.io/hoshi-stars/flight.html) uses these to fly from the Sun to Vega and back. The sky is redrawn from the camera's position, the Sun is a star when seen from afar, and a bright star is a ball up close. A position is a 64-bit number of parsecs, so it is precise to metres near the Sun and to thousands of kilometres at the Andromeda Galaxy. The view also uses rough distances for Messier clusters and nebulae. The Pleiades use Alcyone's distance.

The flight view is also an element, `<hoshi-flight at="sun"></hoshi-flight>` (`/flight/element`, registered by `/flight/define`). It has `goTo(id)`, `lookAt(id)`, `status` and a `hoshi-flight` event that reports `moving`, `arrived` and `home` (at the stop near the Sun, set by `sun-stop`). It draws with three.js, the package's optional peer dependency (`npm install three`), and the demo's `embed-flight.html` puts it in an iframe. See [A flight through the stars in your page](flight.md) for attributes, events and frameworks.

## Constellations in 3D

`@johnmorrisdotca/hoshi-stars/constellation-3d` places the stars of a constellation's figure in space using their positions and parallaxes, each with the range allowed by its parallax error and the line of sight from Earth. Seen from Earth, every star is where the sky chart shows it, whatever its distance. Turned to the side, you can compare their distances. The Yale catalogue's ground-based parallaxes are rough, so each star has a quality rating: `good` (under 5% error), `fair` (up to 20%), `rough` (over 20%) or `none`. A star is never placed at a guessed distance. With no parallax it is only a line of sight, and if the error bar is wider than the distance it is shown as a range with no central point. Of the 593 stars in the 88 figures, 25 have a good distance, 108 fair, 370 rough and 90 none. `distanceQualityTable()` shows which constellations are worth rotating.

```js
import { constellationIn3D } from "@johnmorrisdotca/hoshi-stars/constellation-3d";

const orion = constellationIn3D("Ori");
// Alnilam has no parallax, so it has no distance: it is the one with none
console.log(orion.counts); // { good: 0, fair: 1, rough: 6, none: 1 }
```

The demo has a page for this (`constellation-3d.html`, also reached from "See it in 3D" on each constellation's page). Pick a constellation and view it as seen from Earth, then drag or press **Turn 90°** to see each star's distance in light-years with its error bar, or view it **from** another star. It uses kazoku-ui's shared renderer (one WebGL context, drawn only when something moves, at most 30 frames a second). There is also an embed page, `embed-3d.html`, and sample code for each way of building a page. Without WebGL, you can draw the side view as SVG from the same numbers. See [A constellation in 3D](constellation-in-3d.md).

## Faint stars

`@johnmorrisdotca/hoshi-stars/faint` adds 2,461,864 more stars, to magnitude 12, from UCAC4 (the U.S. Naval Observatory's CCD astrograph catalogue). They come as sky tiles of a few thousand stars, which a page loads only for the area it shows, so the main import does not grow. Only UCAC4's own measurements are included, not values copied from Hipparcos or Tycho. The magnitude is APASS V where UCAC4 has one, and otherwise UCAC4's own (measured between V and R). For 227,998 bright-end stars it is APASS DR10's V. The colour is APASS B-V. The layer is sparse between magnitudes 6 and 8.5 (7,838 stars between 6.5 and 8), and north of about +20° the magnitudes of stars between 8.5 and 9.5 are about 0.4 too faint. Data to fill the gap has been built but not merged (see the guide). The tiles are on the demo's Pages site (12.6 MB gzipped in total, not in the npm package), and `faintSky()` loads them:

```js
import { faintTilePath, faintTilesFor } from "@johnmorrisdotca/hoshi-stars/faint";

console.log(faintTilesFor({ rightAscension: 83.8, declination: -5.4, radius: 1 }, 9).map(faintTilePath).join(" ")); // L0/8-8.bin
```

The demo's map has a **Faint stars** layer: zoom in on Orion and more stars appear, with `Stars to magnitude 9.5 here` below the map. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the counts, the tile format and what is left out, and `NOTICE.md` quotes the licences.

## Near stars and their planets

`@johnmorrisdotca/hoshi-stars/near-stars` has the **73 star systems within 20 light-years** (Alpha Centauri with Proxima, Barnard's Star, Wolf 359, Sirius and others). Each has its name in English and, where known, Japanese, its J2000 position, its distance with the error, its companions and the source of every value.

`@johnmorrisdotca/hoshi-stars/exoplanet-hosts` has **80 stars with confirmed planets** (those within 50 light-years, those beyond with an IAU name, and TRAPPIST-1), with each planet's name and orbital period. The planet data is from the NASA Exoplanet Archive. The stars' positions and distances come from the Yale tables and 2MASS, never from the Archive's Gaia and Hipparcos values. A page that shows the planets must show `EXOPLANET_ARCHIVE_ACKNOWLEDGEMENT`. The distance limits are `NEAR_STAR_LIMIT_LY` (20) and `EXOPLANET_HOST_LIMIT_LY` (50). [The guide](near-stars.md) lists the fields and rules.

```ts
import { exoplanetHostByName } from "@johnmorrisdotca/hoshi-stars/exoplanet-hosts";
import { nearStarByName } from "@johnmorrisdotca/hoshi-stars/near-stars";

const sirius = nearStarByName("Sirius")!;
console.log(sirius.nameJa, sirius.lightYears.toFixed(1), sirius.members.map((m) => m.name));  // シリウス 8.5 [ 'Sirius', 'Sirius B' ]
console.log(exoplanetHostByName("Proxima Cen")!.planets.map((p) => p.name));                  // [ 'Proxima Cen b', 'Proxima Cen d' ]
```
