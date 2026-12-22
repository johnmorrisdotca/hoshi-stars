---
title: Accuracy, outside data and versions
section: explanation
order: 34
description: How well a star is known, outside data, the data in other languages, versions, limits and development checks.
---

[日本語](ja/data-and-trust.md)

## How well a star is known

`@johnmorrisdotca/hoshi-stars/accuracy` says, for every bright star and every nearby star, which catalogue each of its position, magnitude, colour, parallax and proper motion is from, the error that catalogue states (or the size of its last printed digit where it states none, never a guessed error) and a grade: **A** a distance known to under 5% with a modern position, **B** a distance known to 20% or better, **C** anything else. It loads no data. `stars`, `nearbyStars` and `nearest` take `minGrade`, and a query by space gives each answer its `range` and says where two answers are `tied`. The [guide](accuracy.md) has the rules and the counts by grade.

```ts
import { starByName, stars } from "@johnmorrisdotca/hoshi-stars";
import { starAccuracy } from "@johnmorrisdotca/hoshi-stars/accuracy";

const sirius = starAccuracy(starByName("Sirius")!);
console.log(sirius.grade, sirius.parallax.source, sirius.distance.quality);  // A GCTP good
console.log(starAccuracy(starByName("Rigel")!).grade);                       // C
console.log(stars({ minGrade: "A" }).length, stars().length);                 // 68 5080
```

`@johnmorrisdotca/hoshi-stars/catalogue` joins the tiers into one list, each star once, under an id that stays the same (`hr-2491` for Sirius, `gctp-3278` for Proxima Centauri), with its grade and its distance's range. It loads only the bright stars (147 kB gzipped); the nearby stars (`nearbyLayer` from `/catalogue/nearby`, 246 kB more) and the faint stars a page loaded (`faintLayer(stars)` from `/catalogue/faint`, 35 kB more) are layers handed in through `layers`. The headline counts, by tier and grade:

| Tier | Stars | Grade A | Grade B | Grade C | Source | Licence |
| --- | --- | --- | --- | --- | --- | --- |
| Bright (the main import) | 5,080 | 68 | 452 | 4,560 | Yale Bright Star Catalogue, Yale parallaxes | public domain, informally, with credit; Yale parallaxes credited |
| Nearby (`/nearby`) | 5,593 | 239 | 1,288 | 4,066 | Yale parallaxes, 2MASS and UCAC4 positions | credited (`NOTICE.md`) |
| Faint (`/faint`) | 2,461,864 | 0 | 0 | 2,461,864 | UCAC4, APASS magnitudes | free of charge, cited (`NOTICE.md`) |
| **All three, each star once** | **2,470,355** | **307** | **1,740** | **2,468,308** | | |

A faint star has no parallax, so it is grade C; the 2,182 faint stars that are also nearby stars are counted once. The [guide](accuracy.md) has the typical errors, what each layer costs and how a star is counted once.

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

## Outside data

The package draws; you bring the data. `@johnmorrisdotca/hoshi-stars/door` takes outside stars (and deep-sky objects) as a **source**: a small object that carries its own licence and credit, so the page can always say whose data is on the screen. Without a source the package draws exactly what it did before, from its own Yale and UCAC4 data. A source of yours may be non-commercial or share-alike; the credit line says so beside the licence, and the package never bundles one.

```js
import { creditLine, starSky } from "@johnmorrisdotca/hoshi-stars/door";

// A source of your own: here two stars in one tile, held in memory. A real one would fetch its tiles from a server, and says whose they are and under what licence.
const mine = {
  kind: "tiles",
  info: {
    id: "my-stars",
    name: { en: "My stars", ja: "私の星" },
    credit: { en: "My stars, A. Person (2026)", ja: "私の星（A. Person、2026年）" },
    licence: { name: "CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", nonCommercial: true },
    url: "https://example.org/my-stars",
    retrieved: "2026-11-10",
  },
  need: () => ["tile-0"],
  load: async () => {
    const column = (values) => Float64Array.from(values);
    return { id: { level: 0, band: 0, column: 0 }, count: 2, rightAscension: column([83.8, 83.9]), declination: column([-5.4, -5.3]), magnitude: column([9.1, 10.4]), colourIndex: column([0.6, NaN]) };
  },
  bytes: (tile) => tile.count * 32,
};

const sky = starSky({ sources: [mine] });
const orion = { rightAscension: 83.8, declination: -5.4, radius: 1 };
await sky.load(orion, 12);
const { stars } = sky.stars(orion, 12);
console.log(`${stars.length} stars, the brightest of magnitude ${stars[0].magnitude}`);
console.log(creditLine(sky.credits(), "en"));
console.log(creditLine(sky.credits(), "ja"));

sky.enable("my-stars", false);
console.log(`${sky.stars(orion, 12).stars.length} stars with the source off`);
```

