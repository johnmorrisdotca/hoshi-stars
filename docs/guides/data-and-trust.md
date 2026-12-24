---
title: Accuracy, outside data and versions
section: explanation
order: 34
description: How well each star is known, outside data, the data in other languages, versioning, limitations and development checks.
---

[日本語](ja/data-and-trust.md)

## How well a star is known

For every bright and nearby star, `@johnmorrisdotca/hoshi-stars/accuracy` reports the catalogue behind its position, magnitude, colour, parallax and proper motion, the error that the catalogue states (or, where it states none, the size of its last printed digit, never an estimated error) and a grade:

- **A**: distance error under 5% and a modern position;
- **B**: distance error of 20% or less;
- **C**: anything else.

It loads no data. `stars`, `nearbyStars` and `nearest` accept `minGrade`, and a query by distance in space gives each result its `range` and marks pairs as `tied` when their ranges overlap. The [guide](accuracy.md) has the rules and counts by grade.

```ts
import { starByName, stars } from "@johnmorrisdotca/hoshi-stars";
import { starAccuracy } from "@johnmorrisdotca/hoshi-stars/accuracy";

const sirius = starAccuracy(starByName("Sirius")!);
console.log(sirius.grade, sirius.parallax.source, sirius.distance.quality);  // A GCTP good
console.log(starAccuracy(starByName("Rigel")!).grade);                       // C
console.log(stars({ minGrade: "A" }).length, stars().length);                 // 68 5080
```

`@johnmorrisdotca/hoshi-stars/catalogue` combines the tiers into one list with each star once, under a stable id (`hr-2491` for Sirius, `gctp-3278` for Proxima Centauri), with its grade and distance range. It loads only the bright stars (147 kB gzipped). The nearby stars (`nearbyLayer` from `/catalogue/nearby`, 246 kB more) and the faint stars your page has loaded (`faintLayer(stars)` from `/catalogue/faint`, 35 kB more) are passed in as `layers`. Counts by tier and grade:

| Tier | Stars | Grade A | Grade B | Grade C | Source | Licence |
| --- | --- | --- | --- | --- | --- | --- |
| Bright (the main import) | 5,080 | 68 | 452 | 4,560 | Yale Bright Star Catalogue, Yale parallaxes | public domain, informally, with credit; Yale parallaxes credited |
| Nearby (`/nearby`) | 5,593 | 239 | 1,288 | 4,066 | Yale parallaxes, 2MASS and UCAC4 positions | credited (`NOTICE.md`) |
| Faint (`/faint`) | 2,461,864 | 0 | 0 | 2,461,864 | UCAC4, APASS magnitudes | free of charge, cited (`NOTICE.md`) |
| **All three, each star once** | **2,470,355** | **307** | **1,740** | **2,468,308** | | |

A faint star has no parallax, so it is grade C. The 2,182 faint stars that are also nearby stars are counted once. The [guide](accuracy.md) has the typical errors, the size of each layer and how duplicates are removed.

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

The package does the drawing, and you can give it more data to draw. `@johnmorrisdotca/hoshi-stars/door` accepts outside stars (and deep-sky objects) as a **source**: a small object with its own licence and credit, so the page can always show whose data is on screen. Without a source, the package draws only its own Yale and UCAC4 data. Your source may have a non-commercial or share-alike licence, and the credit line shows the licence. The package never bundles such a source.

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

`starSky` loads the tiles for a patch of sky from every source, within a shared 48 MB budget and with at most six loads at a time per source, and makes no requests while at rest. `remove()`, `enable(id, false)` and `ownOnly(true)` turn outside sources off, abort their loads and free their tiles.

| Export | What it is |
|---|---|
| `ucac4Source` | the package's faint stars as a source |
| `faintSky` | `starSky` with only that source |
| `withObjects` | adds deep-sky objects from your records |
| `ownCredit`, `OWN_SOURCES` | the package's own credits |
| `SkyPictureSource` | the type of a tiled sky picture |

