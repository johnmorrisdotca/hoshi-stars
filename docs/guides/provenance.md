---
title: Where things come from
section: how-to
order: 16
description: "Who discovered each Messier, NGC and IC object and when, the day the IAU approved a star's name and the language it comes from, and where each catalogue comes from, with a source for every fact."
---

[日本語](ja/provenance.md)

`@johnmorrisdotca/hoshi-stars/provenance` answers the questions you might ask once you know an object's name: who discovered it and when, which catalogue its number is from, and where a star's name comes from. Every answer names its source. Where the source gives more than one answer, or one that cannot be right, the answer has a note. The Messier objects and the 335 named stars are in `/provenance` (8.8 kB gzipped). The other 11,788 NGC and IC objects are in a separate import, `@johnmorrisdotca/hoshi-stars/provenance/ngc-ic` (40.3 kB gzipped, including the Messier objects).

```js
import { objectDiscovery, starNameFacts, CATALOGUE_ORIGINS, PROVENANCE_SOURCES } from "@johnmorrisdotca/hoshi-stars/provenance";
import { objectDiscovery as anyDiscovery } from "@johnmorrisdotca/hoshi-stars/provenance/ngc-ic";

const crab = objectDiscovery("M1");
console.log(crab.discoverers.map((one) => one.name).join(", "), crab.date.value, crab.catalogue.compiler);

const nebula = anyDiscovery("NGC 7000");
console.log(nebula.id, nebula.discoverers[0].name, nebula.date.value, nebula.catalogue.years.join());

const star = starNameFacts("Betelgeuse");
console.log(star.name, star.approved, star.origin, PROVENANCE_SOURCES[star.sources.approved].address);

console.log(objectDiscovery("M31").notes[0]);
console.log(CATALOGUE_ORIGINS.ic.objects, "objects in the IC");
```

The output is:

```text
John Bevis 1731 Charles Messier
NGC 7000 William Herschel 1786-10-24 1888
Betelgeuse 2016-06-30 Arabic https://www.pas.rochester.edu/~emamajek/WGSN/IAU-CSN.txt
The date is later than the catalogue the object is in, so it cannot be its discovery; it is shown as Wikidata gives it, and no other source was read to correct it.
5386 objects in the IC
```

## An object's discovery

`objectDiscovery(id)` takes an object's id in the form `deepSkyObject` uses (`M1`, `NGC 7000`, `IC 434`; any case, with or without the space) and returns:

| Field | What it is |
|---|---|
| `discoverers` | The people Wikidata names as discoverer or inventor, each as `{ name, wikidata }` (the English label in Wikidata, and the item id, such as `Q437582`), in Wikidata's order. Empty when it names none. |
| `date` | `{ value, grain, year }`: the date as text (`1731`, `1779-01-31`, `-0259` for 259 BC), the finest unit it gives (`year`, `month` or `day`) and the year as a number. `null` when Wikidata gives none. |
| `catalogue` | The catalogue the object's number is from: its compiler, the years it was published, the number of objects, a note and the source of these. |
| `notes` | A note for each place where the source disagrees with itself or with the catalogue (see below). Usually empty. |
| `source` | Always `wikidata`, a key of `PROVENANCE_SOURCES`. |

The result is `undefined` for an object for which Wikidata gives neither a discoverer nor a date, and for an id that is not in the set you imported. Look up a Messier object that also has an NGC number by its Messier id, as `deepSkyObject` does (`M1`, not `NGC 1952`).

### What Wikidata gives

7,918 of the 11,898 objects have an answer: 7,765 have a discoverer and 7,646 a date. Wikidata has neither for the other 3,980, and the package does not fill the gaps from anywhere else. The discoverer is the statement "discoverer or inventor" (P61), and the date is "date of discovery or invention" (P575), on the item that has the object's Messier, NGC or IC code (P528). A value that is not a person (an institution, for example) is left out. There are 106 people in all. `NOTICE.md` has both queries word for word, with the day they were run, and `scripts/make-discovery-data.py` runs them again.

Anyone can edit Wikidata, and some of its dates cannot be discovery dates. The package marks the problems it can detect without another source, and still shows the value:

- **A date later than the catalogue's publication** (after 1800 for a Messier object, after 1908 for an NGC or IC object), such as Andromeda's `1964-01` (4 objects in all). It is shown as Wikidata gives it, with a note saying so, so that a page can hide it or show both.
- **More than one date** for an object: the earliest is shown, with a note that there are several (17 objects).
- **A date less precise than a year:** the year is shown, with a note. No date is that imprecise at present; the note is there in case a later download has one.

### The catalogues

`CATALOGUE_ORIGINS` describes the three catalogues: `messier` (Charles Messier; 45 objects in the first version of 1774 and 103 in the final one of 1781), `ngc` (John Louis Emil Dreyer; 7,840 objects, 1888) and `ic` (Dreyer's two supplements, 1895 and 1908; 5,386 objects). The facts come from the Wikipedia articles "Messier object" and "New General Catalogue" and each entry's `source` field records this. Only facts are used; no text is copied.

## A star's name

`starNameFacts(star)` takes an HR number or a common name (any case) and returns `hr`, `name`, `approved` (the day the IAU Working Group on Star Names approved the name, `2016-06-30` for most), `origin` (the language or culture the name comes from: `Arabic`, `Latin`, `Greek`, `Chinese`, `Wardaman` and others), `notes` and `sources`. The approval date comes from the IAU Catalog of Star Names (updated 2022-04-04) and the origin from the "Name origin" column of Wikipedia's "List of proper names of stars". Each is `null` when its source has nothing.

- **332 of the 335 names have an approval date.** Navi, Men and Rutilicus are in the package's list but not the IAU's, so they have no date, and a note says so. They have no origin either: the Wikipedia table gives none.
- **A few origins say `unknown`.** That is Wikipedia's own word, passed on as it is.

`NAMED_STAR_FACT_IDS` lists the HR numbers of the 335 stars that have facts.

`DISCOVERY_OBJECT_COUNT`, in `/provenance/ngc-ic`, is the number of objects with an answer (7,918).

## Not here yet

The demo's pick card and the data files do not include these facts yet. The discoverers' names are in English only.
