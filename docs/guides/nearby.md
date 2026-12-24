---
title: What is near
section: how-to
order: 6
description: The stars and Messier objects nearest a star, an object or a point, by angle on the sky or distance in space, and the constellations that border a constellation.
---

[日本語](ja/nearby.md)

`@johnmorrisdotca/hoshi-stars/nearest` has three functions for the question "what is near this?". It reads the bright-star table (and the Messier table for `kind: "deep-sky"`), plus the constellation boundaries to find neighbouring constellations.

## On the sky

`nearest(target, options)` returns the nearest first, each as `{ thing, angle }` with the angle in degrees. The target is a star, a deep-sky object, a name that `starByName` or `deepSkyObject` accepts, or `{ rightAscension, declination }` in degrees. The target is never among the results.

```js
import { nearest, within } from "@johnmorrisdotca/hoshi-stars/nearest";

const pair = nearest("Mizar", { count: 3 });
console.log(pair.map((n) => `${n.thing.name ?? n.thing.hr} ${n.angle.toFixed(2)}`));
console.log(within("Alcyone", 1, { magnitude: 5 }).map((n) => n.thing.name));
// [ '5055 0.00', 'Alcor 0.20', '5109 1.52' ]
// [ 'Merope', 'Atlas', 'Maia', 'Electra', 'Taygeta' ]
```

Mizar is a double star: the nearest thing is its companion (HR 5055), and Alcor is 0.20 degrees away. `within(target, radius)` is `nearest` with no limit on the number of results. The options are:

| Option | Does |
|---|---|
| `count` | how many results (10 for `nearest`; `within` returns all) |
| `within` | only results this close: in degrees on the sky, or light-years in space |
| `kind` | `"star"` (default) or `"deep-sky"` (the Messier objects) |
| `magnitude` | the faintest to include, as in `stars({ magnitude })` (something of exactly that magnitude is included) |
| `date` | first move the stars to this time by their proper motion (their slow drift across the sky). Precession moves every object together, so it does not change an angle |
| `among` | search your own list, for example `deepSky()` from `/deep-sky/ngc-ic` |
| `by` | `"sky"` (default) or `"space"` |

The angle is calculated with `atan2(|a x b|, a . b)` on unit vectors, which stays accurate at 0 and 180 degrees, at the poles and across right ascension 0/360. A search of all 5,080 stars takes about 1 millisecond; nothing is indexed.

## In space

With `by: "space"` each star is placed in three dimensions from its parallax (the small shift in its position as the Earth goes round the Sun), and each result is `{ thing, distance, parsecs, error }`: the straight-line distance in light-years and in parsecs.

```js
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const close = nearest("Sirius", { by: "space", count: 2 });
console.log(close.map((n) => `${n.thing.name} ${n.distance.toFixed(1)}`));
console.log(close.skipped, close[0].error.toFixed(2));
// [ 'Procyon 5.2', 'Ran 8.0' ]
// 2517 0.06
```

- **Only this catalogue.** Results cover only the 2,563 of the 5,080 stars that have a parallax. Here Sirius's nearest neighbour is Procyon, although closer, fainter stars exist that are not in the table. Pass `among: [...stars(), ...nearbyStars()]` to include the 5,593 [nearby stars](nearby-stars.md): Proxima Centauri, Barnard's Star and the red dwarfs.
- **`skipped`** is the number of candidates left out because they have no usable distance (a parallax of 0 or less, or a deep-sky object).
- **`error`** is the uncertainty of `distance` in light-years, from the two parallax errors (`starDistance` gives a single star's). It is `undefined` where the star or the target has no `parallaxErrorMas`: 2,329 of the 2,563 bright stars with a distance have one, and the rest have only the Bright Star Catalogue's parallax. A distance is good to a few per cent within 100 light-years, and much worse for a faint, far star.
- The target needs a distance: a star with a parallax, `{ rightAscension, declination, lightYears }`, or a point `{ x, y, z }` in parsecs on the J2000 equatorial axes with the Sun at the origin.

## Neighbouring constellations

```js
import { neighbouringConstellations } from "@johnmorrisdotca/hoshi-stars/nearest";

console.log(neighbouringConstellations("Orion").map((c) => c.abbreviation));
// [ 'Eri', 'Gem', 'Lep', 'Mon', 'Tau' ]
```

Two constellations are neighbours when they share a stretch of boundary; touching at a corner does not count. The table is calculated from the IAU boundaries the first time it is needed (a few milliseconds) and then kept. The result is in alphabetical order of the Latin names.
