---
title: How well a star is known
section: how-to
order: 15
description: For each star, the catalogue behind its position, magnitude, colour, parallax and proper motion, the error that catalogue states, and a grade of A, B or C with a published rule.
---

[日本語](ja/accuracy.md)

A catalogue tells you where a star is and how far away it is, but not always how certain those values are. `@johnmorrisdotca/hoshi-stars/accuracy` does, for every star in the two tiers that are graded: the 5,080 bright stars and the nearby stars of `/nearby`. It has no data table of its own and loads nothing extra. It is only a few kilobytes of rules.

```js
import { starAccuracy } from "@johnmorrisdotca/hoshi-stars/accuracy";
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStarByName } from "@johnmorrisdotca/hoshi-stars/nearby";

const sirius = starAccuracy(starByName("Sirius"));
console.log(`Sirius: grade ${sirius.grade}, distance ${sirius.distance.quality} (${(sirius.distance.relativeError * 100).toFixed(1)}%), parallax from ${sirius.parallax.source}`);
console.log(`position from ${sirius.position.source}, to ${sirius.position.resolution.toFixed(1)} ${sirius.position.unit}, stated error ${sirius.position.error}`);

const betelgeuse = starAccuracy(starByName("Betelgeuse"));
console.log(`Betelgeuse: grade ${betelgeuse.grade}, parallax from ${betelgeuse.parallax.source}, ${betelgeuse.distance.quality} distance`);

const proxima = starAccuracy(nearbyStarByName("Proxima Centauri"));
console.log(`Proxima Centauri: grade ${proxima.grade}, position from ${proxima.position.source} (+-${proxima.position.error} ${proxima.position.unit})`);
```

That prints:

```text
Sirius: grade A, distance good (0.6%), parallax from GCTP
position from BSC, to 1.4 arcsec, stated error undefined
Betelgeuse: grade B, parallax from literature, fair distance
Proxima Centauri: grade A, position from 2MASS (+-0.1 arcsec)
```

## What `starAccuracy(star)` returns

It returns the star's `layer` (`bright` or `nearby`), its `grade`, a `FieldAccuracy` for each of `position`, `magnitude`, `colour`, `parallax` and `properMotion`, and `distance`.

Each field has:

