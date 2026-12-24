---
title: A names index for a search box
section: how-to
order: 15
description: "A row for every bright star and Messier object, plus a separate chunk for NGC and IC objects, with English and Japanese names, designations, constellation, rank, a URL-safe id and sky position, and lookup by id or name."
---

[日本語](ja/names.md)

`@johnmorrisdotca/hoshi-stars/names` is the data for a search box: a row for each of the 5,080 bright stars and 110 Messier objects, built from the tables the package already has (no new data), so a page loads it only when someone searches. The other 11,788 NGC and IC objects are in a separate chunk, `@johnmorrisdotca/hoshi-stars/names/ngc-ic`.

```js
import { findName, nameRowById, nameRows } from "@johnmorrisdotca/hoshi-stars/names";
import { findNgcIc } from "@johnmorrisdotca/hoshi-stars/names/ngc-ic";

const star = findName("alpha Ori");
console.log(star.id, star.name.en, star.name.ja, star.pick);

const galaxy = nameRowById("m31");
console.log(galaxy.id, galaxy.name.en, galaxy.kind, galaxy.pick);

const nebula = findNgcIc("North America Nebula");
console.log(nebula.id, nebula.name.en, nebula.kind);

const rows = nameRows();
console.log(`${rows.length} rows, first ${rows[0].id}`);
```

The output is:

```text
betelgeuse Betelgeuse ベテルギウス S:2061
m31 Andromeda Galaxy galaxy D:M31
ngc7000 North America Nebula nebula
5190 rows, first sirius
```

## Row fields

| Field | Meaning |
|---|---|
| `id` | A stable, URL-safe id: `betelgeuse`, `alpha-orionis`, `58-orionis`, `hr-1234`, `m31`, `ngc7000`. A named star uses its name. A star with a Bayer letter or Flamsteed number uses that, spelled out with the constellation's genitive. Others use `hr-` and the Bright Star Catalogue number. Stars that would share an id each get `-hr` and their number. Ids are unique, and `nameRowById(id)` looks a row up. |
| `kind` | `star`, `cluster` (open and globular), `nebula` (emission, reflection, planetary, supernova remnant), `galaxy` or `other`. The package does not mark double or variable stars, so there is no kind for them. |
| `detail` | The deep-sky object's type (`globular cluster`) or the star's spectral type. |
| `name` | `en` is the common name, or the designation. `ja` is the katakana name for the 335 stars that have one, otherwise the usual `オリオン座α星` form for a star with a Bayer letter, otherwise absent. The package has no Japanese names for deep-sky objects. The Japanese has not yet been checked by a native reader. |
| `otherNames`, `designations` | Other things a user might type: `α Ori`, `alpha Ori`, `alpha Orionis`, `Alp Ori`, `HR 2061`, `M31`, `Messier 31`, `NGC 224`, `Andromeda Nebula`. |
| `constellation`, `constellationName` | The abbreviation, and the name in English and Japanese. |
| `magnitude`, `weight` | Visual magnitude, and a rank weight (larger ranks first): 8 minus the magnitude (limited to 0 to 14), plus 3 for a common name and 2 for a Messier number. Rows are returned in this order. |
| `rightAscension`, `declination`, `pick` | The position to turn to (J2000 degrees) and the key that the demo's address uses to select it on the map: `S:2061` for a star, `D:M31` for a deep-sky object. |
| `hr` | A star's Bright Star Catalogue number. |
| `tags` | The kinds it can be searched by, including broader ones: `red-supergiant`, `supergiant`, `star`. |

## Looking up a name

`findName(text)` returns the one row that the text names exactly, ignoring case, spacing, accents and the spelling of Greek letters (`α`, `alpha`, `Alp`, `alf`, a superscript as in `π³` or a number written separately as in `pi 3 Ori`): `Betelgeuse`, `alpha Ori`, `α Orionis`, `HR 2061`, `M 31`, `Messier 31`, `NGC 224`, `Andromeda Galaxy`, `ベテルギウス`. Text that matches two rows (`Alpha Centauri` is both `α1 Cen` and `α2 Cen`) returns nothing. `searchNames(text, { limit, kinds })`, for a type-ahead box, returns the rows whose names start with the text and then those that contain it, each group ordered by weight. The NGC and IC chunk has the equivalents: `ngcIcRows`, `ngcIcRowById`, `findNgcIc` and `searchNgcIc`.

## Searching by kind

`searchNames` also recognises a kind of object, in English or Japanese (`planetary nebula`, `球状星団`, `red supergiant`). Rows of that kind come after rows whose names match. Words from a name can be combined with it (`orion nebulae`). The `tag` option of `nameRows`, `searchNames` and their NGC and IC equivalents limits results to one kind, or any of a list, and an empty search then lists them all. `TAGS` lists the kinds.

```js
import { nameRows, searchNames } from "@johnmorrisdotca/hoshi-stars/names";

console.log(searchNames("planetary nebula").map((row) => row.id).sort().join(" ")); // m27 m57 m76 m97
console.log(nameRows({ tag: "reflection-nebula" }).map((row) => row.id).sort().join(" ")); // m42 m43 m78
```