`starSky` loads the tiles of a patch of sky from every source, under one 48 MB budget, six loads at a time per source, and sends nothing at rest. `remove()`, `enable(id, false)` and `ownOnly(true)` switch outside sources off, abort their loads and free their tiles. `ucac4Source` is the package's own faint stars as a source, `faintSky` is `starSky` with that one source, `withObjects` adds deep-sky objects from your records, `ownCredit` and `OWN_SOURCES` give the package's own credits, and `SkyPictureSource` is the shape of a sky picture in tiles. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the shapes and the rules.

## The data in other languages

Every release attaches the data as CSV and Parquet files with a schema, checksums and a note on which credit each table needs, so Python, R or Rust can load it without this package: [data files](data-files.md). To answer queries from your own server, see [serve it yourself](serve-it-yourself.md); we host nothing.

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | What changes in it |
| --- | --- |
| Patch (1.0.**1**) | Fixes that do not change any drawing. |
| Minor (1.**1**.0) | New stars, constellations and objects, pictures redrawn, and new options. A redrawn constellation is always named in the [changelog](../../CHANGELOG.md), and its `revision` goes up in `revisions.json`. |
| Major (**2**.0.0) | Removing an id or an export, or a breaking change to the API. |

An id is a promise: a constellation's IAU abbreviation, a star's catalogue number and a deep-sky object's name are never removed, and never renamed so that they stop working. If a constellation is renamed, the old abbreviation still finds the same constellation, and `RENAMED_IDS` (in `/constellations`) lists it.

Each constellation has a `revision` (1, 2, 3 and on) and `revisedIn`, the version where its current pictures first shipped. Both are on the constellation's record, and `@johnmorrisdotca/hoshi-stars/revisions.json` holds the whole history. A revision follows the constellation's two pictures, the light and the dark one, as `thumbnails/svg/<look>/<abbreviation>.svg` has them. The star portraits and the sky culture pictures are not counted.

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn); // 1 0.10.0
```

If your pages need a picture to look exactly as it does today, pin an exact version (`"@johnmorrisdotca/hoshi-stars": "1.0.0"`, or `hoshi-stars@1.0.0` in a CDN address) rather than a range or `@1`. Old versions stay on npm and on the CDN. The package does not keep old drawings inside itself.

## Limits

Hoshi Stars is made for learning, teaching, comparing and drawing charts. It is not made for pointing a telescope, for navigation or for any work that needs positions better than an arc-minute, and it says where each number stops:

- **Bright stars only, by default.** The main import holds the 5,080 stars of the Yale Bright Star Catalogue to visual magnitude 6.0. Fainter stars, to magnitude 12 from UCAC4, are a separate tiled import.
- **Positions.** `/sky` gives a star's altitude and azimuth to about an arc-minute; nutation, aberration and parallax are left out, and a star's own proper motion is added only if you ask (`starPosition(star, when)`).
- **Distances and sizes.** A distance is worked out from the parallax and comes with its error; for many far stars the error is as large as the parallax. A star's size, temperature and luminosity are estimates with their uncertainty, and the one-standard-error range holds the measured disc for 33 of 43 stars the CHARA Array resolved, so about one in four is off (the [star profile guide](star-profile.md) says which).
- **Sky cultures.** The lines of the Chinese figures are our own joins, not the traditional drawings; a figure with stars not in our data (fainter than magnitude 6.0, or given no catalogue number in Wikidata) is drawn short, and `missing` says how many are lacking; the Chinese asterisms are read from Wikidata. They are for learning and comparing, not an authority on any tradition.
- **Data terms.** [NOTICE.md](../../NOTICE.md) gives the terms of every source. A few state no licence; NOTICE.md says which, that the owner wrote to their owners on 2026-11-10 to confirm the terms, and what is used until they answer.

## Development checks

Run `pnpm check` to lint with Biome, check types with strict TypeScript, build the package, enforce the Vitest coverage floor, and verify the packed package. Run `pnpm lint` or `pnpm typecheck` to run those checks individually. Use `pnpm test` for unit tests or `pnpm test:coverage` for the coverage report in `coverage/`.

Run `pnpm test:demo` for Playwright in Chromium and WebKit. Chromium checks accessibility with axe at desktop and phone widths. The Linux x64 Chromium job also compares screenshots of the Orion chart and the whole-sky map. The [contributor guide](../../CONTRIBUTING.md) lists the rest of the checks and how to refresh baselines.
