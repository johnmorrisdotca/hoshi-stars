---
title: Objects, star sizes and neighbours
section: explanation
order: 32
description: Deep-sky objects, black holes, pictures, the Milky Way, star sizes and temperatures and nearby objects.
---

[日本語](ja/tour-objects.md)

## Deep-sky objects

There are two imports, so a page only loads what it uses. `@johnmorrisdotca/hoshi-stars/deep-sky` has the 110 Messier objects (about 6 kB gzipped), and `@johnmorrisdotca/hoshi-stars/deep-sky/ngc-ic` adds the NGC and IC objects, 11,898 in all (about 220 kB gzipped). Both have the same functions. The data is Wikidata's (CC0), read on 2026-11-08 and checked against NASA/IPAC NED. The results of that check are in [NOTICE.md](../../NOTICE.md).

```ts
import { deepSky, deepSkyObject, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m31 = deepSkyObject("M31")!;              // or "NGC 224", "Messier 31", "Andromeda Galaxy", in any case
console.log(m31.id, m31.ngc, m31.name, m31.type, m31.magnitude);                  // M31 NGC 224 Andromeda Galaxy galaxy 3.4
console.log(m31.rightAscension.toFixed(3), m31.declination.toFixed(3));           // 10.685 41.269
console.log(messier().length, deepSky({ type: "globular cluster" }).length);      // 110 29
console.log(deepSky({ magnitude: 4 }).map((o) => o.id));                          // [ 'M7', 'M31', 'M42', 'M44', 'M45' ]
```

| Function | Returns |
|---|---|
| `messier()` | the 110 objects, M1 to M110 (`/deep-sky` only) |
| `deepSky({ catalogue?, magnitude?, type? })` | the objects matching the options, in catalogue order (Messier, then NGC, then IC). `catalogue` is `"messier"`, `"ngc"` or `"ic"` (objects with a number in it), and `magnitude` is the faintest to include |
| `DEEP_SKY_CATALOGUES`, `DEEP_SKY_TYPES` | the values that `catalogue` accepts (`"messier"`, `"ngc"`, `"ic"`) and the object types that `type` accepts |
| `deepSkyObject(text)` | one object by `M31`, `NGC 224`, `IC 434`, any other NGC or IC number it has, or an English name; `undefined` if there is none |
| `galaxyDistance(object)` | a galaxy's distance (see the next section); `null` for other objects and galaxies without one (`/deep-sky` has only the Messier galaxies) |

Each object has these fields:

| Field | Meaning |
|---|---|
| `id`, `messier`, `ngc`, `ic`, `otherIds` | designations, each a string such as `"NGC 224"` |
| `name` | English name |
| `type` | `galaxy`, `globular cluster`, `open cluster`, `nebula`, `planetary nebula`, `supernova remnant` or `other` |
| `constellation` | IAU abbreviation |
| `rightAscension`, `declination` | position in degrees, J2000 |
| `magnitude` | visual magnitude, or `undefined` |
| `sizeArcmin` | major axis in arc-minutes, or `undefined` |

