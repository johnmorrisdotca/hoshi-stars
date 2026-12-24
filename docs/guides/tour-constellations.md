---
title: Constellations, boundaries and sky cultures
section: explanation
order: 30
description: The 88 constellations, their pictures, the whole sky on one map, boundaries, lines and sky cultures.
---

[日本語](ja/tour-constellations.md)

## The 88 constellations

The constellations are a separate import, about 2 kB gzipped, so the bright star entry stays small. Each has its IAU (International Astronomical Union) abbreviation, Latin name and genitive, English name and Japanese name with its hiragana reading (`おおいぬ座`, `おおいぬざ`).

```ts
import { constellation, constellations, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";

const dog = constellation("CMa")!;            // or "Canis Major", "Great Dog", "おおいぬ座", in any case
console.log(dog.name, dog.genitive, dog.english, dog.japanese, dog.reading);   // Canis Major Canis Majoris Great Dog おおいぬ座 おおいぬざ
console.log(constellations().length);                                          // 88
console.log(starsIn("Ori").slice(0, 2).map((s) => s.name));                   // [ 'Rigel', 'Betelgeuse' ]
```

| Function | Returns |
|---|---|
| `constellations()` | all 88, in alphabetical order of Latin name |
| `constellation(text)` | one, by abbreviation, Latin name, genitive, English name, Japanese name or reading; `undefined` if there is none |
| `starsIn(text)` | the bright stars in it, brightest first (throws a `RangeError` if the text is not a constellation) |

## Pictures of the constellations

Each of the 88 has a picture drawn from the package's stars, lines and boundaries, in light and dark versions, with its neighbours drawn faintly around it and no text. The package includes them as files, such as `thumbnails/svg/dark/Ori.svg` and `thumbnails/png/160/light/Ori.png` (the demo site also has 480 and 1200 pixel PNGs). `@johnmorrisdotca/hoshi-stars/thumbnails` draws any of them, or any other set of figures, as an SVG string. `@johnmorrisdotca/hoshi-stars/constellation-facts` provides what a gallery or list needs: meaning, hemisphere, best month, origin, how easy it is to find, asterisms and meteor showers. See [Constellation pictures and facts](constellation-pictures.md).

The picture files take about 5 MB of the installed package (2.9 MB of SVG and 2.3 MB of 160-pixel PNG). No entry point imports them, so a bundle or page includes one only if it links to it. `@johnmorrisdotca/hoshi-stars/thumbnails` contains only the drawing code.

```ts
import { allConstellationFacts } from "@johnmorrisdotca/hoshi-stars/constellation-facts";
import { constellationThumbnail } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const svg = constellationThumbnail("Ori", { theme: "light", size: 160 });
console.log(svg.startsWith("<svg"), allConstellationFacts().filter((f) => f.meteorShowers.length > 0).length); // true 11
```

## The whole sky on one map

`@johnmorrisdotca/hoshi-stars/all-sky` fits the whole sky into a box twice as wide as it is tall, using the Mollweide, Hammer or plate carrée projection, in galactic coordinates (the Galaxy's centre in the middle, with the Milky Way along the middle) or equatorial coordinates. It cuts lines at the edge of the map so that they end at the edge on both sides. The demo's `whole-sky.html` draws all 88 constellations on it with English and Japanese names, zooms with the shared view controls, opens a constellation on the sky map when tapped and prints as a page or poster. See [The whole sky on one map](whole-sky.md).

```ts
import { allSkyLine, allSkyProject } from "@johnmorrisdotca/hoshi-stars/all-sky";
import { boundaryOf } from "@johnmorrisdotca/hoshi-stars/boundaries";

const centre = allSkyProject({ rightAscension: 266.4168, declination: -29.0078 }, { width: 1000 });
console.log(Math.round(centre.x), Math.round(centre.y));                                  // 500 250
console.log(allSkyLine(boundaryOf("Aur").outlines[0]!, { width: 1000 }).length >= 1);     // true
```

## Finding constellations and boundaries

`@johnmorrisdotca/hoshi-stars/boundaries` is a separate import. `constellationAt` returns the constellation that contains a position, and `boundaryOf` and `boundaries` return boundary lines to draw. The boundaries are the IAU's (Delporte 1930) as tabulated by N. G. Roman (1987) for the equinox B1875.0 (VizieR VI/42). A position is first precessed (adjusted for the slow wobble of the Earth's axis) to B1875.0, using the IAU 1976 angles from Meeus.

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { boundaryOf, constellationAt } from "@johnmorrisdotca/hoshi-stars/boundaries";

