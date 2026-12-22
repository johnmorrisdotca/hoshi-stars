---
title: Out among the stars
section: explanation
order: 33
description: Nearby stars, the sky from another star, flight, a constellation in 3D, faint stars and near stars with planets.
---

[日本語](ja/tour-space.md)

## Nearby stars

`@johnmorrisdotca/hoshi-stars/nearby` adds the 5,593 stars of the Yale parallax catalogue that the bright stars leave out, among them Proxima Centauri, Barnard's Star and Wolf 359, each with its distance and the error of it. It is its own import (about 240 kB gzipped), so the bright-star import does not grow.

```ts
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStarByName, nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const barnard = nearbyStarByName("Barnard's Star")!;
console.log(`${barnard.lightYears!.toFixed(2)} ${barnard.lightYearsError!.toFixed(2)}`);        // 5.98 0.01
const close = nearest({ x: 0, y: 0, z: 0 }, { by: "space", among: [...stars(), ...nearbyStars()], count: 1 });
console.log(`${(close[0]!.thing as { name?: string }).name} ${close[0]!.distance.toFixed(2)}`); // Proxima Centauri 4.24
```

A distance is good (error under 5%) for 332 of the stars, fair (5% to 20%) for 1,195 and rough (over 20%) for 3,569; 497 have a parallax of 0 or less and no distance. 4,371 positions are from 2MASS and 133 from UCAC4 (found in the faint tiles); the other 1,089 are the Yale catalogue's own and flagged coarse. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## The sky from another star

`@johnmorrisdotca/hoshi-stars/sky-from` moves every star with a distance to where it would be seen from another star, or from any point in space, with its new right ascension, declination, distance and apparent magnitude (`m' = M + 5 log10(d' / 10 pc)`). The Sun is one of the stars: seen from Alpha Centauri it is a star of magnitude 0.45 in Cassiopeia. Near stars move a lot and far ones barely, and the directions are on the Earth's own axes, so the charts and projections work as they do at home. The 2,517 bright stars with no parallax cannot be moved and are left out (`skipped` counts them), as is the viewpoint star. `/sky-from/nearby` adds the nearby stars as its own import.

```ts
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sun = sky.find((star) => star.id === "sun")!;
console.log(`${(sun.rightAscension / 15).toFixed(2)} h ${sun.declination.toFixed(1)} ${sun.magnitude.toFixed(2)}`); // 2.66 h 60.8 0.45
console.log(sky.length, sky.skipped);                                                                        // 2562 2518
```

| Function | Gives |
|---|---|
| `skyFrom(viewpoint, { magnitude?, among? })` | a `SeenSky`: the `SeenStar`s brightest first, each with `rightAscension`, `declination`, `lightYears`, `parsecs`, `magnitude`, `absoluteMagnitude`, `colourIndex` and its `star`, and `skipped`; the viewpoint is a star, a name or a point `{ x, y, z }` in parsecs |
| `skyFromWithNearby(viewpoint, { magnitude? })` (`/sky-from/nearby`) | the same over the bright and the nearby stars |

The demo has a **View from** choice (the Earth's sky, Alpha Centauri, Sirius and more, or the star you picked) that redraws the chart, the constellation lines and the Nearby panel from there, kept in the address as `from=HR5459`. `scripts/check-sky-from.py` checks the result against astropy by hand. [The sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## A flight through the stars

`@johnmorrisdotca/hoshi-stars/flight` is the arithmetic of a camera that flies: a position in parsecs with the Sun at the origin (the point `skyFrom` takes, so the sky from where the flight is now is `skyFrom(state.position)`), a heading and a speed in multiples of the speed of light. `/flight/places` turns a star, a nearby star or a Messier galaxy into a place to fly to, with how well its distance is known. Neither draws anything.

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

| Function | Gives |
|---|---|
| `flightStart()` | a `FlightState` at the Sun: `position`, `heading`, `speed` |
| `flyStep(state, seconds)` | the state after moving along its heading |
| `flyToward(state, target, seconds, { stopAt?, easeSeconds? })` | a `FlightLeg`: the `state` turned to the place and moved, `arrived`, `remaining` and `moved`; it never passes the stop, and with `easeSeconds` it slows to arrive |
| `FLIGHT_SPEEDS`, `stepFlightSpeed(speed, 1 or -1)`, `flightSpeedFor(parsecs, seconds)` | the dial, 1 c to 10 million million c in tens; a step of it; the slowest of it that covers a distance in a time |
| `LIGHT_SPEED`, `flightTime(parsecs, speed)` | parsecs a second at 1 c; the seconds a leg takes |
| `flightReadout(position)` | the distance from the Sun in `parsecs`, `lightYears`, `astronomicalUnits` and `kilometres`, `lightSeconds`, and the `scale` that suits it |
| `flightPoint(rightAscension, declination, lightYears)` | the place of a direction and a distance |
| `fromCamera(place, camera, unit?)` | the place relative to the camera, subtracted in 64-bit numbers first (a floating origin) |
| `flightPointText(position)`, `flightPointOf(text)` | a point as `pc_<x>_<y>_<z>` for an address, and back |
| `flightPlace(thing)`, `flightPlaceById(id)`, `flightPlaces()` (`/flight/places`) | a `FlightPlace` (`id`, `name`, `kind`, `position`, `lightYears`, `lightYearsError`, `certainty`) from a star, a nearby star or a Messier galaxy; by its id (`sun`, `hr-7001`, `gctp-3278`, `M31`); a short list, nearest first |
| `flightAddress(text)` (`/flight/places`) | where a camera is, read from an address: a place's id or a point, with `at`, the one form to write back |

The demo's [flight page](https://johnmorrisdotca.github.io/hoshi-stars/flight.html) flies from the Sun to Vega and back on these: the sky is redrawn from where the camera is, the Sun is a star from afar, and a bright star is a ball up close. Limits: a position is a 64-bit number of parsecs, which is metres near the Sun and thousands of kilometres at the Andromeda galaxy; a cluster has no distance of its own in the tables (the Pleiades carry Alcyone's).

