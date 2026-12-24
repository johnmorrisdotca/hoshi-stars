---
title: Upgrading
section: upgrading
order: 40
description: What can change between versions, and how to move code that used the stars in wakusei-planets to this package.
---

[日本語](ja/upgrading.md)

The package follows semantic versioning:

- Patch (1.0.1): fixes that change no drawing.
- Minor (1.1.0): new stars, constellations, objects and options, and redrawn pictures.
- Major (2.0.0): removal of an id or an export, or any other breaking change to the API.

An id is permanent: from 1.0.0, no id is removed or renamed in a way that stops it working. If a constellation is renamed, its old abbreviation still finds it, and `RENAMED_IDS` in `/constellations` lists it.

A constellation's pictures change only in a minor version, and the changelog names the constellation. Each time, its `revision` goes up by one and `revisedIn` gives the version. Every revision is listed in `@johnmorrisdotca/hoshi-stars/revisions.json`.

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn);
```

To keep a picture exactly as it is, pin an exact version of the package. Old versions stay on npm and the CDN, and new versions do not include old drawings. Before 1.0.0, a minor version could change a name, and `CHANGELOG.md` listed it under **Changed**.

## Chart and Milky Way imports

Import `chartSvg` from `@johnmorrisdotca/hoshi-stars/chart` for an SVG chart. Import `milkyWayBands` from `@johnmorrisdotca/hoshi-stars/milky-way` for the band alone. See [Sky charts](sky-charts.md) for both examples.

## From wakusei-planets' `/stars`

The stars started out in [wakusei-planets](https://github.com/johnmorrisdotca/wakusei-planets). The code moved unchanged, so the functions have the same names and give the same results: just change the import from `@johnmorrisdotca/wakusei-planets/stars` to `@johnmorrisdotca/hoshi-stars`. wakusei-planets' `/stars` is to re-export this package, and this package never imports wakusei-planets.

## What a patch may change

A correction to data or documentation can ship in a patch if the drawings stay the same. A change to a constellation's lines that redraws its picture ships in a minor version.
