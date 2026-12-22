---
title: Objects, star sizes and neighbours
section: explanation
order: 32
description: Deep-sky objects, black holes, pictures, the Milky Way, a star's size and temperature and what is near.
---

[日本語](ja/tour-objects.md)

## Deep-sky objects

Two imports, so a page pays only for what it uses. `@johnmorrisdotca/hoshi-stars/deep-sky` is the 110 Messier objects (about 6 kB gzipped); `@johnmorrisdotca/hoshi-stars/deep-sky/ngc-ic` adds the NGC and IC objects, 11,898 in all (about 220 kB gzipped). Both have the same functions. The data is Wikidata's (CC0), read on 2026-11-08 and checked against NASA/IPAC NED; the numbers are in [NOTICE.md](../../NOTICE.md).

```ts
import { deepSky, deepSkyObject, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m31 = deepSkyObject("M31")!;              // or "NGC 224", "Messier 31", "Andromeda Galaxy", in any case
console.log(m31.id, m31.ngc, m31.name, m31.type, m31.magnitude);                  // M31 NGC 224 Andromeda Galaxy galaxy 3.4
console.log(m31.rightAscension.toFixed(3), m31.declination.toFixed(3));           // 10.685 41.269
console.log(messier().length, deepSky({ type: "globular cluster" }).length);      // 110 29
console.log(deepSky({ magnitude: 4 }).map((o) => o.id));                          // [ 'M7', 'M31', 'M42', 'M44', 'M45' ]
```

| Function | Gives |
|---|---|
| `messier()` | the 110, M1 to M110 (in `/deep-sky` only) |
| `deepSky({ catalogue?, magnitude?, type? })` | the objects that meet the options, in catalogue order: Messier, then NGC, then IC. `catalogue` is `"messier"`, `"ngc"` or `"ic"` (objects with a number in it); `magnitude` the faintest to include |
| `DEEP_SKY_CATALOGUES`, `DEEP_SKY_TYPES` | the catalogue names `catalogue` takes (`"messier"`, `"ngc"`, `"ic"`) and the kinds of object `type` takes |
| `deepSkyObject(text)` | one object by `M31`, `NGC 224`, `IC 434`, any other NGC or IC number it carries, or an English name; `undefined` if none |
| `galaxyDistance(object)` | a galaxy's distance, as the next section says; `null` for anything else or a galaxy with none (`/deep-sky` holds the Messier galaxies only) |

An object has `id`, `messier`, `ngc`, `ic` (each a string such as `"NGC 224"`), `otherIds`, `name`, `type` (`galaxy`, `globular cluster`, `open cluster`, `nebula`, `planetary nebula`, `supernova remnant` or `other`), `constellation` (the IAU abbreviation), `rightAscension` and `declination` (degrees, J2000), `magnitude` (visual, or `undefined`) and `sizeArcmin` (the major axis, or `undefined`).