The flying view is an element: `<hoshi-flight at="sun"></hoshi-flight>` (`/flight/element`, defined by `/flight/define`), with `goTo(id)`, `lookAt(id)`, a `status` and a `hoshi-flight` event that says `moving`, `arrived`, and `home` at the Sun's stop, whose distance `sun-stop` sets. It draws with three.js, the package's optional peer (`npm install three`), and the demo's `embed-flight.html` puts it in an iframe. The attributes, the events and the frameworks are in [A flight through the stars in your page](flight.md).

## A constellation in 3D

`@johnmorrisdotca/hoshi-stars/constellation-3d` places the stars of a constellation's figure in space from their positions and parallaxes, each with the range its parallax error allows and the Earth's line of sight to it. Seen from the Earth every star is where the sky chart puts it, whatever its distance; turned to the side, the distances lie side by side. The Yale catalogue's ground-based parallaxes are rough, so each star has a quality (`good` under 5% error, `fair` to 20%, `rough` above, `none`) and a star is never put at a guessed distance: with no parallax it is a line of sight, and with an error bar wider than its distance it is a range with no point in the middle. Of the 593 stars in the 88 figures 25 have a good distance, 108 a fair one, 370 a rough one and 90 none; `distanceQualityTable()` says which constellations are worth turning today.

```js
import { constellationIn3D } from "@johnmorrisdotca/hoshi-stars/constellation-3d";

const orion = constellationIn3D("Ori");
// Alnilam has no parallax, so it has no distance: it is the one with none
console.log(orion.counts); // { good: 0, fair: 1, rough: 6, none: 1 }
```

The demo has a page for it (`constellation-3d.html`, also from "See it in 3D" on each constellation's page): pick a constellation, see it as from the Earth, then drag or press **Turn 90°** to see each star at its distance in light-years with its error bar, or **View from** another star. It is drawn with kazoku-ui's shared renderer (one WebGL context, drawn only when something moves, at most 30 frames a second) and has an embed page, `embed-3d.html`, and code for every way a page is made. A page with no WebGL can draw the figure from the side as SVG from the same numbers. [A constellation in 3D](constellation-in-3d.md) has the details.

## Faint stars

`@johnmorrisdotca/hoshi-stars/faint` adds 2,461,864 more stars, to magnitude 12, from UCAC4 (the U.S. Naval Observatory's CCD astrograph catalogue), as sky tiles of a few thousand stars that a page loads for the part of the sky it shows: nothing is added to the main import. Only the rows UCAC4 measured itself are in it, never the ones it copied from Hipparcos or Tycho; the magnitude is APASS V where UCAC4 has one, else UCAC4's own (between V and R); the colour is APASS B-V. It is thin brighter than about magnitude 9 (3,138 stars between 6.5 and 8), and its magnitudes of stars brighter than about 9.5 run 0.4 to 1.2 too faint; fills for the gap are built and on file, not merged yet (the guide). The tiles are on the demo's Pages site (12.6 MB gzipped in all, not in the npm package) and `faintSky()` loads them:

```js
import { faintTilePath, faintTilesFor } from "@johnmorrisdotca/hoshi-stars/faint";

console.log(faintTilesFor({ rightAscension: 83.8, declination: -5.4, radius: 1 }, 9).map(faintTilePath).join(" ")); // L0/8-8.bin
```

The demo's map has a **Faint stars** layer: zoom into Orion and more stars appear, with `Stars to magnitude 9.5 here` under the map. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the counts, the tile format and what is left out (`NOTICE.md` has the licence sentences).

## Near stars and their planets

`@johnmorrisdotca/hoshi-stars/near-stars` is the 73 star systems within 20 light-years (Alpha Centauri with Proxima, Barnard's Star, Wolf 359, Sirius and the rest), each with its name in English and Japanese where known, its place (J2000), its distance with the error, its companions and the source of every value. `@johnmorrisdotca/hoshi-stars/exoplanet-hosts` is 80 host stars of confirmed planets (the ones within 50 light-years, the IAU-named ones beyond and TRAPPIST-1) with each planet's name and orbital period. The planets are the NASA Exoplanet Archive's; the stars' places and distances are the Yale tables' and 2MASS's, never the Archive's Gaia and Hipparcos values. A page that shows the planets shows `EXOPLANET_ARCHIVE_ACKNOWLEDGEMENT`. The limits are `NEAR_STAR_LIMIT_LY` (20) and `EXOPLANET_HOST_LIMIT_LY` (50). [The guide](near-stars.md) has the fields and the rules.

```ts
import { exoplanetHostByName } from "@johnmorrisdotca/hoshi-stars/exoplanet-hosts";
import { nearStarByName } from "@johnmorrisdotca/hoshi-stars/near-stars";

const sirius = nearStarByName("Sirius")!;
console.log(sirius.nameJa, sirius.lightYears.toFixed(1), sirius.members.map((m) => m.name));  // シリウス 8.5 [ 'Sirius', 'Sirius B' ]
console.log(exoplanetHostByName("Proxima Cen")!.planets.map((p) => p.name));                  // [ 'Proxima Cen b', 'Proxima Cen d' ]
```
