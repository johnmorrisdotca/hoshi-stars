---
title: Upgrading
section: upgrading
order: 40
description: What changes between versions, and how a script written for the stars in wakusei-planets moves to this package.
---

[日本語](ja/upgrading.md)

The package follows semantic versioning:

- Patch (1.0.1): fixes that do not change any drawing.
- Minor (1.1.0): new stars, constellations and objects, pictures redrawn, and new options.
- Major (2.0.0): removing an id or an export, or a breaking change to the API.

An id is a promise: from 1.0.0 no id is removed, and none is renamed so that it stops working. If a constellation is renamed, its old abbreviation still finds the same constellation, and `RENAMED_IDS` in `/constellations` lists it.

A constellation's pictures change only in a minor version, and the changelog names it. Each time they do, the constellation's `revision` goes up by one and `revisedIn` says the version. Every revision is listed in `@johnmorrisdotca/hoshi-stars/revisions.json`.

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn);
```

To keep a picture looking exactly as it does now, pin one exact version of the package. Old versions stay on npm and on the CDN, and the package does not carry old drawings. Before 1.0.0 a minor version could change a name, and `CHANGELOG.md` listed it under **Changed**.

## 0.1 and what comes next

0.1 is the first version. Each entry point is its own import: `.` (stars), `/constellations`, `/lines`, `/boundaries`, `/deep-sky`, `/deep-sky/ngc-ic`, `/projection` and `/sky`. Later versions add a Milky Way and a star-chart function, each as its own entry point; none will change what an existing one gives.

## From wakusei-planets' `/stars`

The stars were first part of [wakusei-planets](https://github.com/johnmorrisdotca/wakusei-planets). The code moved unchanged, so the functions have the same names and give the same answers: change the import from `@johnmorrisdotca/wakusei-planets/stars` to `@johnmorrisdotca/hoshi-stars`. wakusei-planets' `/stars` will re-export this package, and this package never imports wakusei-planets.

## What a patch may change

The data. A corrected position or a name added to the list of 136 changes no name or type, and a test holds every count. A figure changed to look better redraws a constellation's picture, so it comes in a minor version. If a chart of yours depends on a figure's exact lines, copy the lines you want into your code.
