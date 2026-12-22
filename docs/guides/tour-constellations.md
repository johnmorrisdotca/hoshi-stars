---
title: Constellations, boundaries and sky cultures
section: explanation
order: 30
description: The 88 constellations, their pictures, the whole sky on one map, boundaries, lines and sky cultures.
---

[日本語](ja/tour-constellations.md)

## The 88 constellations

Their own import, about 2 kB gzipped, so the bright-star entry stays small. Each has its IAU abbreviation, Latin name and genitive, English name, and Japanese name with its hiragana reading (`おおいぬ座`, `おおいぬざ`).

```ts
import { constellation, constellations, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";

const dog = constellation("CMa")!;            // or "Canis Major", "Great Dog", "おおいぬ座", in any case
console.log(dog.name, dog.genitive, dog.english, dog.japanese, dog.reading);   // Canis Major Canis Majoris Great Dog おおいぬ座 おおいぬざ
console.log(constellations().length);                                          // 88
console.log(starsIn("Ori").slice(0, 2).map((s) => s.name));                   // [ 'Rigel', 'Betelgeuse' ]
```

| Function | Gives |
|---|---|
| `constellations()` | all 88, alphabetical by Latin name |
| `constellation(text)` | one, by abbreviation, Latin name, genitive, English name, Japanese name or reading; `undefined` if none |
| `starsIn(text)` | the bright stars that lie in it, brightest first (`RangeError` for a text that is no constellation) |

## Pictures of the constellations

Each of the 88 has a picture drawn from this package's own stars, lines and boundaries, in a light and a dark look, with its neighbours faint round it and no text in the drawing. The package ships them as files, `thumbnails/svg/dark/Ori.svg` and `thumbnails/png/160/light/Ori.png` (the demo site also has 480 and 1200 pixel PNGs), and `@johnmorrisdotca/hoshi-stars/thumbnails` draws any of them, or any other set of figures, as an SVG string. `@johnmorrisdotca/hoshi-stars/constellation-facts` adds what a gallery or a list needs: the meaning, hemisphere, best month, origin, how easy it is to find, asterisms and meteor showers. See [Constellation pictures and facts](constellation-pictures.md).

The picture files are about 5 MB of the installed package (2.9 MB of SVG, 2.3 MB of 160-pixel PNG), on disk only: no entry point imports them, so a bundle or a page never carries them unless it links to one, and `@johnmorrisdotca/hoshi-stars/thumbnails` is the drawing code alone.

```ts
import { allConstellationFacts } from "@johnmorrisdotca/hoshi-stars/constellation-facts";
import { constellationThumbnail } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const svg = constellationThumbnail("Ori", { theme: "light", size: 160 });
console.log(svg.startsWith("<svg"), allConstellationFacts().filter((f) => f.meteorShowers.length > 0).length); // true 11
```

## The whole sky on one map

