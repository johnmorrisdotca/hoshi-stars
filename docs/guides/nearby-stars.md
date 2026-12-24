---
title: Nearby stars
section: how-to
order: 7
description: 5,593 more stars with a measured distance and its error, among them Proxima Centauri, Barnard's Star and Wolf 359, as their own import so the bright-star table stays small.
---

[日本語](ja/nearby-stars.md)

The 5,080 bright stars leave out most of the stars that are really close to the Sun, because the nearest ones are mostly faint red dwarfs. `@johnmorrisdotca/hoshi-stars/nearby` adds **5,593 stars** from the Yale General Catalogue of Trigonometric Stellar Parallaxes (van Altena, Lee and Hoffleit 1995) that are not in the bright-star table. No star is in both. Parallax is the tiny shift in a star's position as the Earth goes round the Sun, and it gives the distance. The table is about 240 kB gzipped and nothing else imports it, so the bright-star import is no bigger.

## Look a star up

`nearbyStarByName(text)` takes a common name, a name the catalogue gives it, `GJ 551` or `Gliese 551`, `HD 95735`, `GCTP 2576` or a 2MASS designation. `nearbyStars(options)` gives the whole list, nearest first.

```js
import { nearbyStarByName, nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";

const proxima = nearbyStarByName("Proxima Centauri");
console.log(`${proxima.lightYears.toFixed(2)} ${proxima.lightYearsError.toFixed(2)}`); // 4.24 0.03
console.log(`${proxima.positionSource} ${proxima.twoMass}`); // 2MASS 2MASS J14294291-6240465
console.log(nearbyStars().length); // 5593
```

Each `NearbyStar` has a stable `id`, its names (`name`, `designation`, `aliases`, `gctp`, `hd`, `gliese`, `twoMass`), its J2000 position with the source (`positionSource`) and error (`positionErrorArcsec`), the parallax with its error, the distance in light-years and in parsecs with errors, the proper motion (its movement across the sky) and its source, the V magnitude with its kind and source, the spectral type and the luminosity class from it (`luminosityClass`: `V` for Proxima Centauri) and `flags`. The options of `nearbyStars` are `magnitude` (the faintest V), `maxRelativeError` and `withDistance`.

## Nearest in space, including them

By default `nearest` in `/nearest` searches only the bright stars. Pass both tables to include these:

```js
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const among = [...stars(), ...nearbyStars()];
const close = nearest({ x: 0, y: 0, z: 0 }, { by: "space", among, count: 4 });
console.log(close.map((n) => `${n.thing.name} ${n.distance.toFixed(2)}`).join(", ")); // Proxima Centauri 4.24, Toliman 4.35, Rigil Kentaurus 4.35, Barnard's Star 5.98
console.log(close[0].error.toFixed(2)); // 0.03
```

`{ x: 0, y: 0, z: 0 }` is the Sun. Proxima Centauri comes first, then the two bright stars of Alpha Centauri, then Barnard's Star. Each result's `error` (light-years) is calculated from the two parallax errors when both ends have one: two nearby stars, a nearby star and a point, or a bright star with a stated parallax error (2,329 of the 2,563 that have a distance). It is `undefined` against a bright star that has only the Bright Star Catalogue's parallax. A nearby star with a parallax of 0 or less has no distance and is counted in `skipped`. A nearby star can be the target too: `nearest(nearbyStarByName("Barnard's Star"), { by: "space", among: nearbyStars() })`.

## On the sky chart

The demo's chart has a **Nearby stars** layer, off by default (add `nearby` to `layers=` in the address; the embed page and its frame work the same way). From zoom 4, each nearby star in view gets a ring in the nearby colour, with its own dot and, when names are on, its name if it has one (Proxima Centauri). The 5,593-star table is fetched the first time you switch the layer on. It does not draw a star twice with the Faint stars layer: 2,135 nearby stars are also in the faint tiles (`NEARBY_IN_FAINT`), and while the faint layer is drawing one (it is brighter than the faintest magnitude shown there), the nearby layer adds only its ring. A nearby star with no magnitude is just a ring.

