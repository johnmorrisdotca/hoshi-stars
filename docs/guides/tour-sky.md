---
title: Projections, your sky and names
section: explanation
order: 31
description: Map projections, the sky over a place, names, types of object, where facts come from and what you can see tonight.
---

[日本語](ja/tour-sky.md)

## Map projections

`@johnmorrisdotca/hoshi-stars/projection` turns a sky position into a point on a flat chart, and back. It is plain maths with no dependencies, and it adds nothing to a page that does not import it. The projections are `stereographic`, `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide` and `hammer` (Hammer-Aitoff).

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 83.8, declination: -5.4 }, scale: 300 };   // Orion in the middle
const betelgeuse = project("stereographic", starPosition(starByName("Betelgeuse")!), options);
console.log(betelgeuse!.x.toFixed(1), betelgeuse!.y.toFixed(1));            // -26.3 67.4
console.log(unproject("stereographic", betelgeuse!, options)!.rightAscension.toFixed(1));   // 88.8
```

- `x` increases to the right and `y` upward. Right ascension and declination are the sky's longitude and latitude. By default you see the sky as you do looking up: north is up and east is to the LEFT, so `x` grows as right ascension decreases. Pass `mirror: true` for the map convention, with east on the right.
- `project` returns `undefined` for a point that is not on the visible side (the far hemisphere of `orthographic` and `gnomonic`, the antipode of `stereographic`). `unproject` returns `undefined` outside the map.
- `scale` is the radius of the sky in drawing units (default 1). `rotation` turns the chart counterclockwise, in degrees. For `equirectangular` to give degrees, pass `scale: 180 / Math.PI`.
- `mollweide` and `hammer` draw the whole sky as an equal-area oval, 2 sqrt(2) by sqrt(2) times `scale`, with the centre you chose in the middle.
- To place many points with the same projection and options, call `projector(kind, options)` once. It returns a function that takes one point and gives the same answer as `project`. The chart uses it once per frame.
- A million projections take 50 to 230 ms on a laptop (Mollweide is the slowest). The formulas are from J. P. Snyder, *Map Projections: A Working Manual* (USGS Professional Paper 1395, 1987).

## Your sky, and the sky from another planet

`@johnmorrisdotca/hoshi-stars/sky` calculates where a star is in your sky at a given place and time: its altitude (height above the horizon) and its azimuth (compass direction, in degrees from north through east). It is plain maths with no dependencies, and it adds nothing to a page that does not import it.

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

- `horizontal(position, observer, when, options?)` takes a J2000 position (any `{ rightAscension, declination }` in degrees, such as `starPosition(star)`) and returns `{ altitude, azimuth }`. It moves the position to the date (`precess`, IAU 1976) and finds the hour angle from the local mean sidereal time (`greenwichSiderealTime`, IAU 1982). For a position that is already for the date (a planet from an almanac), pass `equinox: "date"`.
- The altitude is geometric unless you pass `refraction: true`, which adds the bending of light by the air (Saemundsson's formula: about 0.48 degree at the horizon, 0.017 at 45 degrees up, none at the zenith). `pressureHpa` (default 1010) and `temperatureC` (default 10) adjust it; it is not applied below -1 degree. `isAboveHorizon` takes the same options.
- Accuracy: about an arc-minute. UTC is used as UT, and nutation, aberration, parallax and the star's own proper motion (its slow movement across the sky; add it with `starPosition(star, when)`) are left out. `heightM` is checked but changes nothing for a star.

### From another planet

The sky of another planet turns about that planet's own pole. `horizontalFrom(position, spin, observer, when)` takes the pole and prime meridian in the form published by the IAU Working Group on Cartographic Coordinates and Rotational Elements (WGCCRE). You supply the planet data; this package never imports wakusei-planets:

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { horizontalFrom } from "@johnmorrisdotca/hoshi-stars/sky";

// Mars, IAU 2015 values at J2000: pole right ascension and declination, and W = w0 + rate * days since J2000
const mars = { pole: { rightAscension: 317.269202, declination: 54.432516 }, primeMeridian: { w0: 176.049863, rate: 350.891982443297 } };
const deneb = starPosition(starByName("Deneb")!);
console.log(horizontalFrom(deneb, mars, { latitude: 90, longitude: 0 }, new Date()).altitude.toFixed(1)); // 79.8
```