## A smaller first download

A search box needs about 26 kB at first, not 135. `@johnmorrisdotca/hoshi-stars/names/named` has only the 335 stars with common names and the 110 Messier objects (445 rows), with its own `nameRows`, `nameRowById`, `findName` and `searchNames`. Each row is identical to the one `/names` has for the same id, so a page can show results from this chunk and load `/names` (and `/names/ngc-ic`) later without any ids changing.

```js
import { findName, nameRows, searchNames } from "@johnmorrisdotca/hoshi-stars/names/named";

const rows = nameRows();
console.log(`${rows.length} rows, first ${rows[0].id}`);
console.log(findName("alpha Ori").id, findName("NGC 224").id);
console.log(searchNames("andro", { limit: 3 }).map((row) => row.id).join(" "));
```

The output is:

```text
445 rows, first sirius
betelgeuse m31
m31 alpheratz mirach
```

`scripts/make-names-named.ts` writes the 335 stars to a small table from the bright star table (the Yale data already credited in `NOTICE.md`; no new data). The ids are decided over the whole table when it is written, so the chunk does not need the star table, and a test runs the script again and fails if the file on disk differs. `/names/named` is 26.2 kB gzipped. It has no stars without a common name (`alpha-centauri`, `hr-1234`), so if a search finds nothing, search `/names` too.

## Building your own index

The parts that make up the three entry points are exported for a page that keeps its own list of rows (the rows of one catalogue, or a short list for one page). They are in `/names` and `/names/named`, and all except `deepSkyRow` are also in `/names/ngc-ic`.

- `NAME_KINDS` lists the kinds a row can have (`star`, `cluster`, `nebula`, `galaxy`, `other`), in the order of the `NameKind` type.
- `nameKey(text)` normalises text the way `findName` compares it: lower case, no accents, Greek letters spelled out, single spaces and superscripts as digits. `Messier 31`, `M 31` and `m31` all give `m31`, and `NGC 0224` gives `ngc224`.
- `slugOf(text)` turns text into a URL-safe id, the way row ids are made: lower-case letters and digits separated by single hyphens, without accents (`Boötes` gives `bootes`) and with Greek letters spelled out.
- `deepSkyRow(object, constellations)` makes the row for a deep-sky object from `/deep-sky` or `/deep-sky/ngc-ic`, given the constellations by abbreviation so it can name the one the object is in.
- `nameIndex(rows)` builds an index over a list of rows. Its `rows(kinds)`, `byId(id)`, `find(text)` and `search(text, { limit, kinds })` work like `nameRows`, `nameRowById`, `findName` and `searchNames`. Rows are ordered by weight, largest first, and it throws if two rows have the same id.

```js
import { constellations } from "@johnmorrisdotca/hoshi-stars/constellations";
import { deepSkyObject } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { NAME_KINDS, deepSkyRow, nameIndex, nameKey, slugOf } from "@johnmorrisdotca/hoshi-stars/names";

console.log(NAME_KINDS.join(" ")); // star cluster nebula galaxy other
console.log(nameKey("Messier 31"), nameKey("α Ori"), nameKey("NGC 0224")); // m31 alpha ori ngc224
console.log(slugOf("Rigil Kentaurus"), slugOf("Boötes")); // rigil-kentaurus bootes

const byAbbreviation = new Map(constellations().map((c) => [c.abbreviation, c]));
const row = deepSkyRow(deepSkyObject("M31"), byAbbreviation);
console.log(row.id, row.kind, row.pick); // m31 galaxy D:M31

const mine = nameIndex([row]);
console.log(mine.find("Messier 31").id, mine.rows(["star"]).length); // m31 0
```

## Size

The rows are built on first use from tables the package already ships, so the code adds only a few kilobytes:

| Entry point | Size, gzipped | Contents |
|---|---|---|
| `/names/named` | 26.2 kB | the small index |
| `/names` | 135.7 kB | the star and Messier tables |
| `/names/ngc-ic` | 226.4 kB | the large deep-sky table, and no stars |

The last two are over 60 kB, so load them separately, with `/names/named` first. A page that only needs stars and Messier objects never loads the NGC and IC table. As JSON, the rows are larger than the tables they are built from, because every spelling is written out: the 5,190 rows of `/names` are about 300 kB gzipped (the 5,080 stars about 296 kB), and the 11,788 rows of `/names/ngc-ic` about 332 kB (mostly galaxies). If you serve your own copy, send only the fields you search and show.

## Searching by HD number

`HD 39801` finds Betelgeuse. Each bright star has the Henry Draper number from the Bright Star Catalogue (`star.hd`, with `HD 39801` in the row's `designations`), so this works in both `/names/named` and the full index. Stars without an HD number in the catalogue cannot be found this way.

## Known gaps

- **Flamsteed numbers of stars that also have a Bayer letter** (58 Ori for Betelgeuse) are not in the package's data, so they cannot be searched. Stars with only a Flamsteed number can be.
- **The 5,593 nearby stars are not in the index yet.**