- **M102** is disputed. Messier's description fits M101, but modern lists identify it as the galaxy NGC 5866, as this table does. **M40** is a double star (Winnecke 4) and **M73** is four stars in a line. Both have the type `other`; they are included because Messier listed them.
- **Magnitudes and sizes of the Messier objects** are the published visual magnitudes and major axes from NASA HEASARC's Messier table, because Wikidata's V magnitudes are more than a magnitude off for 14 of them (for the four planetary nebulae, it gives the central star's). NGC and IC magnitudes are Wikidata's, except that planetary nebulae have none, because Wikidata's value is the central star's. About four in ten have no magnitude, and almost none has a size.
- **Positions** are Wikidata's. Every Messier object and a sample of the others were compared with NED. Objects that differed by more than an arc-minute are listed in [NOTICE.md](../../NOTICE.md), and where Wikidata was wrong, the table uses NED's position.

### Distances to galaxies

`galaxyDistance(object)` returns the distance to 6,201 of the 10,231 galaxies, including all 40 Messier galaxies. It is the median of Wikidata's "distance from Earth" statements (CC0). The result is a `GalaxyDistance`:

| Field | Meaning |
|---|---|
| `lightYears`, `parsecs` | the distance |
| `error` | a `DistanceValue` in both units, or `null` if no statement has error bounds |
| `method` | always `"compiled, method not stated"` |
| `sources` | a `GalaxyDistanceSource`: `name`, `licence`, `items` (Wikidata item numbers to look up) and `values` |
| `count` | the number of statements |
| `spread` | the `low` and `high` statements, each a `DistanceValue` |
| `disagree` | `true` if the highest statement is more than 1.2 times the lowest |

Wikidata collects published values without naming the method. The `error` is therefore one statement's own error bound, not a total error. When `disagree` is `true`, the distance is much less precise than its digits suggest. Deprecated statements are not used, and neither are values under 20 kiloparsecs (these belong to star clusters that the table calls galaxies). The [guide](deep-sky-pictures.md) and [NOTICE.md](../../NOTICE.md) give the details and list the sources that are not used.

```ts
import { deepSkyObject, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m74 = galaxyDistance(deepSkyObject("M74")!)!;
console.log(Math.round(m74.lightYears / 1e5) / 10, m74.count, m74.disagree);               // 29.2 2 true
console.log(m74.spread.low.parsecs, m74.spread.high.parsecs, m74.method);                  // 7200000 10731000 compiled, method not stated
console.log(galaxyDistance(deepSkyObject("M33")!)!.error?.parsecs, m74.sources[0]?.items);  // 100000 [ 'Q14013' ]
```

## Black holes

`@johnmorrisdotca/hoshi-stars/black-holes` contains 301 black holes with positions on the sky:

- 78 stellar-mass black holes in X-ray binaries (Cygnus X-1, V404 Cygni, A0620-00);
- 5 quiet ones, found through a companion's orbit or a lensed star (Gaia BH1, BH2 and BH3, VFTS 243, OGLE-2011-BLG-0462);
- 218 supermassive ones with a measured mass (Sagittarius A*, M87*, M31's).

Each has its mass and distance with their ranges, its companion star, how and when it was found, and the paper behind each fact. It is a separate import (about 22 kB gzipped). [Black holes](black-holes.md) explains the details, including what a `candidate` is and what is left out, and [NOTICE.md](../../NOTICE.md) lists the sources and their terms.

```ts
import { blackHole, blackHoles } from "@johnmorrisdotca/hoshi-stars/black-holes";

const sgr = blackHole("Sgr A*")!;     // or "Sagittarius A*", in any case
console.log(sgr.kind, sgr.constellation, sgr.massSuns?.value, sgr.sources.mass[0]?.citation);  // supermassive Sgr 4297000 GRAVITY Collaboration 2022, A&A 657, L12
console.log(blackHoles({ kind: "quiet" }).map((b) => b.name).join(", "));  // VFTS 243, Gaia BH2, Gaia BH1, OGLE-2011-BLG-0462, Gaia BH3
```

## Deep-sky sizes and pictures

A galaxy, cluster or nebula is not a point: Andromeda is three degrees long. `@johnmorrisdotca/hoshi-stars/deep-sky/shape` gives the size, axis ratio and angle that catalogues have measured (RC3 and NASA/IPAC NED for 9,812 galaxies) and the outline on the sky. `.../deep-sky/ngc-ic-shape` covers all 11,898 objects, 9,888 of which have a size. Each value is a measurement or `undefined`, never a guess, and an object with no minor axis or angle is drawn as a circle.

`.../deep-sky/pictures` gives the position of each of 145 pictures, covering 84 Messier objects and 31 brighter NGC and IC objects:

- 98 survey pictures (SDSS, 2MASS, WISE through NASA's SkyView);
- 16 true-colour photographs from NSF NOIRLab and ESO (CC BY 4.0);
- 31 finer pictures from ESA/Hubble, ESA/Webb and ESO (CC BY 4.0), laid over them.

Each is placed at its true position and size and credited in [NOTICE.md](../../NOTICE.md). The files (at most 90 kB each, about 10 MB in all) are not in the npm package. They are on the demo site, where `pictureUrl` points by default. See the [guide](deep-sky-pictures.md).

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

`@johnmorrisdotca/hoshi-stars/milky-way` is a brightness map of the Milky Way in about 11 kB. It shows the band along the galactic equator, the bright core toward Sagittarius, and the Great Rift, the Coalsack and the Cygnus Rift as darker areas. `scripts/make-milky-way-data.py` builds it from SAO star counts, NASA's IRAS 100-micron dust map and a central bulge modelled with the package's own figures (see [NOTICE.md](../../NOTICE.md)). No picture of the sky is traced.

```ts
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";

console.log(milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 }) > 0.7);  // true
console.log(milkyWayBands([0.2, 0.5]).map((band) => band.strips.length));              // [ 188, 10 ]
```

| Function | Returns |
|---|---|
| `milkyWayBrightness(point)` | the brightness from 0 (dark sky) to 1 (the core) |
| `milkyWayBands(levels, { step })` | ribbons of sky points to pass to `project` |
| `milkyWayTexture({ width })` | the whole sky as an RGBA texture for a WebGL sky sphere, with the dust lanes sharpened (`detail`) |
| `toGalactic`, `fromGalactic` | convert between coordinate frames |

The demo draws it as soft bands under the stars in every projection, and the **Milky Way** button turns it off.

## Star sizes, temperatures and portraits

`@johnmorrisdotca/hoshi-stars/profile` calculates a star's temperature, size and brightness from the catalogue data, with the uncertainty of each. `@johnmorrisdotca/hoshi-stars/portrait` draws it from those numbers as SVG, alone or next to the Sun. The picture says that it is drawn from numbers, is not a photograph and has a generic surface texture.

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const arcturus = starProfile(starByName("Arcturus")!);
console.log(Math.round(arcturus.temperature!.value), arcturus.radius!.value.toFixed(1), arcturus.radius!.basis); // 4487 22.4 parallax
console.log(starComparison(arcturus, { name: "Arcturus" })!.startsWith("<svg"));                                 // true
```

The one-standard-error range includes the measured disc size for 33 of 43 stars measured with the CHARA Array. [The guide](star-profile.md) explains which are off and why, and shows how to use the portraits in a page, on a server and in an iframe.

## Nearby objects

`@johnmorrisdotca/hoshi-stars/nearest` finds the stars (or Messier objects) nearest to a star, object, name or point, either by angle on the sky or by distance in space, and the constellations that border a constellation. A query over all 5,080 stars takes about 1 ms (0.5 to 1.1 ms on a laptop, measured by `test/nearest.test.ts`). There is no index: every star is checked.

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

| Function | Returns |
|---|---|
| `nearest(target, { count?, within?, by?, kind?, date?, magnitude?, among? })` | results nearest first, each `{ thing, angle }` (degrees) or, with `by: "space"`, `{ thing, distance, parsecs, error }` (light-years) |
| `within(target, radius, options?)` | everything within a radius (degrees, or light-years for `by: "space"`) |
| `neighbouringConstellations(text)` | the constellations that share a boundary |

The target can be a star, a deep-sky object, a name (`"Mizar"`, `"M31"`), `{ rightAscension, declination }` or, for distance in space, a point `{ x, y, z }` in parsecs. Distances in space cover only this catalogue: the 2,563 stars of the 5,080 that have a parallax. `error` (in light-years) is calculated from the two parallax errors when both stars have one (2,329 of them do) and is `undefined` otherwise. `skipped` counts the stars left out. To include the [nearby stars](tour-space.md#nearby-stars), pass `among: [...stars(), ...nearbyStars()]`. [What is near](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.