- **The stars look the same from every planet.** The nearest star, Proxima Centauri, shifts about 40 arc-seconds seen from Pluto (parallax 0.77 arc-second times 49 AU at the farthest), and a typical star far less, so a J2000 position works anywhere in the solar system. Only the pole and the rotation change.
- `rate` is in degrees per day and may be negative (Venus and Uranus turn the other way). The pole's slow drift and the periodic terms of the IAU tables are not applied: pass the pole for the date if you want them. As everywhere in this package, the time is UTC. It is converted to Terrestrial Time inside (leap seconds from 1972, delta T before), which turns Mars by 0.28 degree. A leap second announced after 2017 is unknown until it is added to the table in `src/time-scale.ts`. Latitude is the angle from the planet's equator on a sphere.
- A spin equal to the Earth's gives the Earth's sky (pole at declination 90 and right ascension 270, `w0` 280.46061837, `rate` 360.98564736629), apart from the precession since J2000.
- 100,000 `horizontal` conversions take about 26 ms on a laptop. The formulas are from J. Meeus, *Astronomical Algorithms* (2nd ed.), chapters 12, 13, 16 and 21.

## A names index for a search box

`@johnmorrisdotca/hoshi-stars/names` has one row for each bright star and Messier object, with its names in English and Japanese, its designations (a Bayer letter is written `α`, `alpha` and `Alp`; also `HR`, `M`, `NGC`), a URL-safe id and the position to point at. `findName`, `nameRowById` and `searchNames` look rows up. The NGC and IC objects are in a separate import, `/names/ngc-ic`. [A names index for a search box](names.md) describes the rows and the known gaps.

## Search by type

Every row of the names index, every deep-sky object and every star in the catalogue has `tags`: its type and the broader types it belongs to. `TAGS` lists them with their English and Japanese names. A name search also finds a type by its name, after the names that match the text, and the `tag` option narrows a list or a search to one type, or to any of several. A star's type comes from the luminosity class in its spectral type, so a star whose spectral type gives none is just `star`. `starTags(spectralType)` returns the types for any spectral type you have.

```ts
import { deepSky } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { searchNames } from "@johnmorrisdotca/hoshi-stars/names";
import { starTags } from "@johnmorrisdotca/hoshi-stars";

console.log(starTags("M1-2Ia-Iab").join());                                // red-supergiant,star,supergiant
console.log(searchNames("planetary nebula").length);                        // 4
console.log(deepSky({ tag: "reflection-nebula" }).map((o) => o.id).join()); // M42,M43,M78
console.log(searchNames("赤色超巨星", { limit: 1 })[0]!.tags.join());       // red-supergiant,star,supergiant
```

## Where facts come from

`@johnmorrisdotca/hoshi-stars/provenance` tells you who discovered a Messier object and when, the day the IAU approved a star's name and the language the name comes from, and where each catalogue comes from. Every fact names its source. Look them up with `objectDiscovery` and `starNameFacts`. The NGC and IC objects are in a separate import, `/provenance/ngc-ic`. [Where things come from](provenance.md) lists the fields and what Wikidata leaves blank.

## What you can see tonight

`@johnmorrisdotca/hoshi-stars/tonight` lists the stars you can see from a place at a given time: above the horizon, with the Sun low enough, and brighter than the limit for that site after the air has dimmed them. The [Tonight page](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html) is this function with a place picker. It does not use the DOM, and you pass in the time.

```ts
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const sky = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(sky.twilight, sky.stars[0]!.star.name); // night Sirius
```

`sky` takes `limit` (`"city"`, `"suburb"`, `"rural"`, `"dark"` or a magnitude), `minAltitude`, `extinction`, `moonPenalty` and `all`. Each star has its `altitude`, `azimuth`, `airmass` (how much air you look through; Kasten and Young), `apparentMagnitude` and `ease` (`"easy"`, `"needs dark adaptation"` or `"not tonight"`). The module also has `sunPosition`, `sunAltitude`, `twilightOf` and `airmass`. [What you can see tonight](tonight.md) explains the rules and the limits.