console.log(constellationAt(starByName("Betelgeuse")!).name);                          // Orion
console.log(constellationAt({ rightAscension: 0, declination: 90 }).abbreviation);      // UMi
console.log(constellationAt({ rightAscension: 135, declination: 65 }, Date.UTC(1950, 0, 1)).abbreviation);   // a position of date: UMa
const outline = boundaryOf("Cru").outlines[0]!;    // closed, J2000 degrees, first point repeated as the last
console.log(outline.length, outline[0]);
```

| Function | Returns |
|---|---|
| `constellationAt(position, when?)` | the `Constellation` containing the J2000 position (or a position of date, if `when` is given); throws `TypeError` or `RangeError` for bad input |
| `boundaryOf(text, { step? })` | one constellation's `outlines`: closed rings of `{ rightAscension, declination }` in J2000 degrees (Serpens has two) |
| `boundaries({ step? })` | all 88, in the order of `constellations()` |

- Every boundary edge follows a line of constant right ascension or declination in B1875.0, which becomes a slightly tilted curve after precession. Each edge is cut into pieces of at most `step` degrees of arc (1 by default, 0.01 to 90), so the whole sky has about 9,700 points at the default. Join them with straight lines and project each point (a ring that crosses 0 h jumps from near 360 to near 0 in degrees).
- The results are checked against Roman's 8 test positions, against all 2,736 bright stars whose catalogue entry names a constellation (all agree) and against the areas listed by the IAU (Hydra 1302.8 and Crux 68.4 square degrees; the 88 add up to the whole sky, 41,253).
- A point within a few arc-seconds of a boundary may fall on either side, because the table is given to a hundredth of a second of time and the precession formula is the modern one, not that of 1930.
- The data adds about 7 kB gzipped to the constellations table, and 100,000 lookups take about 40 ms.

The demo's `birthday.html` uses `constellationAt` to answer one question: which constellation was the Sun actually in on a given day, such as your birthday? It shows the answer, the dates the Sun entered and left, a chart of the stars around the Sun with the ecliptic (the Sun's yearly path) and the 13 constellations that the path crossed that year, including Ophiuchus. It is astronomy only: these dates differ from the traditional sign dates, and the page says so. It opens on today and can step a day at a time. [The Sun on your birthday](sun-on-a-birthday.md) explains how it works and how it is tested.

Try the constellation quiz at `quiz.html`. You pick from six names in the Western, Japanese or Chinese sky, and **Annotated** shows the neighbouring figures. Enter your latitude to practise the evening sky for the current month. See [the quiz guide](constellation-quiz.md).

## Constellation lines

`@johnmorrisdotca/hoshi-stars/lines` is a separate import, about 2 kB gzipped, so a chart without lines does not load it. Each of the 88 constellations has a stick figure, made of pairs of bright stars to join with a line. The figures are the package's own, based on the star data (`NOTICE.md`). Every star in a figure is inside its constellation, so figures never run into each other.

```ts
import { figureOf, figures } from "@johnmorrisdotca/hoshi-stars/lines";

const orion = figureOf("Ori");               // or "Orion", "Hunter", "オリオン座"
console.log(orion.stars.length, orion.segments.length);
for (const [a, b] of orion.segments) console.log(a.name ?? a.designation, "to", b.name ?? b.designation);
console.log(figures().length);               // 88
```

| Function | Returns |
|---|---|
| `figures()` | all 88 figures, in the order of `constellations()` |
| `figureOf(text)` | one figure, by any name that `constellation` accepts: its `constellation`, the `stars` it uses and the `segments` (pairs of stars) to draw (throws a `RangeError` if the text is not a constellation) |

- Project each star with `/projection` and draw each pair as a line. On a wide projection (equirectangular, Mollweide, Hammer), skip a line whose two ends are more than half the chart apart, because it crosses the edge.
- A constellation may have a figure with one star and no lines if no line makes sense. In this version, every constellation has lines.

## Sky cultures

These are other figures and names for the same stars. `constellations`, `constellation`, `starsIn`, `figures` and `figureOf` accept a culture as an extra argument. Without it, they return the 88 IAU constellations. Each culture is a separate import:

- `/cultures/western`: the 88 with names in Latin, English, Japanese and Chinese (Simplified and Traditional, with pinyin), and 17 asterisms such as the Big Dipper and the Summer Triangle.
- `/cultures/japanese`: the 88 with Japanese names, and 18 traditional names and figures (昴 Subaru, 北斗七星, 鼓星, 織姫 and 彦星, with readings).
- `/cultures/chinese`: 三垣二十八宿, the Three Enclosures and the Twenty-Eight Mansions (246 asterisms with Traditional and Simplified names and pinyin).

```ts
import { constellation, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

console.log(constellation("北斗", chinese)!.readings.zh, starsIn("beidou", chinese).length);   // běi dǒu 7
console.log(figureOf("すばる", japanese).asterism.names.en, figureOf("羽林軍", chinese).asterism.missing); // Subaru 32
```

| Name | Description |
|---|---|
| `western`, `japanese`, `chinese` | a `Culture`: `id`, `names`, `asterisms()` and `find(text)` |
| `Asterism` | one figure: `id`, `name`, `names` (by `NameLanguage`: `la`, `en`, `ja`, `zh-Hans`, `zh-Hant`), `readings` (`ja` in hiragana, `zh` in pinyin), `aka`, `about`, `kind` (an `AsterismKind`: `constellation`, `asterism` or `mansion`), `group`, `partOf` (a Chinese asterism's enclosure or mansion, where Wikidata states it), `missing`, `chains` of HR numbers and, in the Chinese sky, `numbers` (each star's number in the asterism: `{ 5056: 1, 5107: 2 }` for 角宿) |
| `CultureFigure` (`/lines`) | an `Asterism` with its `stars` and `segments`: only the stars of the figure that the catalogue holds |
| `defineCulture(id, names, make)` (`/culture`) | a culture of your own |

Some Chinese asterisms have stars that are not in the data (fainter than magnitude 6.0, or with no catalogue number in Wikidata). Only the available stars are drawn, and `missing` gives at least how many are absent. The lines of the Chinese figures are the package's own, not the traditional drawings. The asterisms are read from Wikidata (CC0). Stellarium's sky-culture files (GPL, CC BY-SA) are not used (`NOTICE.md`). The demo has a **Sky culture** setting, stored in the address as `culture=chinese`, and picking a figure shows its card. For learners, the Japanese version of the Chinese sky shows kana readings over 三垣, 二十八宿, 星官 and the mansion names when you use the Readings switch (ふりがな) or add `readings=on` to the address. [Sky cultures](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

Docs: https://johnmorrisdotca.github.io/hoshi-stars/docs/ , with a Japanese page for every guide. The embed page is https://johnmorrisdotca.github.io/hoshi-stars/embed.html .