- **M102** is the Messier object nobody can agree on: Messier's own description fits M101, and the modern lists take it for the galaxy NGC 5866, which is what this table does. **M40** is a double star (Winnecke 4) and **M73** four stars in a row; both are `other`, because Messier listed them.
- **Magnitudes and sizes of the Messier objects** are the published visual magnitudes and major axes of NASA HEASARC's Messier table, because Wikidata's V-band magnitudes for 14 of them are more than a magnitude off (the central star's, for the four planetary nebulae). The NGC and IC magnitudes are Wikidata's, except that a planetary nebula has none (Wikidata's is its central star's); about four in ten have none, and almost none has a size.
- **Positions** are Wikidata's. Every Messier object was compared with NED and a sample of the others too; the objects that were more than an arc-minute apart are listed in [NOTICE.md](../../NOTICE.md), and where Wikidata was wrong the table has NED's position.

### How far away a galaxy is

`galaxyDistance(object)` gives the distance to 6,201 of the 10,231 galaxies (all 40 Messier galaxies have one), from Wikidata's "distance from Earth" statements (CC0), the median of them. It is a `GalaxyDistance`: `lightYears` and `parsecs`, `error` (a `DistanceValue` with both units, or `null` where no statement has bounds), `method`, `sources` (a `GalaxyDistanceSource`: `name`, `licence`, `items`, the Wikidata item numbers to look up, and `values`), `count`, `spread` (the `low` and `high` statement, each a `DistanceValue`) and `disagree`. The `method` is always `"compiled, method not stated"`: Wikidata gathers published values and names no method, so no value is averaged with another method's and the `error` is the statement's own bound, not a total. Where the highest statement is more than 1.2 times the lowest, `disagree` is `true` and the distance is good to a good deal less than its digits. Statements Wikidata marks deprecated are not used, and neither is any under 20 kiloparsecs (a star cluster that the table calls a galaxy). Details and the other sources that are not used are in the [guide](deep-sky-pictures.md) and [NOTICE.md](../../NOTICE.md).

```ts
import { deepSkyObject, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m74 = galaxyDistance(deepSkyObject("M74")!)!;
console.log(Math.round(m74.lightYears / 1e5) / 10, m74.count, m74.disagree);               // 29.2 2 true
console.log(m74.spread.low.parsecs, m74.spread.high.parsecs, m74.method);                  // 7200000 10731000 compiled, method not stated
console.log(galaxyDistance(deepSkyObject("M33")!)!.error?.parsecs, m74.sources[0]?.items);  // 100000 [ 'Q14013' ]
```

## Black holes

`@johnmorrisdotca/hoshi-stars/black-holes` is 301 black holes with a place on the sky: 78 stellar-mass ones in X-ray binaries (Cygnus X-1, V404 Cygni, A0620-00), 5 quiet ones found from their companion's orbit or a lensed star (Gaia BH1, BH2 and BH3, VFTS 243, OGLE-2011-BLG-0462) and 218 supermassive ones with a measured mass (Sagittarius A*, M87*, M31's). Each has its mass and distance with their ranges, the companion star, how it was found, the year and the paper behind each fact. It is its own import (about 22 kB gzipped); the guide, [black holes](black-holes.md), has the details, what a `candidate` is and what is left out, and [NOTICE.md](../../NOTICE.md) has the sources and their terms.

```ts
import { blackHole, blackHoles } from "@johnmorrisdotca/hoshi-stars/black-holes";

const sgr = blackHole("Sgr A*")!;     // or "Sagittarius A*", in any case
console.log(sgr.kind, sgr.constellation, sgr.massSuns?.value, sgr.sources.mass[0]?.citation);  // supermassive Sgr 4297000 GRAVITY Collaboration 2022, A&A 657, L12
console.log(blackHoles({ kind: "quiet" }).map((b) => b.name).join(", "));  // VFTS 243, Gaia BH2, Gaia BH1, OGLE-2011-BLG-0462, Gaia BH3
```

## Deep-sky sizes and pictures