`chart()` takes the stars as the `nearby` option (`NearbyMark`: `id`, `rightAscension`, `declination` and, optionally, `name`, `magnitude` and `inFaint`) and reports how many it drew in `Chart.nearby`. The view from another star and the distance bands do not draw them. The `<hoshi-chart>` element does not load the table, so it has no Nearby layer.

## How good a distance is

Each parallax is the catalogue's weighted mean and has a standard error. A distance is graded by its relative error, the error divided by the parallax (`relativeError`):

| Grade | Relative error | Meaning | Stars |
|---|---|---|---|
| good | under 5% | the distance can be drawn and quoted | 332 |
| fair | 5% to 20% | right to within a fifth: fine for a map, not for a ranking | 1,195 |
| rough | over 20% | only a hint of the distance | 3,569 |
| none | parallax of 0 or less | no distance; left out of 3D views | 497 |

```js
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";

const good = nearbyStars({ maxRelativeError: 0.05 });
const fair = nearbyStars({ maxRelativeError: 0.2 });
const all = nearbyStars({ withDistance: true });
console.log(`${good.length} ${fair.length - good.length} ${all.length - fair.length}`); // 332 1195 3569
```

A distance error (`lightYearsError`, `parsecsError`) is the distance times the relative error. This first-order estimate is sound while the error is small and only a rough guide above 20%. The measurements were made from the ground before 1996. Newer measurements from space are better for many of these stars, but their data cannot be redistributed under the MIT licence (see [Data and licences](data-and-licences.md)).

## Where a position comes from

The Yale catalogue gives positions for 1900 (the FK4 system, B1900), many only to a whole second of time or an arc-minute. They are converted to J2000 with the catalogue's own proper motion. The build then searched the 2MASS survey (a US government-funded sky survey of 1997 to 2001) for each star, looking for the one source that fits: near where the catalogue's position and motion put it, with a J magnitude that agrees with the star's V magnitude and colour.

- **`positionSource: "2MASS"`**: the position is from 2MASS (moved to 2000 with the Yale proper motion), with an error from a fraction of an arc-second to a few arc-seconds; `twoMass` names the source. 4,371 stars.
- **`positionSource: "UCAC4"`**: no single 2MASS source fits, but the star can be identified with confidence in the faint tiles (UCAC4, see [Faint stars](faint-stars.md)), so the position and its error are UCAC4's, moved to 2000 (the error is a few hundredths of an arc-second); `ucac4` names the star (`UCAC4 344-007300`). 133 stars. The rule: the faint star is within twice the Yale position's error, its magnitude fits, and the chance of an unrelated star that bright being in that window is under 1 in 20 (`scripts/make-nearby-faint.ts`).
- **`positionSource: "GCTP"`** and `flags.coarsePosition`: neither 2MASS nor UCAC4 gives a single certain match, so the Yale position is kept. Its error (`positionErrorArcsec`) is several arc-seconds at best, and can be an arc-minute or more for a fast-moving star whose epoch is unknown. 1,089 stars.
- **`flags.ambiguousMatch`**: a bright star is within 30 arc-seconds, or several 2MASS sources fit equally well, or the star is brighter than magnitude 6.1 yet is not among the bright stars. Check it before you rely on it. 1,051 stars.
- **`flags.excludedFromSpace`**: the parallax is 0 or less. 497 stars.

`gctpOffsetArcsec` is the distance from the 2MASS source to the line along the Yale position and motion. For half the stars it is within 1 arc-second, and for nine in ten within 22.

## Types

`NearbyStar` is a star, `NearbyFlags` its flags, `NearbyPositionSource` is `"2MASS"`, `"UCAC4"` or `"GCTP"`, and `NearbyMagnitudeKind` is `"photoelectric"`, `"visual"` or `"blue"`. The catalogue gives two decimals only for photoelectric V magnitudes; the others are less precise, and `magnitudeKind` tells you which you have.

Credits and licence terms for both catalogues are in [NOTICE.md](https://github.com/johnmorrisdotca/hoshi-stars/blob/main/NOTICE.md): the Yale catalogue states no licence, and is used with credit and removed on request; 2MASS asks for an acknowledgement, which is given there.
