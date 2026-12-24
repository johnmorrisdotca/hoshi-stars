---
title: The sky from another star
section: how-to
order: 8
description: Show the stars as they would appear from Alpha Centauri, Sirius or any point in space, with the Sun as one of them, and draw that sky with the same charts.
---

[日本語](ja/sky-from-another-star.md)

The sky you see is the view from one place, the Earth. A star's parallax (the small shift in its position as the Earth goes round the Sun) gives its distance, so stars with a parallax can be placed in three dimensions and viewed from somewhere else. `@johnmorrisdotca/hoshi-stars/sky-from` does that: give it a viewpoint and it returns each star as it would appear from there, with its new right ascension and declination (the sky's longitude and latitude), its distance and its brightness. The Sun is one of the stars.

## The Sun from Alpha Centauri

```js
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sun = sky.find((star) => star.id === "sun");
console.log(`${(sun.rightAscension / 15).toFixed(2)} h ${sun.declination.toFixed(1)} ${sun.magnitude.toFixed(2)} ${sun.lightYears.toFixed(2)}`); // 2.66 h 60.8 0.45 4.35
```

From Rigil Kentaurus, the brighter star of Alpha Centauri, the Sun is a star of magnitude 0.45 (a smaller number is brighter) at 2 hours 40 minutes and +60.8 degrees: in Cassiopeia, opposite the place of Alpha Centauri in our sky. The Sun's absolute magnitude, its brightness seen from 10 parsecs, is 4.83, and its colour index is 0.65. The brightness of every star from the viewpoint is `m' = M + 5 log10(d' / 10 parsecs)`, where `M` is the absolute magnitude calculated from the star's magnitude and its distance from the Sun.

The viewpoint is a star (a star object, or a name that `starByName` finds) or a point `{ x, y, z }` in parsecs on the J2000 equatorial axes with the Sun at the origin: the same kind of point a planetarium program flies to. The directions in the result use the same axes as the Earth's sky, so charts, projections and constellation lines work as usual.

## What changes

```js
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sirius = sky.find((star) => star.name === "Sirius");
console.log(sirius.lightYears.toFixed(1), sirius.magnitude.toFixed(2)); // 9.5 -1.23
const home = skyFrom({ x: 0, y: 0, z: 0 });
console.log(home.length, home.find((star) => star.name === "Sirius").magnitude.toFixed(2)); // 2563 -1.46
```

- **Near stars move a lot and far ones hardly at all.** Sirius is 8.5 light-years from the Sun and 9.5 from Alpha Centauri, and it moves 27 degrees across the sky; Rigel, 350 light-years away, moves less than a degree.
- **Brightness changes.** Sirius is magnitude -1.46 from the Earth and -1.23 from there.
- **The viewpoint star is not in its own sky.** A star closer to it than the uncertainty of its distance is left out too: by the catalogue's positions, the other star of Alpha Centauri is 0.00004 light-years away, but the distance is only good to 0.03, so its direction from there is unknown.
- **From the Sun's position you get today's sky:** `{ x: 0, y: 0, z: 0 }` gives the same positions and magnitudes as `stars()`, for the stars that have a distance, without the Sun.

## Stars with no distance are left out

Only a star with a distance can be moved, and 2,517 of the 5,080 bright stars have no parallax in the catalogue (Deneb and Alnilam among them). They are not in the result; `skipped` counts them, along with any star left out for being too close to the viewpoint. A constellation line that ends on a missing star cannot be drawn from there either.

```js
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Sirius", { magnitude: 0 });
console.log(sky.map((star) => `${star.name} ${star.magnitude.toFixed(2)}`)); // [ 'Procyon -1.31', 'Canopus -0.80', 'Capella -0.07' ]
console.log(sky.skipped > 2500);
```

The result also has only the stars in the table: a star too faint to be in it as seen from the Earth is missing from every other sky, even one where it would be bright. The options are `magnitude` (the faintest to include, as seen from the viewpoint) and `among` (a list to use instead of the 5,080). The result is a `SeenSky`, a list of `SeenStar`, brightest first. Each has `id` (`hr-2491`, `gctp-3278` or `sun`), `name`, `designation`, `rightAscension`, `declination`, `lightYears`, `parsecs`, `magnitude`, `absoluteMagnitude`, `colourIndex` and `star` (the catalogue's own record).

Distances have errors, which grow with distance. Betelgeuse's distance, 548 light-years from a published paper, is known to about 15%, so the sky seen from it is just as uncertain. `starDistance(star)` gives the error and the range; a viewpoint is only as good as its distance.

## With the nearby stars

The 5,593 stars of `/nearby` can be moved too, with a separate import that keeps the basic one small. `skyFromWithNearby` takes the same arguments, adds Proxima Centauri, Barnard's Star and the red dwarfs, and accepts a nearby star's name as the viewpoint.

```js
import { skyFromWithNearby } from "@johnmorrisdotca/hoshi-stars/sky-from/nearby";

const sky = skyFromWithNearby("Proxima Centauri", { magnitude: 0 });
console.log(sky.map((star) => star.name ?? star.designation)); // [ 'Rigil Kentaurus', 'Toliman', 'Sirius', 'Canopus', 'Arcturus' ]
console.log(sky.length, sky.skipped); // 5 3019
```

A nearby star with no V magnitude cannot be given a brightness, so `skipped` counts it with the stars that have no distance. The nearby table is about 240 kB gzipped; `/sky-from` imports only the bright-star table.

## In the demo

The demo has a **View from** choice: the Sun (the Earth's sky), Alpha Centauri, Sirius, Vega and a few more, or any star you have selected that has a distance. The chart, its constellation lines, the star facts and the Nearby panel are all shown from there, and a note under the choice says where you are and what is hidden. The choice is stored in the address as `from=HR5459` (the Bright Star Catalogue number), and the embed page accepts the same. Constellation boundaries and the Milky Way are directions as seen from the Earth, so the demo hides the boundaries when you view from another star.

## Checked against astropy

`scripts/check-sky-from.py` uses astropy to move every star to three viewpoints (Alpha Centauri, Sirius and Vega) independently, from the parallaxes and positions, and compares the results. The two agree to a thousandth of an arc-second and a millionth of a magnitude, with the same stars in both. It is run by hand, not in CI, because it needs Python and astropy; the first lines of the script explain how.