A galaxy, cluster or nebula is not a point: Andromeda is three degrees long. `@johnmorrisdotca/hoshi-stars/deep-sky/shape` gives the size, axis ratio and angle that catalogues measured (RC3 and NASA/IPAC NED for 9,812 galaxies; `.../deep-sky/ngc-ic-shape` for all 11,898 objects, 9,888 of which have a size), the outline on the sky, and `.../deep-sky/pictures` says where each of 131 pictures (98 survey pictures, 14 photographs in true colour and 19 finer ESA/Hubble ones laid over them, of 82 Messier objects and 31 brighter NGC and IC objects) lies; the files (at most 90 kB each, 110 kB for a photograph, 9.9 MB in all) are not in the npm package but on the demo site, which `pictureUrl` points at by default. Each part is a measurement or `undefined`: nothing is guessed, and a missing minor axis or angle is drawn as a circle, never as an ellipse nobody measured. The pictures are survey images (SDSS, 2MASS, WISE through NASA's SkyView), true-colour photographs from NSF NOIRLab and ESO (CC BY 4.0) and ESA/Hubble's images (CC BY 4.0), laid at their true place and size, credited in [NOTICE.md](../../NOTICE.md). See the [guide](deep-sky-pictures.md).

```ts
import { deepSkyObject } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyOutline, deepSkyShape, measuredParts } from "@johnmorrisdotca/hoshi-stars/deep-sky/shape";
import { deepSkyPicture, pictureCorners } from "@johnmorrisdotca/hoshi-stars/deep-sky/pictures";

const m31 = deepSkyObject("M31")!;
const shape = deepSkyShape(m31);
console.log(shape.majorArcmin, shape.minorArcmin, shape.positionAngle, shape.source);   // 190.5 61.7 35 RC3
console.log(measuredParts(deepSkyShape(deepSkyObject("M42")!)).oval);                    // false
console.log(deepSkyOutline(m31, shape, 8)!.length, pictureCorners(deepSkyPicture("M31")!).length);   // 9 4
```

## The Milky Way

`@johnmorrisdotca/hoshi-stars/milky-way` is a brightness map of the Milky Way in about 11 kB: the band along the galactic equator, the bright core toward Sagittarius, and the Great Rift, the Coalsack and the Cygnus Rift as dimmer places. It is made by `scripts/make-milky-way-data.py` from SAO star counts, NASA's IRAS 100 micron dust map and a bulge of our own figures (see [NOTICE.md](../../NOTICE.md)); no picture of the sky is traced.

```ts
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";

console.log(milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 }) > 0.7);  // true
console.log(milkyWayBands([0.2, 0.5]).map((band) => band.strips.length));              // [ 188, 10 ]
```

`milkyWayBrightness(point)` is 0 (dark sky) to 1 (the core); `milkyWayBands(levels, { step })` gives ribbons of sky points for `project`; `milkyWayTexture({ width })` paints the whole sky as an RGBA texture for a WebGL sky sphere, with the dust lanes read sharper (`detail`); `toGalactic` and `fromGalactic` change the frame. The demo draws it as soft bands under the stars, in every projection, and its **Milky Way** button turns it off.

## A star's size, temperature and portrait

`@johnmorrisdotca/hoshi-stars/profile` works out how hot, how big and how bright a star is from what the catalogue holds, with the uncertainty of each figure, and `@johnmorrisdotca/hoshi-stars/portrait` draws it from those numbers as SVG, alone or next to the Sun. The picture says it is drawn from numbers and not a photograph, and that its surface texture is generic.

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const arcturus = starProfile(starByName("Arcturus")!);
console.log(Math.round(arcturus.temperature!.value), arcturus.radius!.value.toFixed(1), arcturus.radius!.basis); // 4487 22.4 parallax
console.log(starComparison(arcturus, { name: "Arcturus" })!.startsWith("<svg"));                                 // true
```

The one-standard-error range holds the measured disc for 33 of 43 stars the CHARA Array resolved; [the guide](star-profile.md) says which are off and why, and shows the same in a page, on a server and in an iframe.

## What is near

`@johnmorrisdotca/hoshi-stars/nearest` finds the stars (or Messier objects) nearest a star, an object, a name or a point, by angle on the sky or by distance in space, and the constellations that touch a constellation. One query over all 5,080 stars takes about 1 ms (0.5 to 1.1 ms on a laptop, measured by `test/nearest.test.ts`); there is no index, every star is looked at.

```ts
import { nearest, neighbouringConstellations, within } from "@johnmorrisdotca/hoshi-stars/nearest";

const alcor = nearest("Mizar", { count: 3 }).find((n) => n.thing.name === "Alcor")!;
console.log(alcor.angle.toFixed(2));                                                          // 0.20
console.log(within("Alcyone", 1, { magnitude: 5 }).length);                                // 5
const close = nearest("Sirius", { by: "space", count: 2 });
console.log(close.map((n) => `${n.thing.name} ${n.distance.toFixed(1)}`));                    // [ 'Procyon 5.2', 'Ran 8.0' ]
console.log(close.skipped);                                                                   // 2517
console.log(nearest("M31", { kind: "deep-sky", count: 2 }).map((n) => n.thing.id));          // [ 'M32', 'M110' ]
console.log(neighbouringConstellations("Ori").map((c) => c.abbreviation));                    // [ 'Eri', 'Gem', 'Lep', 'Mon', 'Tau' ]
```

| Function | Gives |
|---|---|
| `nearest(target, { count?, within?, by?, kind?, date?, magnitude?, among? })` | the nearest first, each `{ thing, angle }` (degrees) or, with `by: "space"`, `{ thing, distance, parsecs, error }` (light-years) |
| `within(target, radius, options?)` | all of them within a radius (degrees, or light-years by space) |
| `neighbouringConstellations(text)` | the constellations that share a piece of boundary |

The target is a star, a deep-sky object, a name (`"Mizar"`, `"M31"`), `{ rightAscension, declination }` or, by space, a point `{ x, y, z }` in parsecs. The three-dimensional answers cover only this catalogue: the 2,563 stars of the 5,080 that have a parallax, `error` (light-years) is worked out from the two parallax errors where both stars have one (2,329 of them do) and is `undefined` otherwise, and `skipped` counts the stars left out. Pass `among: [...stars(), ...nearbyStars()]` to count the [nearby stars](tour-space.md#nearby-stars) too. [What is near](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.
