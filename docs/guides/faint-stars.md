---
title: Faint stars
section: how-to
order: 8
description: "About 2.5 million more stars, to magnitude 12, from UCAC4, in sky tiles that a page loads only for the area it shows. They appear when you zoom in on the map or the whole-sky page. Only UCAC4's own measurements are used, not values copied from Hipparcos or Tycho. False detections beside bright stars are removed, and the magnitudes at the bright end come from APASS DR10."
---

[日本語](ja/faint-stars.md)

The bright stars end at magnitude 6.0. `@johnmorrisdotca/hoshi-stars/faint` adds **2,461,864** more, to magnitude 12, from UCAC4, the fourth U.S. Naval Observatory CCD Astrograph Catalog. They are not code or one large table. The sky is divided into tiles, each a small file, and a page loads only the tiles for the area it shows. The main import does not get any larger, and a page that never imports `/faint` downloads nothing extra.

## What the data contains

- **Position**: UCAC4's J2000.0 position on the ICRS, accurate to a fraction of an arc-second. Proper motion (a star's movement across the sky) is not stored.
- **Magnitude** (brightness, where a smaller number is brighter): the limit of 12 applies to **APASS V** where UCAC4 has its own APASS V for the star, and otherwise to **UCAC4's fit model magnitude**, which is measured between V and R (579 to 642 nm) and is not V. Both are stored in steps of 0.05. Of the 4,709,853 rows that were not dropped as copies, 4,308,852 had an APASS V and 401,001 had only the model magnitude. **For 227,998 stars, V comes from APASS DR10 instead**, because UCAC4's V for a bright star is too faint ([Magnitudes at the bright end](#magnitudes-at-the-bright-end)).
- **Colour**: APASS B-V, in steps of 0.0125, for 2,250,647 of the stars (155,858 of them from APASS DR10, along with V). 211,217 stars (9 in 100) have none, and they are drawn pale.
- **Nothing from Hipparcos, Tycho or Gaia.** ESA distributes these under a non-commercial licence, which an MIT package cannot pass on. UCAC4 copies some of their values, so the build drops every row that UCAC4 flags as copied: object type 6 (position substituted from FK6, Hipparcos or Tycho-2; 34,472 rows), type 7 (a supplement star taken from them with no CCD data; 4,215 rows) and type 4 (external high-proper-motion data from an unnamed source; 4,932 rows). Where a record's V or B comes from Tycho (the source flag is set and the APASS error is 0), it is not used, and 72,164 stars use the model magnitude instead. The same build also drops 45 stars that are already among the 5,080 bright stars, and 675 ghosts (false detections) in the halos of bright stars ([Ghosts beside bright stars](#ghosts-beside-bright-stars)).
- **Kept deliberately**: stars with a Tycho-2 *cross-reference*. Of the 2,462,539 stars kept before the ghosts were dropped, 2,027,855 have one in UCAC4. The source flag is set only because UCAC4 matched the star to Tycho-2. Their positions and magnitudes are UCAC4's own measurements, so they are kept. [Data and licences](data-and-licences.md) and `NOTICE.md` quote the licence wording relied on.

## Star counts and gaps

This table counts the stars by magnitude. Each row includes its lower limit but not its upper one (`8.0` covers 8.0 up to but not including 8.5), and the last row is the stars of exactly 12.0:

| Magnitude | Stars | Magnitude | Stars |
|---|---:|---|---:|
| 6.0 to 6.5 | 7 | 9.5 to 10 | 133,018 |
| 6.5 to 7 | 22 | 10 to 10.5 | 243,186 |
| 7 to 7.5 | 466 | 10.5 to 11 | 358,575 |
| 7.5 to 8 | 7,350 | 11 to 11.5 | 561,902 |
| 8 to 8.5 | 21,686 | 11.5 to 12 | 882,721 |
| 8.5 to 9 | 48,734 | exactly 12.0 | 113,789 |
| 9 to 9.5 | 90,408 | | |

**The layer is still sparse between magnitudes 6 and 8.5.** It has 7,838 stars between 6.5 and 8, where the sky has about 33,600, and 77,770 between 7.5 and 9, where the sky has about 99,000. The stars that UCAC4 only copied from Hipparcos and Tycho are the bright ones, and those are the rows that were dropped. Before the fixes below, the layer had 3,138 stars between 6.5 and 8 and 48,474 between 7.5 and 9: a star of true magnitude 8 appeared in this layer as magnitude 9, so the range looked sparser than it is. The map says how deep it is complete (`stars to magnitude 9.5 here`), a figure calculated from the layer's own counts.

**Data to fill this gap has been built and saved, but is not in the tiles yet.** Two sources were built and compared (`docs/research/gap-6.5-8.md` in the repository):

| Source | What it adds | Limitation |
|---|---|---|
| SAO Star Catalog | 30,459 stars between 6.0 and 9.0 (22,012 of them between 6.5 and 8), over the whole sky | waiting for NASA HEASARC to answer about its terms |
| APASS with 2MASS positions | 16,602 stars, with clear terms | APASS has no bright stars north of declination +20 degrees |

`NOTICE.md` quotes the licences. Once SAO's terms are confirmed, `python3 scripts/make-faint-data.py build --gap sao` merges SAO into level 0. The merge drops any SAO star within 5 arc-seconds and 2 magnitudes of a star already in the layer.

## Ghosts beside bright stars

UCAC4 includes detections in the halo of a bright star that are not stars. 516 of the 5,080 bright stars had a faint star within 20 arc-seconds, and 595 had at least one ghost within the radius of their halo. These rules remove the ghosts:

- **Halo radius.** The halo of a bright star of visual magnitude V has a radius of 30 arc-seconds x 10^(0.2 x (5.5 - V)), up to 120 arc-seconds: 24 arc-seconds for a star of magnitude 6, 60 for magnitude 4, 95 for magnitude 3 and 120 for every star brighter than 2.5. The numbers come from counting faint stars in rings around the 5,080 bright stars. Within 10 arc-seconds, the density was 30 to 40 times that of the surrounding sky. The 2MASS test shows where the ghosts end: around bright stars of magnitude 5 to 6, about 1 faint star in 4 is confirmed at 15 to 20 arc-seconds, 1 in 2 at 20 to 30, 4 in 5 at 30 to 45 and 9 in 10 far from any bright star.
- **Dropped unless confirmed.** A star in a halo is dropped unless **2MASS** (the Two Micron All Sky Survey's catalogue, a US government work) has a point source within 2 arc-seconds. 2MASS is a second, independent catalogue, unlike UCAC4's APASS V. The source must not be flagged as persistence, a diffraction spike, a stripe or a halo, and its J magnitude must be plausible for the star's V (V - J from -1 to 4.5). A star within 5 arc-seconds of a bright star, whose only 2MASS source is the bright star itself (J no more than 1 magnitude fainter than the bright star's V), is the bright star detected again with a wrong magnitude, and is also dropped. A real companion that 2MASS detects is kept.
- **Results.** 857 stars were in a halo: 182 were confirmed and kept, and 675 were dropped (560 of UCAC4 object type 5, 52 of type 8, 37 of type 1, 18 of type 0 and 8 of type 3). 595 bright stars lost at least one. The number with a faint star within 20 arc-seconds fell from 516 to 21. Counting in rings again, the density within 10 arc-seconds is no more than 3 times that of the surrounding sky, down from 30 to 40 times.
- **Object type 1 is not filtered.** UCAC4 marks a star "near an overexposed star" as type 1, and 82,604 of the kept stars (3.4 in 100) are marked this way. They are not ghosts: of 4,000 chosen at random, 3,873 are confirmed by the same 2MASS test, compared with 3,835 of 4,000 ordinary stars. The flag is set for any star near *any* overexposed star, so dropping these would drop real stars.
- **Not covered.** Only the halos of the 5,080 bright stars are checked. The halos of fainter overexposed stars (magnitude 6 to 8, which are not bright stars in this package) are not.
- **Object types 5, 8 and 9 are kept**. Type 5 is a poor proper-motion solution, and the position kept is UCAC4's CCD epoch position (this layer stores no proper motion). Type 8 is a high-proper-motion solution that UCAC4 could not match to PPMXL, and type 9 is one that disagrees with PPMXL. In samples, 2MASS confirms these types less often than ordinary stars (31, 75 and 33 in 100 respectively), but that is not a reason to drop them. The tiles store no 2MASS position, magnitude or designation. A 2MASS designation is recorded only for a clean match (the confirmation above) and is otherwise left empty. It never replaces the star's position or magnitude.

To build without these rules, run `python3 -I scripts/make-faint-data.py build --ghosts off`.

## Magnitudes at the bright end

The magnitude of a UCAC4 star in this layer is either APASS DR6's V (as copied into UCAC4) or UCAC4's model magnitude. APASS saturates around V 7 to 10, and the model magnitude is not calibrated for bright stars, so these stars came out too faint. Compared with APASS DR10 and the SAO Star Catalog, which agree with each other, the median error for a star of true magnitude 7.5 to 8 was 0.95 magnitudes too faint. **Where APASS DR10 has the star, the tiles now use its V**, and also its B-V where the errors of both values are under 0.1.

- **Which stars are corrected.** An APASS DR10 star is used if it has a V from 7.0 to 10.2 (AAVSO's own page says "Anything brighter than V=7 is not usable"), is south of declination +20.0, has a V error of 0.3 or less and lies within 5 arc-seconds of a star in the layer that is no more than 0.5 magnitudes brighter than the APASS V and no more than 2.5 fainter. Each APASS star is matched to at most one UCAC4 star, the nearest one. Of the 250,380 APASS stars read, 10,199 had a V error over 0.3, 12,013 had no star of the layer nearby (these are the stars UCAC4 only copied, which were dropped) and 170 shared a star with a nearer APASS star. **227,998 stars took DR10's V**, and 155,858 of them its colour too.
- **Size of the change.** This table shows the median of UCAC4's V minus APASS DR10's V, grouped by DR10's V:

  | DR10 V | Median difference | Stars |
  |---|---:|---:|
  | 7.0 to 7.5 | +1.20 | 404 |
  | 7.5 to 8 | +0.95 | 6,383 |
  | 8 to 8.5 | +0.70 | 17,059 |
  | 8.5 to 9 | +0.40 | 28,597 |
  | 9 to 9.5 | +0.20 | 45,976 |
  | 9.5 to 10 | +0.05 | 64,774 |
  | 10 to 10.2 | 0.00 | 64,805 |

  64,528 stars are now at least 0.25 magnitudes brighter than UCAC4 had them, 32,810 at least 0.5 and 6,397 at least 1. 2,916 are at least 0.25 fainter (the two APASS releases differ near saturation).
- **Limit of APASS coverage.** APASS DR10 has 2.7 to 3.3 bright stars (V 7.0 to 9.2) per square degree from declination +19 to +20.5, 1.6 between +20.5 and +20.6, and 0.3 to 0.5 above +20.6. **North of about +20.5 it has only a tenth of the bright stars, and no star north of +20.0 is corrected.** That is a third of the sky (33 in 100). In that third, about 100,000 stars of magnitude 8.5 to 10 are too faint, by about 0.4 magnitudes at 8.5 to 9.5 compared with the SAO Star Catalog. About 36,000 southern stars that APASS lacks are very likely too faint as well. The tile format has no room for a flag on each star, so `faint-tiles/index.json` records, for each tile, how many stars use APASS's V (`apassV.tiles`, with totals and the median change for each magnitude band).
- **The other stars are not adjusted.** A blanket correction by magnitude was considered, using the median change of the matched stars (0.1 at UCAC4's magnitude 8.0 and 8.25, 0.35 to 0.45 at 8.75 and 9.0, 0.15 at 9.5). It would bring the median within 0.15 magnitudes of SAO's from 8.0 to 9.5 in every zone of the sky (south of +20, +20 to +60, north of +60). However, the errors of individual stars are spread over about 0.9 magnitudes (16th to 84th percentile at UCAC4's 8.75: +0.05 to +0.95), and the correction would pile stars up: 39,572 in the quarter magnitude from 8.5 to 8.75, where the sky has about 22,300. It is therefore not applied. `docs/research/gap-6.5-8.md` has the figures.
- **Optional SAO correction.** `python3 -I scripts/make-faint-data.py build --correct apass,sao` also uses SAO's V for stars that UCAC4 gives as 9.5 or brighter and APASS did not correct (67,713 stars). It is waiting for NASA HEASARC to confirm SAO's terms (`NOTICE.md`), and until then a test fails if the tiles contain SAO magnitudes.

This table shows star counts by quarter magnitude before and after the two fixes, compared with the number in the sky (a model based on the Bright Star Catalogue and the Durchmusterung star counts, accurate to about 15 in 100):

| From | Before | After | In the sky, about |
|---|---:|---:|---:|
| 7.00 | 32 | 62 | 4,400 |
| 7.25 | 206 | 404 | 5,800 |
| 7.50 | 920 | 2,179 | 7,600 |
| 7.75 | 1,917 | 5,171 | 9,900 |
| 8.00 | 3,715 | 9,038 | 13,000 |
| 8.25 | 5,844 | 12,648 | 17,000 |
| 8.50 | 11,863 | 19,164 | 22,300 |
| 8.75 | 24,215 | 29,570 | 29,200 |
| 9.00 | 39,282 | 39,684 | 38,300 |
| 9.25 | 55,277 | 50,724 | 50,200 |

`python3 -I scripts/make-faint-data.py build --correct none` builds without the correction, and `--correct none --ghosts off` reproduces the tiles of version 0.18.1 byte for byte.

## The tiles

Each tile is a rectangle of sky: the sky is divided into bands of declination, and each band into tiles along right ascension. There are three levels, so a wide view loads a few coarse tiles and a zoomed-in view loads finer ones:

| Level | Magnitudes | Bands | Tiles | Stars |
|---|---|---:|---:|---:|
| 0 | up to 10 | 18 (10° high) | 442 | 321,122 |
| 1 | 10 to 11 | 30 (6° high) | 1,192 | 628,815 |
| 2 | 11 to 12 | 36 (5° high) | 1,704 | 1,511,927 |

Each star takes 6 bytes. The largest tile is under 30 kB, and all the tiles together are 14.8 MB, about 12.6 MB gzipped. `FAINT_LEVELS` and `faintGrid(level)` describe the grid, `faintTileBounds(tile)` returns the area of sky a tile covers and `faintTilePath(tile)` returns its file (`L2/17-16.bin`). `faintTilesFor(field, limit)` lists the tiles needed for the stars up to a given magnitude in a circular patch of sky, the brightest level first. A limit of 9 needs only level 0.

```js
import { faintTilePath, faintTilesFor } from "@johnmorrisdotca/hoshi-stars/faint";

const orion = { rightAscension: 83.8, declination: -5.4, radius: 1 };
console.log(faintTilesFor(orion, 12).map(faintTilePath).join(" ")); // L0/8-8.bin L1/13-13.bin L1/14-13.bin L1/14-14.bin L2/16-16.bin L2/17-16.bin
console.log(faintTilesFor(orion, 9).map(faintTilePath).join(" "));  // L0/8-8.bin
```

## Where the tiles are

The tiles are **not in the npm package**: at 12.6 MB they would be ten times the size of the package. They are in the repository's `faint-tiles/` folder and on the demo's GitHub Pages site, where each release publishes its own tiles. By default, `faintSky` loads them from `FAINT_TILES_URL`, `https://johnmorrisdotca.github.io/hoshi-stars/faint-tiles/`. Set `baseUrl` to load them from your own copy (a folder of static files; see [Serve it yourself](serve-it-yourself.md)) or from jsDelivr, which serves any file in the repository.

## Using them

`faintSky(options)` is a small loader. It fetches the tiles for a patch of sky with the `fetch` you pass in (the global one by default), decodes them and caches the newest 256. `load(field, limit)` fetches any missing tiles, and `stars(field, limit, max)` returns the stars from the tiles already loaded. `max` limits the result to the brightest `max` stars, and `depth` then gives the magnitude to which the list is complete. `loaded` is `true` when every tile the patch needs has been loaded.

```js
import { readFile } from "node:fs/promises";
import { faintSky } from "@johnmorrisdotca/hoshi-stars/faint";

// In a page, `faintSky()` fetches from FAINT_TILES_URL. Here the tiles are read from a folder, so that the example runs offline.
const sky = faintSky({
  baseUrl: "faint-tiles/",
  fetch: async (path) => {
    const bytes = await readFile(path);
    return { ok: true, status: 200, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  },
});
const orion = { rightAscension: 83.8, declination: -5.4, radius: 1 };
await sky.load(orion, 12);
const all = sky.stars(orion, 12);
const capped = sky.stars(orion, 12, 100);
console.log(all.loaded, all.stars.length, all.depth); // true 182 12
console.log(capped.stars.length, capped.depth);       // 99 10.9
console.log(all.stars[0].magnitude, all.stars[0].colourIndex);          // 7.3 -0.125
```

In a browser it works the same way, without passing a `fetch`:

```js no-run
import { faintSky } from "@johnmorrisdotca/hoshi-stars/faint";

const sky = faintSky();
await sky.load({ rightAscension: 299, declination: 40, radius: 2 }, 12);
```

If your page fetches files its own way, use the parts of `faintSky` directly:

- `decodeFaintTile(tile, bytes)` turns a tile file into a `FaintTile`: parallel arrays of `rightAscension`, `declination`, `magnitude` and `colourIndex` (`NaN` where there is none), sorted by declination. A tile file is six planes of one byte per star, documented on the function.
- `faintStarsIn(tiles, field, limit, max)` picks the stars in a patch from tiles that you have. `faintStarsWithTiles` does the same, and also returns the tile each star came from and the number of stars skipped because a position or magnitude was not a finite number. The [data door](data-door.md) uses it.

A star is a `FaintStar`, with `rightAscension`, `declination`, `magnitude` and `colourIndex` (`undefined` if there is none). The loader takes `FaintSkyOptions` (`baseUrl`, `fetch`, `maxTiles`) and returns a `FaintSky`. The core is pure, with no clock or DOM. Only `faintSky` does I/O, through your `fetch`. `FAINT_LIMIT` is 12.

## On the demo's map

The demo's map has a **Faint stars** layer. It is on by default, and the setting is stored in the address like those of the other layers (`layers=milky,lines,names,grid` turns it off). It appears once you zoom far enough that a telescope would show stars fainter than magnitude 7. The depth is the value of the Faintest star slider plus 2.5 magnitudes for each tenfold zoom, up to 12. Because UCAC4 has so few stars between 6.5 and 8, the depth jumps to magnitude 8.5 at about 3 times zoom, then increases at the same rate and reaches 12 at about 100 times. A line under the controls shows `Stars to magnitude 9.5 here` and the number of faint stars drawn. The stars are drawn as a few paths, not one element each. A view draws at most 6,000, brightest first, so the depth shown is shallower when the list is cut off. Nothing is drawn or fetched while the map is at rest.

## On the whole-sky page

`whole-sky.html` has the same **Faint stars** layer, also on by default and stored in the address (`layers=milky,boundaries,lines,names` turns it off). It uses the same depth rule, the same limit of 6,000 dots and the same code (`demo/faint-layer.ts` for the rule and the dots, `demo/faint.ts` for the tiles), so a patch of sky of the same angular width is equally deep on both pages. The page converts its zoom into the sky map's zoom that gives the same number of pixels per degree (at its fit, the whole-sky map has 1.27 times the scale of the sky map at its fit). Instead of the slider it uses 6, the limit of the bright stars the page always draws.

By the depth rule, the layer starts past magnitude 7, at about 2 times zoom, but a view that wide needs more tiles than a page requests at once (48), so the first stars appear at about 6 times, where the depth jumps over the sparse range to 8.5. At the closest zoom (24 times) the map is about magnitude 10 deep, so only level 0 tiles are ever requested. A line under the map shows the depth, as in `Stars to magnitude 9.7 here (1,204 faint ones drawn)`, or, when zoomed out, how far to zoom in.

The map is an oval (Mollweide or Hammer) or a rectangle, in galactic or equatorial coordinates, so the part of the sky on screen is not circular. To choose the patch to request tiles for (`faintTilesFor`), the page projects the edges of the screen, a grid over the screen and the rim of the oval onto the sky, takes a small circle that contains those points and adds a margin, so that a small pan finds its tiles already loaded. This also works across the edge of the map and at the poles of the map and of the sky. A test places 5,000 stars and 400 random screen points in each view, for each of the six combinations of projection and coordinates, at 4, 8 and 24 times, aimed at the middle, the poles, the edge and the corners of the oval, and every one that is on screen is inside the patch.

The dots are drawn on a separate canvas layer over the map, a little smaller than the faintest bright star, as a few paths rather than one element per star. Nothing is drawn or fetched while the map is at rest, each tile is fetched once and cached, and the printed map does not include the dots.
