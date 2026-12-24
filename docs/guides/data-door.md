---
title: Your own data sources (the data door)
section: how-to
order: 41
description: How to add your own stars or deep-sky objects as a source with its own licence and credit, how to switch a source off, and how a page shows whose data is on screen. Your sources may be non-commercial or share-alike, and the credit line says so.
---

[日本語](ja/data-door.md)

`@johnmorrisdotca/hoshi-stars/door`, called the data door, is how you give the package more stars or deep-sky objects from your own data, and how a page says whose data is on screen. With no sources, the package draws its own data as before: the Yale Bright Star Catalogue, UCAC4 and the deep-sky list from Wikidata (`OWN_SOURCES`, taken from `NOTICE.md`). The package includes only data that may be freely redistributed. A source of yours may be non-commercial or share-alike, and the credit line says so next to the licence.

The types (`SourceInfo`, `Licence`, `RecordSource`, `TileSource`, `Credit`, `MapPlace`, `ImageTile`) and four small functions (`validateSource`, `creditLine`, `loadRecords`, `createTileStore`) are shared by the whole package family: one file copied unchanged into each package (`src/data-door.ts`, from kazoku-ui's `templates/data-door.ts`). The door re-exports them, so one import is enough.

## A source of stars

A source is an object with a `kind`, an `info` and some functions. `info` says who it is: an `id` (lower-case letters, digits and hyphens, unique in the view), a `name` and a `credit` in English and Japanese (neither may be empty), the `licence` (a name and a link, with `nonCommercial` or `shareAlike` where that applies), the source's page and the date you retrieved it. A star source is made of tiles. `need(field, magnitude)` returns the keys of the tiles for a circular patch of sky, `load(key, signal)` fetches one as a `FaintTile` (parallel arrays of right ascension, declination, magnitude and B-V colour), and `bytes(tile)` gives its size, for the memory budget.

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

`starSky` checks each source with `validateSource` when it is added, so an empty credit, a missing licence, a duplicate id or a missing function throws a `TypeError` at once. `load(field, magnitude)` fetches the patch's tiles from every source, six at a time for each (`MAX_IN_FLIGHT`), under one memory budget for all of them (`TILE_BUDGET_BYTES`, 48 MB; change it with `budgetBytes`, or cap the number of tiles with `maxTiles`). `stars(field, magnitude, max)` answers from the tiles already loaded and makes no requests, so nothing happens while the view is idle. A failed tile is tried again by the next `load`. A tile that fails, is not a faint tile, or has a star whose position or magnitude is not a finite number is counted in `stats()` and never drawn.

## Whose data is on screen

`credits()` lists the sources that supplied at least one star to the last `stars` call, the package's own first, and `creditLine(credits, "en" | "ja")` writes them as one line with each licence: "Faint stars: UCAC4 … (UCAC4 terms of use); My stars, A. Person (2026) (CC BY-NC 4.0; non-commercial)." The package's bright stars are drawn from the main import, so a page puts `ownCredit("yale-bsc", count)` first. `onCredits` fires when the set of sources changes, not on every draw. The demo's whole-sky page shows this line under the map.

## Switching a source off

`addSource` returns a `remove()` function. `removeSource(id)`, `enable(id, false)` and `ownOnly(true)` (only the package's data) also switch sources off, for a layers panel. Switching a source off aborts its loads (through their `AbortSignal`), frees its tiles and removes its credit, and the picture is as it was before you added it.

## Deep-sky objects and pictures

A source of objects is a list that fits in memory, of at most 200,000 records (`MAX_RECORDS`), read once. `withObjects(sources, { own })` adds them to the objects the page already draws (`own`, for example `messier()`). It leaves out, and counts, a record whose position is not on the sky, has a number that is not finite, has an unknown kind or reuses an id. A source that throws or has too many records is reported in `failed` and adds nothing. `SkyPictureSource` describes a tiled sky picture (a position in right ascension and declination, a resolution in pixels across the circle, an `ImageTile`). The package does not draw these yet, but a source of that shape already works with `createTileStore`.

```ts no-check
import { messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { creditLine, withObjects, type ObjectSource } from "@johnmorrisdotca/hoshi-stars/door";

declare const mine: ObjectSource; // records of your own, with an info as above

const read = await withObjects([mine], { own: messier() });
console.log(read.objects.length, read.skipped, creditLine(read.credits, "en"));
```

## What has not changed

`faintSky` is `starSky` with only the package's own `ucac4Source`, so its options and results are as before (its `fetch` now also receives `{ signal }`). `FaintTile` has new optional columns, `parallaxMas`, `properMotionRa` and `properMotionDec` (milliarcseconds, and milliarcseconds per year; `NaN` for none). They are only types for now: nothing reads them yet.
