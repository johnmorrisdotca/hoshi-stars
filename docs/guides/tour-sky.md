---
title: Projections, your sky and names
section: explanation
order: 31
description: Map projections, the sky over a place, names, kinds, where things come from and what you can see tonight.
---

[日本語](ja/tour-sky.md)

## Map projections

`@johnmorrisdotca/hoshi-stars/projection` turns a sky position into a point on a flat chart, and back. Pure maths, no dependencies, and a page that does not import it does not pay for it. The kinds are `stereographic`, `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide` and `hammer` (Hammer-Aitoff).

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 83.8, declination: -5.4 }, scale: 300 };   // Orion in the middle
const betelgeuse = project("stereographic", starPosition(starByName("Betelgeuse")!), options);
console.log(betelgeuse!.x.toFixed(1), betelgeuse!.y.toFixed(1));            // -26.3 67.4
console.log(unproject("stereographic", betelgeuse!, options)!.rightAscension.toFixed(1));   // 88.8
```

- `x` runs right and `y` runs up. The default is the sky seen looking up: north is up and east is to the LEFT, so `x` grows toward decreasing right ascension. Pass `mirror: true` for the map convention, east right.
- `project` gives `undefined` for a point that is not on the visible side (the far hemisphere of `orthographic` and `gnomonic`, the antipode of `stereographic`). `unproject` gives `undefined` outside the map.
- `scale` is the radius of the sky in drawing units (default 1). `rotation` turns the chart anticlockwise, in degrees. For `equirectangular` to give degrees, pass `scale: 180 / Math.PI`.
- `mollweide` and `hammer` are equal-area ovals of the whole sky, 2 sqrt(2) by sqrt(2) times `scale`, turned so the centre is the middle.
- To place many points with the same kind and options, `projector(kind, options)` sets the projection up once and returns a function of one point, with the same answers as `project`. The chart uses it once per frame.
- A million projections take 50 to 230 ms on a laptop (Mollweide is the slowest). The formulas are from J. P. Snyder, *Map Projections: A Working Manual* (USGS Professional Paper 1395, 1987).

## Your sky, and the sky from another planet

`@johnmorrisdotca/hoshi-stars/sky` says where a star stands over your head: its altitude above the horizon and its azimuth (degrees from north through east) at a place and a moment. Pure maths, no dependencies, and a page that does not import it does not pay for it.

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { horizontal, isAboveHorizon, localSiderealTime } from "@johnmorrisdotca/hoshi-stars/sky";

const vancouver = { latitude: 49.28, longitude: -123.12 };   // degrees north, degrees east
const now = new Date("2026-11-08T06:00:00Z");
console.log(horizontal(starPosition(starByName("Sirius")!), vancouver, now)); // { altitude: ..., azimuth: ... }
console.log(horizontal(starPosition(starByName("Polaris")!), vancouver, now).altitude); // 49.8: within a degree of your latitude
console.log(isAboveHorizon(starPosition(starByName("Sirius")!), vancouver, now));
console.log(localSiderealTime(now, vancouver.longitude));      // the right ascension on your meridian
```

