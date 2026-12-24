---
title: Constellations and their lines
section: how-to
order: 4
description: The 88 constellations by their English or Japanese names, how to find which one a point is in, their boundaries and a stick figure for each.
---

[日本語](ja/constellations-and-lines.md)

There are three separate imports, so a chart that does not use them stays small: `/constellations` (the names, about 2 kB), `/boundaries` (which constellation a point is in, and the outlines, about 7 kB more) and `/lines` (a stick figure for each, about 2 kB).

## The 88

```js
import { constellation, constellations, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";

const dog = constellation("おおいぬ座");
console.log(dog.abbreviation, dog.name, dog.english, dog.japanese, dog.reading);
console.log(constellations().length, starsIn("Canis Major").slice(0, 3).map((star) => star.name));
// CMa Canis Major Great Dog おおいぬ座 おおいぬざ
// 88 [ 'Sirius', 'Adhara', 'Wezen' ]
```

`constellation` accepts any of a constellation's names, in any case: the IAU abbreviation, the Latin name or genitive, the English name, the Japanese name with or without 座, in katakana or hiragana, or the hiragana reading. It returns `undefined` for anything else. `starsIn` returns the bright stars in a constellation, brightest first.

## Which constellation a point is in

`constellationAt` takes any J2000 position, not just a star's. It uses the IAU boundaries as drawn by Delporte, from N. G. Roman's table, and is exact right up to the line:

```js
import { constellationAt } from "@johnmorrisdotca/hoshi-stars/boundaries";

console.log(constellationAt({ rightAscension: 88.79, declination: 7.41 }).name);
console.log(constellationAt({ rightAscension: 0, declination: 90 }).name);
// Orion
// Ursa Minor
```

`boundaryOf("Ori")` returns the outline as closed rings of `{ rightAscension, declination }` points, one every degree, ready to project and join with straight lines. A ring that crosses 0 h jumps from near 360 to near 0 degrees. Project each point first, and lift the pen where two neighbouring points land far apart on a wide chart.

## The lines

Each constellation has a stick figure of our own design, made of pairs of its bright stars:

```js
import { figureOf, figures } from "@johnmorrisdotca/hoshi-stars/lines";

const dipper = figureOf("UMa");
for (const [a, b] of dipper.segments.slice(0, 3)) console.log(a.name, "to", b.name);
console.log(figures().length, "figures;", dipper.stars.length, "stars in the Great Bear's");
// Dubhe to Merak
// Merak to Phecda
// Phecda to Megrez
// 88 figures; 9 stars in the Great Bear's
```

A figure is `{ constellation, stars, segments }`, and each segment is a pair of stars to project and join. Both stars of every line are inside the figure's own constellation, so no figure runs into its neighbour. That is why a few shapes you know from books are open here: the Great Square of Pegasus is missing its Alpheratz corner, because Alpheratz is in Andromeda. The figures were drawn from the star data, not copied from any book, atlas or program (see [Data and licences](data-and-licences.md)).