- `source`: the catalogue the value comes from, or `undefined` if the star has no such value. The values are `BSC` (the Yale Bright Star Catalogue), `GCTP` (the Yale General Catalogue of Trigonometric Stellar Parallaxes), `2MASS` (the Two Micron All Sky Survey), `UCAC4` (the fourth US Naval Observatory CCD Astrograph Catalog), `dynamical` (the Bright Star Catalogue's parallax calculated from the orbit of a binary star) and `literature` (a distance typed in from a published paper).
- `error`: the standard error in the field's `unit` (`arcsec`, `mag`, `mas` or `mas/yr`), **only where the source states one**: the parallax of a star from the Yale parallax catalogue, and the position of a nearby star, which the package calculates from 2MASS's error and the star's motion. Otherwise it is `undefined`. Errors are never estimated.
- `resolution`: the size of the last digit that the source gives. It is a lower bound on the error, not an estimate of it. The Bright Star Catalogue gives a position to 0.1 second of time and 1 arc-second (1.5 arc-seconds at the equator) and states no error, so a bright star's position has a resolution but no error.
- `note`: one plain sentence about anything to watch out for, such as a distance typed in from a paper, or a magnitude that is a photographic blue magnitude rather than V.

`distance` has the `relativeError` (the parallax error divided by the parallax, so `0.05` is 5%) and the `quality` band (`good`, `fair`, `rough` or `none`, as returned by `distanceQuality` in `/constellation-3d`). Parallax is the small shift in a star's apparent position as the Earth orbits the Sun, and it is how distance is measured.

## The grade

The grade applies a rule to the published figures. It is not a judgement about the star. `GRADE_RULES` contains the thresholds:

| Grade | Rule |
| --- | --- |
| A | the distance has an error under 5% **and** the position is modern |
| B | the distance has an error of 20% or less (or under 5% with a coarse position) |
| C | anything else: a position and a rough distance, or no distance |

A position is **modern** when its error (or its resolution, if no error is stated) is 2 arc-seconds or less:

- The Bright Star Catalogue states no errors for positions, so for a bright star the figure is the resolution of the printed position, at most 1.5 arc-seconds. This is not a measured error, but it is within 2 arc-seconds, so it counts as modern.
- A nearby star's position is modern if it comes from 2MASS, and coarse if it is the Yale catalogue's own position moved forward from 1900.

A parallax with no stated error is rated rough, which makes the star grade C. The exception is a dynamical parallax of 2.5 milliarcseconds or more, which is rated fair. It is given to a whole milliarcsecond, so its error is taken to be the rounding error of half a milliarcsecond. For a parallax of 1 or 2 milliarcseconds that is over 20%, which is rough (Adhara's parallax of 1 milliarcsecond is uncertain by 50%). `STAR_GRADES` lists the grades, best first, and `gradeAtLeast(grade, "B")` checks a grade against a minimum.

## Stars by grade

The typical error is the median of the errors that the sources state, over the stars that have one. No figure is given where no source states one.

| Tier | Stars | Grade A | Grade B | Grade C | Typical error | Source of the numbers | Licence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bright (the main import) | 5,080 | 68 | 452 | 4,560 | parallax 9.7 mas (the 2,329 with a stated error); position printed to 1.5 arc-seconds, no error stated | Yale Bright Star Catalogue and, for some of them, Yale parallaxes | Yale Bright Star Catalogue: public domain, informally, with credit; Yale parallaxes: no licence stated, used with credit and removed on request (`NOTICE.md`) |
| Nearby (`/nearby`) | 5,593 | 239 | 1,288 | 4,066 | parallax 10.6 mas; position 0.1 arc-seconds (4,371 from 2MASS, 133 from UCAC4) | Yale General Catalogue of Trigonometric Stellar Parallaxes; 2MASS and UCAC4 positions | Yale parallaxes: as above; 2MASS: a US government work, credited; UCAC4: free of charge, cited (`NOTICE.md`) |
| Faint (`/faint`) | 2,461,864 | 0 | 0 | 2,461,864 | no parallax; the tiles store no position error | UCAC4, with APASS magnitudes | UCAC4: free of charge, cited; APASS: credited (`NOTICE.md`) |
| **Bright and nearby (`/catalogue` with the nearby layer)** | **10,673** | **307** | **1,740** | **8,626** | | | |
| **All three, each star once** | **2,470,355** | **307** | **1,740** | **2,468,308** | | | |

A faint star has no parallax, so it is grade C. The last row counts the 2,182 faint stars that are also nearby stars only once, with the nearby layer (see below).

Most bright stars are grade C because their distances are missing or uncertain. 2,517 of them have no parallax at all, and most of the rest of the grade C stars have a parallax with an error of more than 20%. A modern catalogue would raise the grade of many of them, but the suitable ones cannot be passed on under an MIT licence (`NOTICE.md`, "Deliberately not used").

## Filtering by grade

`stars`, `nearbyStars` and `nearest` accept `minGrade`, the lowest grade to include, so `"B"` returns stars of grade A or B. `starGrade(star)` returns only a star's grade, and is faster than `starAccuracy(star).grade`. `checkGrade` validates a `minGrade` value and throws a `RangeError` that names the option.

A query by distance in space (`nearest(..., { by: "space" })`) also reports how certain each result is. As well as `distance` and `error`, each result has:

- `range`: the distance minus and plus one `error`, never below 0;
- `tied`: `true` if that range overlaps the range of the result before or after it in the full list, meaning the data cannot tell which of the two is nearer. Rigil Kentaurus and Toliman, the two bright stars of Alpha Centauri, are such a pair.

A star with no stated error has no `range` and is never marked as tied, because a missing error does not mean a small one.

```js
import { starByName, stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

console.log(`${stars({ minGrade: "A" }).length} of ${stars().length} bright stars are grade A; ${nearbyStars({ minGrade: "B" }).length} nearby stars are B or better`);

const found = nearest(starByName("Sirius"), { by: "space", count: 4, minGrade: "B" });
for (const one of found) {
  const range = one.range === undefined ? "no range" : `${one.range[0].toFixed(1)} to ${one.range[1].toFixed(1)} light-years`;
  console.log(`${one.thing.name ?? one.thing.designation}: ${one.distance.toFixed(1)}, ${range}${one.tied ? ", tied with a neighbour" : ""}`);
}
```

That prints:

```text
68 of 5080 bright stars are grade A; 1527 nearby stars are B or better
Procyon: 5.2, 5.2 to 5.3 light-years
Ran: 8.0, 7.9 to 8.0 light-years
Rigil Kentaurus: 9.5, 9.4 to 9.5 light-years, tied with a neighbour
Toliman: 9.5, 9.4 to 9.5 light-years, tied with a neighbour
```

Deep-sky objects have no grade. `nearest("M31", { kind: "deep-sky", minGrade: "A" })` throws a `RangeError`, and when `minGrade` is set, deep-sky objects are left out of a mixed `among` list.

## One catalogue of all the tiers

`@johnmorrisdotca/hoshi-stars/catalogue` combines the tiers into one list with each star once, under a stable id:

| Star | Id | Example |
|---|---|---|
| bright star | `hr-` and its Bright Star Catalogue number | `hr-2491`, Sirius |
| nearby star | `gctp-` and its number in the Yale parallax catalogue | `gctp-3278`, Proxima Centauri |
| companion listed under a bright star's number | the same, with a component letter | `gctp-5077b`, 61 Cygni B |
| faint star | `faint-` and its position from the tile, to a millionth of a degree | `faint-154.901115_19.869993` |

`/distance`, `/names` and `/sky-from` use the same ids. A faint star's id stays the same only until the tiles are rebuilt.

**Only the bright stars load by default.** The nearby and faint stars are layers that your page imports when it needs them and passes in as `layers`, so a page only downloads the layers it asks for:

| Layer | Import | What it loads | Size, minified and gzipped |
| --- | --- | --- | --- |
| Bright (the default) | `@johnmorrisdotca/hoshi-stars/catalogue` | the bright-star table, as the main import does | 147 kB |
| Nearby | `nearbyLayer` from `.../catalogue/nearby` | the nearby table, not the bright one | 246 kB more |
| Faint | `faintLayer(stars)` from `.../catalogue/faint` | the list of nearby stars the tiles also hold; the stars are the ones your page loaded with `faintSky` | 34 kB more, and the tiles of the sky shown (6 bytes a star) |

`docs/bundle-size.json` records these sizes (each entry point with everything it imports, measured with esbuild). A bundler that puts a dynamic `import()` in a separate file loads the nearby or faint layer only when that line runs.

```js
import { catalogueCounts, catalogueStar, catalogueStars } from "@johnmorrisdotca/hoshi-stars/catalogue";

console.log(`${catalogueStars().length} bright stars load with /catalogue`);

const { nearbyLayer } = await import("@johnmorrisdotca/hoshi-stars/catalogue/nearby");
const layers = ["bright", nearbyLayer];
for (const count of catalogueCounts({ layers })) console.log(`${count.layer}: ${count.stars} stars, A ${count.grades.A}, B ${count.grades.B}, C ${count.grades.C}`);

const proxima = catalogueStar("gctp-3278", { layers });
const [near, far] = proxima.distance.lightYearsRange;
console.log(`${proxima.id} ${proxima.name}: ${proxima.layer} tier, grade ${proxima.grade}, ${near.toFixed(2)} to ${far.toFixed(2)} light-years`);

const sure = catalogueStars({ layers, minGrade: "A", magnitude: 9 });
console.log(`${sure.length} grade A stars to magnitude 9, the faintest ${sure.at(-1).name ?? sure.at(-1).id}`);
```

That prints:

```text
5080 bright stars load with /catalogue
bright: 5080 stars, A 68, B 452, C 4560
nearby: 5593 stars, A 239, B 1288, C 4066
gctp-3278 Proxima Centauri: nearby tier, grade A, 4.20 to 4.27 light-years
107 grade A stars to magnitude 9, the faintest gctp-2345
```

`catalogueStars(options)` returns stars brightest first, with the seven nearby stars that have no magnitude last. Its options are:

| Option | Meaning |
|---|---|
| `layers` | `"bright"`, `nearbyLayer` and `faintLayer(stars)`; the default is `["bright"]` |
| `magnitude` | the faintest magnitude to include |
| `minGrade` | the lowest grade to include |

The strings `"nearby"` and `"faint"` throw a `RangeError` that names the module to import, because those layers are loaded on request. Each `CatalogueStar` has its `id`, `layer`, `name`, `designation`, `hd` (Henry Draper number), J2000 position, `magnitude`, `grade`, `distance` (as returned by `starDistance`: the distance, its error and its range), `sameAs` and, in `star`, the tier's original record, for use with `starAccuracy` and other functions.

`catalogueStar(id, { layers })` finds a star by id in the layers you pass, `catalogueId(star)` returns a star's id, `catalogueCounts({ layers })` returns the counts in the table above, and `CATALOGUE_LAYERS` lists the names of the three layers.

The faint layer is built from the faint stars that your page has loaded. Every faint star is grade C. If a faint star is also a nearby star, its `sameAs` is the nearby star's id. A list that includes the nearby layer omits the faint copy, so the star appears once, with the nearby star's distance and position.

```js no-run
import { catalogueStars } from "@johnmorrisdotca/hoshi-stars/catalogue";
import { faintSky } from "@johnmorrisdotca/hoshi-stars/faint";
import { faintLayer } from "@johnmorrisdotca/hoshi-stars/catalogue/faint";
import { nearbyLayer } from "@johnmorrisdotca/hoshi-stars/catalogue/nearby";

const sky = faintSky();
const field = { rightAscension: 154.9, declination: 19.87, radius: 0.2 };
await sky.load(field, 12);
const here = catalogueStars({ layers: ["bright", nearbyLayer, faintLayer(sky.stars(field, 12).stars)] });
console.log(here.filter((one) => one.name === "AD Leonis").map((one) => one.layer)); // [ 'nearby' ]: the faint copy is left out
```

`NEARBY_IN_FAINT` contains the counts from the matching described below, and `nearbyIdOfFaint(star)` returns the id of the nearby star that a faint star matches, or `undefined`.

Each star is counted once. The tiers were built so that no star is in two of them, except where a faint tile includes a nearby star, and those are matched as follows:

- **Yale parallaxes and bright stars** (`scripts/make-star-data.py`): a parallax is assigned to the bright star with the same HD number whose V magnitude agrees within 1.0. 2,329 bright stars matched. 2,325 use that parallax and four use a distance from a published paper instead.
- **The nearby tier** (`scripts/make-nearby-data.py`): the stars of the Yale parallax catalogue that remain after removing the bright ones, first by HD number and then by position (within 15 arc-seconds, after allowing for proper motion) and V magnitude (within 1.0). 5,593 stars are new. 1,051 of them have `flags.ambiguousMatch` (a bright star within 30 arc-seconds, several 2MASS sources that fit, or a star brighter than 6.1 that is not among the bright stars). A test checks that no HD number is in both tiers and that no unflagged nearby star is within 15 arc-seconds and one magnitude of a bright star.
- **Faint tiles and bright stars** (`scripts/make-faint-data.py`): the tiles leave out the bright stars (45 of them, within 20 arc-seconds and 1.5 magnitudes; see [Faint stars](faint-stars.md)).
- **Faint tiles and nearby stars** (`scripts/make-nearby-faint.ts`): a faint star matches a nearby star when it is within 3 times the nearby star's position error (2 to 60 arc-seconds) and the magnitudes agree. The tile magnitude minus the Yale V must be from -1.5 to +1.5, or -3.0 to +1.5 for a Yale photographic blue magnitude, which is fainter than V for a red star. 99 in 100 of the clear matches are within these limits.
  - **2,135 are clear matches.**
  - 55 are ambiguous (several faint stars fit, or two nearby stars match the same one). They are resolved **closest pair first**: all pairs of an ambiguous nearby star and a fitting faint star are taken in order of separation, and a pair is accepted if neither star has been matched already. This resolves 47. The other 8 have no faint star left, because every candidate belongs to a closer star, so they have no faint copy and nothing is drawn twice. A match resolved this way is marked in the data (`n`) and provides no UCAC4 position.
  - **3,369 are new** (not in the tiles; most are fainter than 12), and 7 have no magnitude to match on.
  - A test finds every match in the tiles again.
- **Better positions from matches.** 270 of the matched stars had the Yale catalogue's coarse position. 133 of them use UCAC4's position and error instead: those where the faint star is within twice the Yale error, and there is less than a 1 in 20 chance of an unrelated star that bright falling in that area ([Nearby stars](nearby-stars.md)). One of them, with a good distance, moves from grade B to A.
- **One epoch and frame.** Every tier uses J2000 and epoch 2000: the Bright Star Catalogue's positions, UCAC4's J2000 positions and, for a nearby star, a 2MASS or UCAC4 position, or the Yale position moved forward from 1900.
- **Star systems.** The Yale catalogue gives one parallax for a system, so the two bright stars of a pair share it (Rigil Kentaurus and Toliman have the same distance). Some companions are too faint for the bright tier and appear in the Yale catalogue only under the brighter star's number (28 Bright Star Catalogue stars, including 61 Cygni B, listed in `scripts/gctp-companions.tsv`). Each is a separate nearby star with the id `gctp-`, the number and its component letter (`gctp-5077b`). It has its own position, motion and magnitude, and the system's parallax, so it is taken to be at the same distance as the brighter star. This has two consequences:
  - 36 Her (HR 6194, `gctp-3788b`, the B star of the 36 and 37 Her pair) has no distance. The Yale catalogue gives the system a negative parallax, -1.0 mas (error 7.3), so the star is kept with `lightYears` undefined and `flags.excludedFromSpace`, at grade C.
  - 9 companions have no single 2MASS or UCAC4 match and keep the Yale catalogue's rough position (`positionSource: "GCTP"` with `flags.coarsePosition`). Their `positionErrorArcsec` values are: HR 1211 (32 Eri B, `gctp-863b`) 0.9, HR 1932 (σ Ori E, `gctp-1293e`) 31, HR 2668 (`gctp-1662b`) 36, HR 3210 (ζ2 Cnc, `gctp-1941c`) 32, HR 3396 (Σ 1245 B, `gctp-2048b`) 1.1, HR 5385 (Σ 1835 BC, `gctp-3266b`) 31, HR 6064 (σ CrB B, `gctp-3689b`) 34, HR 6694 (`gctp-4095b`) 0.8 and HR 7775 (β2 Cap, `gctp-4845b`) 31. None of them is grade A: their distances are fair or rough (grade B or C), and the six with an error over 2 arc-seconds do not have a modern position either.

## In the data files

The `stars` and `nearby-stars` tables from `pnpm export:data` have the columns `grade` and `distanceQuality`. `stars` also has `positionSource` and `positionResolutionArcsec` (`nearby-stars` already had `positionSource`, `positionErrorArcsec` and `relativeError`).

## Still to come

Every star in the three tiers has a grade, `minGrade` filters by it, the chart shows it when you pick a star, and `/catalogue` counts each star once across the layers you ask for. Still to come: making the sky chart and the 3D views draw each star only once when they show both the nearby and the faint stars.