- `horizontal(position, observer, when, options?)` takes a J2000 position (any `{ rightAscension, declination }` in degrees, such as `starPosition(star)`), carries it to the date (`precess`, IAU 1976), finds the hour angle from the local mean sidereal time (`greenwichSiderealTime`, IAU 1982) and returns `{ altitude, azimuth }`. A position that is already of the date (a planet from an almanac) takes `equinox: "date"`.
- The altitude is geometric. `refraction: true` adds the bending of light by the air (Saemundsson's formula: about 0.48 degree at the horizon, 0.017 at 45 degrees up, none at the zenith), with `pressureHpa` (default 1010) and `temperatureC` (default 10); it is not applied below -1 degree. `isAboveHorizon` takes the same options.
- Accuracy: about an arc-minute. UTC stands for UT, and nutation, aberration, parallax and the star's own proper motion (add it with `starPosition(star, when)`) are left out. `heightM` is checked but changes nothing for a star.

### From another planet

The sky of another planet turns about that planet's own pole. `horizontalFrom(position, spin, observer, when)` takes the pole and prime meridian as the IAU Working Group on Cartographic Coordinates and Rotational Elements (WGCCRE) gives them, so the planet data stays with you (this package never imports wakusei-planets):

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { horizontalFrom } from "@johnmorrisdotca/hoshi-stars/sky";

// Mars, IAU 2015 values at J2000: pole right ascension and declination, and W = w0 + rate * days since J2000
const mars = { pole: { rightAscension: 317.269202, declination: 54.432516 }, primeMeridian: { w0: 176.049863, rate: 350.891982443297 } };
const deneb = starPosition(starByName("Deneb")!);
console.log(horizontalFrom(deneb, mars, { latitude: 90, longitude: 0 }, new Date()).altitude.toFixed(1)); // 79.8
```

- **The stars look the same from every planet.** The nearest star, Proxima Centauri, shifts about 40 arc-seconds seen from Pluto (parallax 0.77 arc-second times 49 AU at the farthest), a typical star far less, so a J2000 position serves anywhere in the solar system. Only the pole and the turning change.
- `rate` is degrees a day and may be negative (Venus and Uranus turn the other way). The pole's slow drift and the periodic terms of the IAU tables are not applied: pass the pole for the date if you want them. The moment is UTC, like every moment here; it is turned into Terrestrial Time inside (leap seconds from 1972, delta T before), which turns Mars by 0.28 degree. A leap second announced after 2017 is not known until the table in `src/time-scale.ts` gets its row. Latitude is the angle from the planet's equator on a sphere.
- A spin equal to the Earth's gives the Earth's sky (pole at declination 90 and right ascension 270, `w0` 280.46061837, `rate` 360.98564736629), apart from the precession since J2000.
- A hundred thousand `horizontal` conversions take about 26 ms on a laptop. The formulas are from J. Meeus, *Astronomical Algorithms* (2nd ed.), chapters 12, 13, 16 and 21.

## A names index for a search box

`@johnmorrisdotca/hoshi-stars/names` has one row for each bright star and Messier object, with its names in English and Japanese, its designations (Bayer spelt `α`, `alpha` and `Alp`, `HR`, `M`, `NGC`), an address-safe id and where to point; `findName`, `nameRowById` and `searchNames` look them up. The NGC and IC objects are the chunk `/names/ngc-ic`. [The guide](names.md) has the rows and the known gaps.

## Search by kind

Every row of the names index, every deep-sky object and every star of the catalogue carries `tags`: its kind and the broader kinds it belongs to. `TAGS` lists them with their names in English and Japanese. The names searches find a kind by its name, after the names that match the text, and `tag` narrows a list or a search to one kind or any of several. A star's kind comes from the luminosity class in its spectral type, so a star whose type states none is just `star`. `starTags(spectralType)` gives the kinds of any star you have.

```ts
import { deepSky } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { searchNames } from "@johnmorrisdotca/hoshi-stars/names";
import { starTags } from "@johnmorrisdotca/hoshi-stars";

console.log(starTags("M1-2Ia-Iab").join());                                // red-supergiant,star,supergiant
console.log(searchNames("planetary nebula").length);                        // 4
console.log(deepSky({ tag: "reflection-nebula" }).map((o) => o.id).join()); // M42,M43,M78
console.log(searchNames("赤色超巨星", { limit: 1 })[0]!.tags.join());       // red-supergiant,star,supergiant
```

## Where things come from

`@johnmorrisdotca/hoshi-stars/provenance` says who found a Messier object and when, the day the IAU approved a star's name and the language it comes from, and where each catalogue comes from, every fact with the source it was read from; `objectDiscovery` and `starNameFacts` look them up. The NGC and IC objects are the chunk `/provenance/ngc-ic`. [The guide](provenance.md) has the fields and what Wikidata leaves blank.

## What you can see tonight

`@johnmorrisdotca/hoshi-stars/tonight` lists the stars you can see from a place at a moment: above the horizon, with the Sun low enough, brighter than the site's limit once the air has dimmed them. The [Tonight page](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html) is the call with a place picker. Pure: no DOM, and the moment is passed in.

```ts
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const sky = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(sky.twilight, sky.stars[0]!.star.name); // night Sirius
```

`sky` takes `limit` (`"city"`, `"suburb"`, `"rural"`, `"dark"` or a magnitude), `minAltitude`, `extinction`, `moonPenalty` and `all`. Each star has its `altitude`, `azimuth`, `airmass` (Kasten and Young), `apparentMagnitude` and an `ease` (`"easy"`, `"needs dark adaptation"` or `"not tonight"`). `sunPosition`, `sunAltitude`, `twilightOf` and `airmass` come with it. [The guide](tonight.md) has the rules and the limits.