The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) describes the data formats and rules.

## The data in other languages

Every release attaches the data as CSV and Parquet files, with a schema, checksums and a note on the credit each table requires, so you can load it from Python, R or Rust without this package: see [data files](data-files.md). To answer queries from your own server, see [serve it yourself](serve-it-yourself.md). The project hosts no query service.

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | Changes |
| --- | --- |
| Patch (1.0.**1**) | Fixes that do not change any drawing. |
| Minor (1.**1**.0) | New stars, constellations and objects, redrawn pictures and new options. A redrawn constellation is always listed in the [changelog](../../CHANGELOG.md), and its `revision` goes up in `revisions.json`. |
| Major (**2**.0.0) | Removal of an id or export, or a breaking API change. |

Ids are permanent: a constellation's IAU abbreviation, a star's catalogue number and a deep-sky object's name are never removed or changed in a way that stops them working. If a constellation is renamed, the old abbreviation still finds it, and `RENAMED_IDS` (in `/constellations`) lists the change.

Each constellation has a `revision` (1, 2, 3 and so on) and `revisedIn`, the version in which its current pictures first shipped. Both are on the constellation's record, and `@johnmorrisdotca/hoshi-stars/revisions.json` has the whole history. A revision tracks the constellation's two pictures, light and dark, as in `thumbnails/svg/<look>/<abbreviation>.svg`. Star portraits and sky culture pictures are not tracked.

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn); // 1 0.10.0
```

If your pages need the pictures to stay exactly as they are, pin an exact version (`"@johnmorrisdotca/hoshi-stars": "1.4.1"`, or `hoshi-stars@1.4.1` in a CDN address) rather than a range or `@1`. Old versions stay on npm and on the CDN. The package does not include old drawings.

## Limits

Hoshi Stars is for learning, teaching, comparing and drawing charts. It is not for pointing a telescope, navigation or any work that needs positions more precise than an arc-minute. These are its limits:

- **Only bright stars by default.** The main import has the 5,080 stars of the Yale Bright Star Catalogue to visual magnitude 6.0. Fainter stars, to magnitude 12 from UCAC4, are a separate tiled import.
- **Positions.** `/sky` gives a star's altitude and azimuth to about an arc-minute. Nutation, aberration and parallax are ignored, and a star's proper motion is applied only if you ask (`starPosition(star, when)`).
- **Distances and sizes.** A distance is calculated from the parallax and comes with its error, which for many distant stars is as large as the parallax. A star's size, temperature and luminosity are estimates with uncertainties. The one-standard-error range includes the measured disc size for 33 of 43 stars measured with the CHARA Array, so about one in four falls outside it (see the [star profile guide](star-profile.md)).
- **Sky cultures.** The lines of the Chinese figures are the package's own, not the traditional drawings. A figure with stars that are not in the data (fainter than magnitude 6.0, or with no catalogue number in Wikidata) is drawn incomplete, and `missing` says how many are absent. The Chinese asterisms are read from Wikidata. The figures are for learning and comparing and are not authoritative for any tradition.
- **Data terms.** [NOTICE.md](../../NOTICE.md) gives the terms of every source. A few state no licence. NOTICE.md identifies them, records that their owners were asked on 2026-11-10 to confirm the terms and says what is used until they answer.

## Development checks

Run `pnpm check` to lint with Biome, type-check with strict TypeScript, build the package, enforce the Vitest coverage thresholds and verify the packed package. `pnpm lint` and `pnpm typecheck` run those checks on their own. Use `pnpm test` for unit tests, or `pnpm test:coverage` for a coverage report in `coverage/`.

`pnpm test:demo` runs Playwright in Chromium and WebKit. Chromium checks accessibility with axe at desktop and phone widths, and the Linux x64 Chromium job also compares screenshots of the Orion chart and the whole-sky map. The [contributor guide](../../CONTRIBUTING.md) lists the other checks and how to update the baseline screenshots.