`@johnmorrisdotca/hoshi-stars/all-sky` fits the whole sky into a box twice as wide as it is tall, in Mollweide, Hammer or plate carrée, galactic (the Galaxy's centre in the middle, the Milky Way along it) or equatorial, and cuts a line at the seam so that it ends on the edge at both sides. The demo's `whole-sky.html` draws all 88 constellations on it with names in English and Japanese, zooms with the family's controls, opens a constellation on the sky map when you tap it, and prints as a page or a poster. See [The whole sky on one map](whole-sky.md).

```ts
import { allSkyLine, allSkyProject } from "@johnmorrisdotca/hoshi-stars/all-sky";
import { boundaryOf } from "@johnmorrisdotca/hoshi-stars/boundaries";

const centre = allSkyProject({ rightAscension: 266.4168, declination: -29.0078 }, { width: 1000 });
console.log(Math.round(centre.x), Math.round(centre.y));                                  // 500 250
console.log(allSkyLine(boundaryOf("Aur").outlines[0]!, { width: 1000 }).length >= 1);     // true
```

## Which constellation, and the boundaries

`@johnmorrisdotca/hoshi-stars/boundaries` is its own import. `constellationAt` says which of the 88 constellations a position is in; `boundaryOf` and `boundaries` give the boundary lines to draw. The boundaries are the IAU's (Delporte 1930) as N. G. Roman (1987) tabulated them on the equinox of B1875.0 (VizieR VI/42); a position is precessed to B1875.0 first, with the IAU 1976 angles from Meeus.

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { boundaryOf, constellationAt } from "@johnmorrisdotca/hoshi-stars/boundaries";

console.log(constellationAt(starByName("Betelgeuse")!).name);                          // Orion
console.log(constellationAt({ rightAscension: 0, declination: 90 }).abbreviation);      // UMi
console.log(constellationAt({ rightAscension: 135, declination: 65 }, Date.UTC(1950, 0, 1)).abbreviation);   // a position of date: UMa
const outline = boundaryOf("Cru").outlines[0]!;    // closed, J2000 degrees, first point repeated as the last
console.log(outline.length, outline[0]);
```

| Function | Gives |
|---|---|
| `constellationAt(position, when?)` | the `Constellation` the J2000 position is in (a position of date when `when` is given); `TypeError` or `RangeError` for bad input |
| `boundaryOf(text, { step? })` | one constellation's `outlines`: closed rings of `{ rightAscension, declination }` in J2000 degrees (Serpens has two) |
| `boundaries({ step? })` | all 88, in the order of `constellations()` |

- Every edge of the boundaries runs along a line of constant right ascension or constant declination on B1875.0, which after precession is a slightly tilted curve. Each edge is cut into pieces of at most `step` degrees of arc (1 by default, 0.01 to 90), so the whole sky is about 9,700 points at the default; join them with straight lines, and project each point (a ring that crosses 0 h jumps from near 360 to near 0 in raw degrees).
- Checked against Roman's own 8 test positions, every one of the 2,736 bright stars whose catalogue entry names a constellation (all agree), and the areas the IAU lists (Hydra 1302.8, Crux 68.4 square degrees; the 88 add up to the whole sky, 41,253).
- A point within a few arc-seconds of a boundary can fall either side: the table is to a hundredth of a second of time and the precession is the modern one, not 1930's.
- About 7 kB gzipped of data on top of the constellations table, and 100,000 lookups take about 40 ms.

The demo's `birthday.html` puts `constellationAt` to work for one question: which constellation was the Sun really in on a day, such as a birthday? It shows the answer, the days the Sun went in and comes out, a chart of the stars around the Sun with the ecliptic, and the 13 constellations its path crosses that year, Ophiuchus among them. It is real astronomy only: those days are not the traditional signs' dates, and the page says so. It opens moving from today, a day at a time. [The Sun on your birthday](sun-on-a-birthday.md) has the details and how it is tested.

Try the constellation quiz in `quiz.html`. Pick from six names in the Western, Japanese or Chinese sky, and use **Annotated** to see neighbouring figures. Enter your latitude to practise the evening sky for your current month. See [the quiz guide](constellation-quiz.md).

## Constellation lines

`@johnmorrisdotca/hoshi-stars/lines` is its own import, about 2 kB gzipped, so a chart without lines pays nothing. Each of the 88 constellations has a stick figure: pairs of its bright stars to join with a line. The figures are our own, decided from the star data (`NOTICE.md`); every star of a line lies inside the constellation, so one figure never runs into the next.

```ts
import { figureOf, figures } from "@johnmorrisdotca/hoshi-stars/lines";

const orion = figureOf("Ori");               // or "Orion", "Hunter", "オリオン座"
console.log(orion.stars.length, orion.segments.length);
for (const [a, b] of orion.segments) console.log(a.name ?? a.designation, "to", b.name ?? b.designation);
console.log(figures().length);               // 88
```

| Function | Gives |
|---|---|
| `figures()` | all 88 figures, in the order of `constellations()` |
| `figureOf(text)` | one, by any name `constellation` accepts: its `constellation`, the `stars` it uses and the `segments` (pairs of stars) to draw (`RangeError` for a text that is no constellation) |

- Project each star with `/projection` and draw each pair as a line. On a wide projection (equirectangular, Mollweide, Hammer) skip a line whose two ends land more than half the chart apart: it crosses the edge.
- A figure with one star and no lines is allowed where a figure makes no sense; every constellation at this version has lines.

## Sky cultures

The same stars under other figures and names. `constellations`, `constellation`, `starsIn`, `figures` and `figureOf` take a culture as an extra argument, and leave out they give the 88 constellations of the IAU, as before. Each culture is its own import: `/cultures/western` (the 88 with their names in Latin, English, Japanese and Chinese, Simplified and Traditional, with pinyin, and 17 asterisms such as the Big Dipper and the Summer Triangle), `/cultures/japanese` (the 88 under their Japanese names and 18 traditional names and figures: 昴 Subaru, 北斗七星, 鼓星, 織姫 and 彦星, with readings) and `/cultures/chinese` (三垣二十八宿, the Three Enclosures and the Twenty-Eight Mansions: 246 asterisms with Traditional and Simplified names and pinyin).

```ts
import { constellation, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

console.log(constellation("北斗", chinese)!.readings.zh, starsIn("beidou", chinese).length);   // běi dǒu 7
console.log(figureOf("すばる", japanese).asterism.names.en, figureOf("羽林軍", chinese).asterism.missing); // Subaru 32
```

| Name | Gives |
|---|---|
| `western`, `japanese`, `chinese` | a `Culture`: `id`, `names`, `asterisms()` and `find(text)` |
| `Asterism` | one figure: `id`, `name`, `names` (by `NameLanguage`: `la`, `en`, `ja`, `zh-Hans`, `zh-Hant`), `readings` (`ja` in hiragana, `zh` in pinyin), `aka`, `about`, `kind` (an `AsterismKind`: `constellation`, `asterism` or `mansion`), `group`, `partOf` (a Chinese asterism's enclosure or mansion, where Wikidata states it), `missing`, `chains` of HR numbers and, in the Chinese sky, `numbers` (each star's number in the asterism: `{ 5056: 1, 5107: 2 }` for 角宿) |
| `CultureFigure` (`/lines`) | an `Asterism` with its `stars` and `segments`: only the stars of the figure that the catalogue holds |
| `defineCulture(id, names, make)` (`/culture`) | a culture of your own |

A Chinese asterism with stars not in our data (fainter than magnitude 6.0, or given no catalogue number in Wikidata) draws only the stars we have, and `missing` says at least how many it lacks. The lines of the Chinese figures are our own joins, not the traditional drawing. The Chinese asterisms are read from Wikidata (CC0); Stellarium's sky-culture files (GPL, CC BY-SA) are not used (`NOTICE.md`). The demo has a **Sky culture** choice, kept in the address as `culture=chinese`, and picking a figure shows its card. For learners, the Japanese page of the Chinese sky puts kana readings over 三垣, 二十八宿, 星官 and the mansions' names with its Readings switch (ふりがな) or `readings=on` in the address. [Sky cultures](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

Docs: https://johnmorrisdotca.github.io/hoshi-stars/docs/ , with a Japanese page for every guide. The embed page is https://johnmorrisdotca.github.io/hoshi-stars/embed.html .
