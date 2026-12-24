---
title: The stars
section: how-to
order: 2
description: The 5,080 stars of the Yale Bright Star Catalogue, how to find one by name, number or brightness, what each field means, and how stars move.
---

[日本語](ja/stars.md)

The main import is the bright stars: every star of magnitude 6.0 or brighter in the Yale Bright Star Catalogue, which is about everything a person can see without a telescope from a dark place. The table is about 100 kB gzipped, and no other part of the package imports it unless it has to.

## How many there are

Magnitude measures brightness, and it runs backward: the smaller the number, the brighter the star. `stars({ magnitude })` returns the stars of that magnitude or brighter, brightest first:

```js
import { stars } from "@johnmorrisdotca/hoshi-stars";

const counts = [1, 2, 3, 4, 5, 6].map((magnitude) => stars({ magnitude }).length);
console.log(counts.join(" "));
// 15 50 174 518 1630 5080
```

So there are 15 stars of magnitude 1 or brighter, 50 to magnitude 2, 174 to 3, 518 to 4, 1,630 to 5 and 5,080 to 6. With no option you get all 5,080.

## Find a star

```js
import { starByHr, starByName } from "@johnmorrisdotca/hoshi-stars";

console.log(starByName("betelgeuse")?.designation);
console.log(starByName("α Lyr")?.name);
console.log(starByHr(2491)?.name);
console.log(starByName("Atlantis"));
// α Ori
// Vega
// Sirius
// undefined
```

`starByName` takes a common name (335 stars have one, spelled as the IAU Working Group on Star Names spells it), a katakana name (`シリウス`) or a designation, in any case. `starByHr` takes the Bright Star Catalogue number, which never changes. Both return `undefined` for a star that is not there; they never throw.

## What a star record has

| Field | Meaning |
|---|---|
| `hr` | The catalogue number. |
| `name`, `designation` | `Sirius`, `α CMa`. The designation is the Bayer letter, or the Flamsteed number, with the constellation; faint stars have neither. |
| `nameJa` | The name in katakana (`シリウス`) for each star that has a `name`. |
| `constellation` | The IAU abbreviation (`CMa`), where the star has a designation. For any star, [`constellationAt`](constellations-and-lines.md) gives it. |
| `rightAscension`, `declination` | Degrees, J2000. |
| `magnitude` | Visual magnitude. |
| `colourIndex`, `spectralClass` | B-V and the spectral class and subclass (`A1`). See [Colour and distance](colour-and-distance.md). |
| `spectralType`, `luminosityClass` | The whole spectral type as the catalogue gives it (`M1-2Ia-Iab` for Betelgeuse) and the luminosity class in it (`Ia` supergiant, `III` giant, `V` dwarf), which is `undefined` where the type states none. |
| `properMotionRaMas`, `properMotionDecMas` | The proper motion, the star's drift across the sky, in milliarcseconds a year. |
| `parallaxMas`, `parallaxErrorMas`, `parallaxSource` | The parallax (the small shift in position as the Earth goes round the Sun) in milliarcseconds, its standard error and its source: `"GCTP"` (the Yale parallax catalogue, to a tenth of a milliarcsecond, with an error), or `"BSC"` or `"dynamical"` (from the Bright Star Catalogue, to a whole milliarcsecond, with no error). The values are 0 and `undefined` where the star has none. [`starDistance`](colour-and-distance.md) turns them into a distance with its range. |

Every star object is frozen, so you cannot change the shared table by accident.

## Where a star is now

The positions are for the year 2000 (J2000). Stars drift very slightly each year, and `starPosition(star, when)` moves one to a given time. `when` is a `Date` or milliseconds since 1970, because the package never reads the clock:

```js
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";

const arcturus = starByName("Arcturus");
const later = starPosition(arcturus, Date.UTC(2100, 0, 1));
console.log((later.declination - arcturus.declination).toFixed(3), "degrees in 100 years");
// -0.055 degrees in 100 years
```

The result is still in J2000 coordinates. It does not allow for precession, the slow wobble of the Earth's axis; `/sky` does that when you give it a place and a time (see [Your sky](tour-sky.md#your-sky-and-the-sky-from-another-planet)).
