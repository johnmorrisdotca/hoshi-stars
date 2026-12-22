<p align="center"><a href="https://johnmorrisdotca.github.io/hoshi-stars/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hoshi-stars/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/hoshi-stars/main/docs/images/thumbnail.png" alt="Hoshi Stars: a sky chart of Orion with its constellation lines, on the soft band of the Milky Way." width="1200"></picture></a></p>

# Hoshi Stars 星

<p>Part of <strong>Space Program X (SPX)</strong>, the space packages: <a href="https://github.com/johnmorrisdotca/wakusei-planets">Wakusei Planets</a> · <a href="https://github.com/johnmorrisdotca/hoshi-stars">Hoshi Stars</a> · <a href="https://github.com/johnmorrisdotca/chikyu-earth">Chikyu Earth</a> · <a href="https://github.com/johnmorrisdotca/uchusen-rockets">Uchusen Rockets</a></p>

**[Open the demo](https://johnmorrisdotca.github.io/hoshi-stars/)**: a sky chart you turn, zoom and search, in English and Japanese. It runs in the browser of a phone, a tablet or a computer: nothing to install, no account, and it is free.

**The same stars, seen three ways:** the 88 Western constellations, the traditional Japanese names and figures, and the Chinese Three Enclosures and Twenty-Eight Mansions (三垣二十八宿), with names in English, Japanese and Chinese. It is a way to learn and to compare, not an authority on any tradition.

<p align="center"><img alt="The demo on a desk: the constellation Orion on the sky chart, its lines and boundary drawn over the Milky Way, with the search box and Orion's card beside it" src="docs/images/chart-desk.webp" width="620"> <img alt="The same chart on a phone: Orion with its bright stars named, and the zoom buttons under it" src="docs/images/chart-phone.webp" width="200"></p>

<p align="center"><img alt="The same patch of sky, side by side: on the left Orion with its Western figure, on the right the same stars under the Chinese mansion 參宿 (Shēn, the Three Stars) and its neighbours" src="docs/images/sky-cultures.webp" width="820"></p>

The limits of that picture, in plain words: the lines of the Chinese figures are our own joins, not the traditional drawings; a figure with stars not in our data (fainter than magnitude 6.0, or given no catalogue number in Wikidata) is drawn short, and its card says how many stars are missing; and the Chinese asterisms are read from Wikidata. More in [Sky cultures](#sky-cultures) and [Limits](#limits).

## Who it is for

- **Teachers and students:** a chart that turns and zooms in any browser, and [sheets to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html) in English and Japanese: connect-the-dots constellations, a star wheel to cut out, a sky map for each month and the constellations for where you live.
- **Stargazers and space enthusiasts:** [the constellations for your latitude this month](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45), [the Andromeda Galaxy](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep) among the deep-sky objects, [Cygnus X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes) among the black holes, and [the sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459).
- **Researchers and outreach staff:** distances come with their error, a star's size and temperature with their uncertainty, and every source is named in [NOTICE.md](NOTICE.md). The tables download as CSV and Parquet ([data files](docs/guides/data-files.md)). Read [Limits](#limits) first, and see [How to cite](#how-to-cite).
- **People who come through the zodiac:** the twelve zodiac constellations are real star patterns along the Sun's path, and that path also crosses a thirteenth, Ophiuchus, so the dates the Sun is in each one no longer match the traditional sign dates. See [Ophiuchus](https://johnmorrisdotca.github.io/hoshi-stars/constellation.html?c=Oph), or [all 88](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html), with their stars and their names in three cultures.
- **People learning or teaching Japanese or Chinese, and readers in Japan and China:** every constellation named in English, Japanese (with its hiragana reading) and Chinese (Traditional, Simplified and pinyin), and [the Japanese sky](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori) and [the Chinese sky](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7) under the names you know.
- **Site owners and developers:** the demo's "Put it in your page" panel writes the `<iframe>` for a chart, with no build step; and the stars, constellations, Messier objects and seven projections are typed data with no dependencies, one import for each. The install and the API are below.

## Try it now, nothing to install

**Learn:** **[Sheets to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)** · **[Your sky from a place](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45)** (a sheet of the constellations for your latitude this month: pick your country, or tap Use my location) · **[The 88 constellations, a picture of each](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html)**

**Tap the dots:** **[Tap the stars of a constellation in order](https://johnmorrisdotca.github.io/hoshi-stars/tap-dots.html)** (the connect-the-dots sheets as a game; the line grows as you tap 1, 2, 3)

**Tonight:** **[What can I see tonight, from a place](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html)** (pick your country and region, or tap Use my location)

**Planisphere:** **[A star wheel to turn](https://johnmorrisdotca.github.io/hoshi-stars/planisphere.html)** (drag the wheel, or pick a date and a time: the window is the horizon of your latitude, north or south) · **[A star wheel to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)**

**Look:** **[Orion on the sky chart](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[The Andromeda Galaxy](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep)** · **[Cygnus X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes)** · **[The sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459)** (Alpha Centauri)

**Three skies:** **[Western](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[Japanese](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori)** · **[Chinese](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7)** · **[日本語](https://johnmorrisdotca.github.io/hoshi-stars/?lang=ja)** · **[English](https://johnmorrisdotca.github.io/hoshi-stars/?lang=en)**

## For teachers and families

Hoshi Stars works on a phone or a tablet as well as on a computer, in the browser, and it is free: the code is MIT-licensed, and nothing is installed or signed up for. [The sheets guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/printable-sheets.html) says what each printable sheet is, and [the sky-charts guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/sky-charts.html) shows how to put a chart on your own page. Every source is credited in [NOTICE.md](NOTICE.md) and at the foot of each demo page.

```sh
npm install @johnmorrisdotca/hoshi-stars
```

```ts
import { starByName, starColour, starDistanceLightYears, starPosition, stars } from "@johnmorrisdotca/hoshi-stars";

const sirius = starByName("Sirius")!;
console.log(sirius.designation, sirius.magnitude, starColour(sirius));          // α CMa -1.46 #c9daff
console.log(starDistanceLightYears(sirius)?.toFixed(1), "light-years");          // 8.5 light-years
console.log(starPosition(starByName("Arcturus")!, Date.UTC(2100, 0, 1)).rightAscension.toFixed(1));   // 213.9
console.log(stars({ magnitude: 2 }).length, "stars as bright as magnitude 2");    // 50 stars as bright as magnitude 2
```

| Function | Gives |
|---|---|
| `stars({ magnitude? })` | the stars as bright as a magnitude, brightest first |
| `starByHr(hr)`, `starByName(text)` | one star by its Bright Star Catalogue number, or its name (English or katakana) or designation |
| `starPosition(star, when?)` | right ascension and declination (degrees, J2000 frame) carried by proper motion |
| `starDistanceLightYears(star)` | the distance from the parallax |
| `starDistance(star)` | the distance with its error and its nearest and farthest |
| `absoluteMagnitude(star)` | how bright the star would look from 10 parsecs, from its magnitude and parallax |
| `luminosityClass(spectralType)` | the luminosity class in a spectral type: `Ia`, `III`, `V` |
| `starTemperatureK(bv)`, `blackBodyColour(kelvin)`, `starColour(star)` | temperature and a colour to draw |

Counts: 15 stars to magnitude 1, 50 to 2, 174 to 3, 518 to 4, 1,630 to 5 and 5,080 to 6.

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

Each of the 88 has a picture drawn from this package's own stars, lines and boundaries, in a light and a dark look, with its neighbours faint round it and no text in the drawing. The package ships them as files, `thumbnails/svg/dark/Ori.svg` and `thumbnails/png/160/light/Ori.png` (the demo site also has 480 and 1200 pixel PNGs), and `@johnmorrisdotca/hoshi-stars/thumbnails` draws any of them, or any other set of figures, as an SVG string. `@johnmorrisdotca/hoshi-stars/constellation-facts` adds what a gallery or a list needs: the meaning, hemisphere, best month, origin, how easy it is to find, asterisms and meteor showers. See [Constellation pictures and facts](docs/guides/constellation-pictures.md).

The picture files are about 5 MB of the installed package (2.9 MB of SVG, 2.3 MB of 160-pixel PNG), on disk only: no entry point imports them, so a bundle or a page never carries them unless it links to one, and `@johnmorrisdotca/hoshi-stars/thumbnails` is the drawing code alone.

```ts
import { allConstellationFacts } from "@johnmorrisdotca/hoshi-stars/constellation-facts";
import { constellationThumbnail } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const svg = constellationThumbnail("Ori", { theme: "light", size: 160 });
console.log(svg.startsWith("<svg"), allConstellationFacts().filter((f) => f.meteorShowers.length > 0).length); // true 11
```

## The whole sky on one map

`@johnmorrisdotca/hoshi-stars/all-sky` fits the whole sky into a box twice as wide as it is tall, in Mollweide, Hammer or plate carrée, galactic (the Galaxy's centre in the middle, the Milky Way along it) or equatorial, and cuts a line at the seam so that it ends on the edge at both sides. The demo's `whole-sky.html` draws all 88 constellations on it with names in English and Japanese, zooms with the family's controls, opens a constellation on the sky map when you tap it, and prints as a page or a poster. See [The whole sky on one map](docs/guides/whole-sky.md).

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

The demo's `birthday.html` puts `constellationAt` to work for one question: which constellation was the Sun really in on a day, such as a birthday? It shows the answer, the days the Sun went in and comes out, a chart of the stars around the Sun with the ecliptic, and the 13 constellations its path crosses that year, Ophiuchus among them. It is real astronomy only: those days are not the traditional signs' dates, and the page says so. It opens moving from today, a day at a time. [The Sun on your birthday](docs/guides/sun-on-a-birthday.md) has the details and how it is tested.

Try the constellation quiz in `quiz.html`. Pick from six names in the Western, Japanese or Chinese sky, and use **Annotated** to see neighbouring figures. Enter your latitude to practise the evening sky for your current month. See [the quiz guide](docs/guides/constellation-quiz.md).

`quiz.html` の星座クイズでは、西洋・日本・中国の空から6択で星座を当てます。**ヒントつき**では、近くの図の名前が表示されます。緯度を入力すると、今月の夕方に見える空で練習できます。[クイズのガイド](docs/guides/ja/constellation-quiz.md)を参照してください。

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

## Map projections

`@johnmorrisdotca/hoshi-stars/projection` turns a sky position into a point on a flat chart, and back. Pure maths, no dependencies, and a page that does not import it does not pay for it. The kinds are `stereographic`, `orthographic`, `gnomonic`, `equidistant`, `equirectangular`, `mollweide` and `hammer` (Hammer-Aitoff).

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 83.8, declination: -5.4 }, scale: 300 };   // Orion in the middle
const betelgeuse = project("stereographic", starPosition(starByName("Betelgeuse")!), options);
console.log(betelgeuse!.x.toFixed(1), betelgeuse!.y.toFixed(1));            // -26.3 67.4
console.log(unproject("stereographic", betelgeuse!, options).rightAscension.toFixed(1));   // 88.8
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

`@johnmorrisdotca/hoshi-stars/names` has one row for each bright star and Messier object, with its names in English and Japanese, its designations (Bayer spelt `α`, `alpha` and `Alp`, `HR`, `M`, `NGC`), an address-safe id and where to point; `findName`, `nameRowById` and `searchNames` look them up. The NGC and IC objects are the chunk `/names/ngc-ic`. [The guide](docs/guides/names.md) has the rows and the known gaps.

## Search by kind / 種類で探す

Every row of the names index, every deep-sky object and every star of the catalogue carries `tags`: its kind and the broader kinds it belongs to. `TAGS` lists them with their names in English and Japanese. The names searches find a kind by its name, after the names that match the text, and `tag` narrows a list or a search to one kind or any of several. A star's kind comes from the luminosity class in its spectral type, so a star whose type states none is just `star`. `starTags(spectralType)` gives the kinds of any star you have.

名前の索引の各行、星雲・星団・銀河の各天体、カタログの各恒星には `tags` があります。その種類と、より広い種類が入ります。`TAGS` に英語と日本語の名前の一覧があります。名前の検索は種類の名前でも探せて、文字が合う名前のあとに並びます。`tag` を指定すると、一つの種類、または複数の種類のどれかに絞れます。恒星の種類はスペクトル型の光度階級から決まるので、光度階級がない恒星は `star` だけになります。手元の恒星の種類は `starTags(spectralType)` でわかります。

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

`@johnmorrisdotca/hoshi-stars/provenance` says who found a Messier object and when, the day the IAU approved a star's name and the language it comes from, and where each catalogue comes from, every fact with the source it was read from; `objectDiscovery` and `starNameFacts` look them up. The NGC and IC objects are the chunk `/provenance/ngc-ic`. [The guide](docs/guides/provenance.md) has the fields and what Wikidata leaves blank.

## What you can see tonight

`@johnmorrisdotca/hoshi-stars/tonight` lists the stars you can see from a place at a moment: above the horizon, with the Sun low enough, brighter than the site's limit once the air has dimmed them. The [Tonight page](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html) is the call with a place picker. Pure: no DOM, and the moment is passed in.

```ts
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const sky = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(sky.twilight, sky.stars[0]!.star.name); // night Sirius
```

`sky` takes `limit` (`"city"`, `"suburb"`, `"rural"`, `"dark"` or a magnitude), `minAltitude`, `extinction`, `moonPenalty` and `all`. Each star has its `altitude`, `azimuth`, `airmass` (Kasten and Young), `apparentMagnitude` and an `ease` (`"easy"`, `"needs dark adaptation"` or `"not tonight"`). `sunPosition`, `sunAltitude`, `twilightOf` and `airmass` come with it. [The guide](docs/guides/tonight.md) has the rules and the limits.

## Deep-sky objects

Two imports, so a page pays only for what it uses. `@johnmorrisdotca/hoshi-stars/deep-sky` is the 110 Messier objects (about 6 kB gzipped); `@johnmorrisdotca/hoshi-stars/deep-sky/ngc-ic` adds the NGC and IC objects, 11,898 in all (about 220 kB gzipped). Both have the same functions. The data is Wikidata's (CC0), read on 2026-11-08 and checked against NASA/IPAC NED; the numbers are in [NOTICE.md](NOTICE.md).

```ts
import { deepSky, deepSkyObject, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m31 = deepSkyObject("M31")!;              // or "NGC 224", "Messier 31", "Andromeda Galaxy", in any case
console.log(m31.id, m31.ngc, m31.name, m31.type, m31.magnitude);                  // M31 NGC 224 Andromeda Galaxy galaxy 3.4
console.log(m31.rightAscension.toFixed(3), m31.declination.toFixed(3));           // 10.685 41.269
console.log(messier().length, deepSky({ type: "globular cluster" }).length);      // 110 29
console.log(deepSky({ magnitude: 4 }).map((o) => o.id));                          // [ 'M7', 'M31', 'M42', 'M44', 'M45' ]
```

| Function | Gives |
|---|---|
| `messier()` | the 110, M1 to M110 (in `/deep-sky` only) |
| `deepSky({ catalogue?, magnitude?, type? })` | the objects that meet the options, in catalogue order: Messier, then NGC, then IC. `catalogue` is `"messier"`, `"ngc"` or `"ic"` (objects with a number in it); `magnitude` the faintest to include |
| `DEEP_SKY_CATALOGUES`, `DEEP_SKY_TYPES` | the catalogue names `catalogue` takes (`"messier"`, `"ngc"`, `"ic"`) and the kinds of object `type` takes |
| `deepSkyObject(text)` | one object by `M31`, `NGC 224`, `IC 434`, any other NGC or IC number it carries, or an English name; `undefined` if none |
| `galaxyDistance(object)` | a galaxy's distance, as the next section says; `null` for anything else or a galaxy with none (`/deep-sky` holds the Messier galaxies only) |

An object has `id`, `messier`, `ngc`, `ic` (each a string such as `"NGC 224"`), `otherIds`, `name`, `type` (`galaxy`, `globular cluster`, `open cluster`, `nebula`, `planetary nebula`, `supernova remnant` or `other`), `constellation` (the IAU abbreviation), `rightAscension` and `declination` (degrees, J2000), `magnitude` (visual, or `undefined`) and `sizeArcmin` (the major axis, or `undefined`).

- **M102** is the Messier object nobody can agree on: Messier's own description fits M101, and the modern lists take it for the galaxy NGC 5866, which is what this table does. **M40** is a double star (Winnecke 4) and **M73** four stars in a row; both are `other`, because Messier listed them.
- **Magnitudes and sizes of the Messier objects** are the published visual magnitudes and major axes of NASA HEASARC's Messier table, because Wikidata's V-band magnitudes for 14 of them are more than a magnitude off (the central star's, for the four planetary nebulae). The NGC and IC magnitudes are Wikidata's, except that a planetary nebula has none (Wikidata's is its central star's); about four in ten have none, and almost none has a size.
- **Positions** are Wikidata's. Every Messier object was compared with NED and a sample of the others too; the objects that were more than an arc-minute apart are listed in [NOTICE.md](NOTICE.md), and where Wikidata was wrong the table has NED's position.

### How far away a galaxy is

`galaxyDistance(object)` gives the distance to 6,201 of the 10,231 galaxies (all 40 Messier galaxies have one), from Wikidata's "distance from Earth" statements (CC0), the median of them. It is a `GalaxyDistance`: `lightYears` and `parsecs`, `error` (a `DistanceValue` with both units, or `null` where no statement has bounds), `method`, `sources` (a `GalaxyDistanceSource`: `name`, `licence`, `items`, the Wikidata item numbers to look up, and `values`), `count`, `spread` (the `low` and `high` statement, each a `DistanceValue`) and `disagree`. The `method` is always `"compiled, method not stated"`: Wikidata gathers published values and names no method, so no value is averaged with another method's and the `error` is the statement's own bound, not a total. Where the highest statement is more than 1.2 times the lowest, `disagree` is `true` and the distance is good to a good deal less than its digits. Statements Wikidata marks deprecated are not used, and neither is any under 20 kiloparsecs (a star cluster that the table calls a galaxy). Details and the other sources that are not used are in the [guide](docs/guides/deep-sky-pictures.md) and [NOTICE.md](NOTICE.md).

```ts
import { deepSkyObject, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m74 = galaxyDistance(deepSkyObject("M74")!)!;
console.log(Math.round(m74.lightYears / 1e5) / 10, m74.count, m74.disagree);               // 29.2 2 true
console.log(m74.spread.low.parsecs, m74.spread.high.parsecs, m74.method);                  // 7200000 10731000 compiled, method not stated
console.log(galaxyDistance(deepSkyObject("M33")!)!.error?.parsecs, m74.sources[0]?.items);  // 100000 [ 'Q14013' ]
```

## Black holes

`@johnmorrisdotca/hoshi-stars/black-holes` is 301 black holes with a place on the sky: 78 stellar-mass ones in X-ray binaries (Cygnus X-1, V404 Cygni, A0620-00), 5 quiet ones found from their companion's orbit or a lensed star (Gaia BH1, BH2 and BH3, VFTS 243, OGLE-2011-BLG-0462) and 218 supermassive ones with a measured mass (Sagittarius A*, M87*, M31's). Each has its mass and distance with their ranges, the companion star, how it was found, the year and the paper behind each fact. It is its own import (about 22 kB gzipped); the guide, [black holes](docs/guides/black-holes.md), has the details, what a `candidate` is and what is left out, and [NOTICE.md](NOTICE.md) has the sources and their terms.

```ts
import { blackHole, blackHoles } from "@johnmorrisdotca/hoshi-stars/black-holes";

const sgr = blackHole("Sgr A*")!;     // or "Sagittarius A*", in any case
console.log(sgr.kind, sgr.constellation, sgr.massSuns?.value, sgr.sources.mass[0]?.citation);  // supermassive Sgr 4297000 GRAVITY Collaboration 2022, A&A 657, L12
console.log(blackHoles({ kind: "quiet" }).map((b) => b.name).join(", "));  // VFTS 243, Gaia BH2, Gaia BH1, OGLE-2011-BLG-0462, Gaia BH3
```

## Deep-sky sizes and pictures

A galaxy, cluster or nebula is not a point: Andromeda is three degrees long. `@johnmorrisdotca/hoshi-stars/deep-sky/shape` gives the size, axis ratio and angle that catalogues measured (RC3 and NASA/IPAC NED for 9,812 galaxies; `.../deep-sky/ngc-ic-shape` for all 11,898 objects, 9,888 of which have a size), the outline on the sky, and `.../deep-sky/pictures` says where each of 131 pictures (98 survey pictures, 14 photographs in true colour and 19 finer ESA/Hubble ones laid over them, of 82 Messier objects and 31 brighter NGC and IC objects) lies; the files (at most 90 kB each, 110 kB for a photograph, 9.9 MB in all) are not in the npm package but on the demo site, which `pictureUrl` points at by default. Each part is a measurement or `undefined`: nothing is guessed, and a missing minor axis or angle is drawn as a circle, never as an ellipse nobody measured. The pictures are survey images (SDSS, 2MASS, WISE through NASA's SkyView), true-colour photographs from NSF NOIRLab and ESO (CC BY 4.0) and ESA/Hubble's images (CC BY 4.0), laid at their true place and size, credited in [NOTICE.md](NOTICE.md). See the [guide](docs/guides/deep-sky-pictures.md).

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

`@johnmorrisdotca/hoshi-stars/milky-way` is a brightness map of the Milky Way in about 11 kB: the band along the galactic equator, the bright core toward Sagittarius, and the Great Rift, the Coalsack and the Cygnus Rift as dimmer places. It is made by `scripts/make-milky-way-data.py` from SAO star counts, NASA's IRAS 100 micron dust map and a bulge of our own figures (see [NOTICE.md](NOTICE.md)); no picture of the sky is traced.

```ts
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";

console.log(milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 }) > 0.7);  // true
console.log(milkyWayBands([0.2, 0.5]).map((band) => band.strips.length));              // [ 188, 10 ]
```

`milkyWayBrightness(point)` is 0 (dark sky) to 1 (the core); `milkyWayBands(levels, { step })` gives ribbons of sky points for `project`; `milkyWayTexture({ width })` paints the whole sky as an RGBA texture for a WebGL sky sphere, with the dust lanes read sharper (`detail`); `toGalactic` and `fromGalactic` change the frame. The demo draws it as soft bands under the stars, in every projection, and its **Milky Way** button turns it off.

## A star's size, temperature and portrait

`@johnmorrisdotca/hoshi-stars/profile` works out how hot, how big and how bright a star is from what the catalogue holds, with the uncertainty of each figure, and `@johnmorrisdotca/hoshi-stars/portrait` draws it from those numbers as SVG, alone or next to the Sun. The picture says it is drawn from numbers and not a photograph, and that its surface texture is generic.

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const arcturus = starProfile(starByName("Arcturus")!);
console.log(Math.round(arcturus.temperature!.value), arcturus.radius!.value.toFixed(1), arcturus.radius!.basis); // 4487 22.4 parallax
console.log(starComparison(arcturus, { name: "Arcturus" })!.startsWith("<svg"));                                 // true
```

The one-standard-error range holds the measured disc for 33 of 43 stars the CHARA Array resolved; [the guide](docs/guides/star-profile.md) says which are off and why, and shows the same in a page, on a server and in an iframe.

## What is near

`@johnmorrisdotca/hoshi-stars/nearest` finds the stars (or Messier objects) nearest a star, an object, a name or a point, by angle on the sky or by distance in space, and the constellations that touch a constellation. One query over all 5,080 stars takes about 1 ms (0.5 to 1.1 ms on a laptop, measured by `test/nearest.test.ts`); there is no index, every star is looked at.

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

| Function | Gives |
|---|---|
| `nearest(target, { count?, within?, by?, kind?, date?, magnitude?, among? })` | the nearest first, each `{ thing, angle }` (degrees) or, with `by: "space"`, `{ thing, distance, parsecs, error }` (light-years) |
| `within(target, radius, options?)` | all of them within a radius (degrees, or light-years by space) |
| `neighbouringConstellations(text)` | the constellations that share a piece of boundary |

The target is a star, a deep-sky object, a name (`"Mizar"`, `"M31"`), `{ rightAscension, declination }` or, by space, a point `{ x, y, z }` in parsecs. The three-dimensional answers cover only this catalogue: the 2,563 stars of the 5,080 that have a parallax, `error` (light-years) is worked out from the two parallax errors where both stars have one (2,329 of them do) and is `undefined` otherwise, and `skipped` counts the stars left out. Pass `among: [...stars(), ...nearbyStars()]` to count the nearby stars too (below). [What is near](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## Printable sheets

`@johnmorrisdotca/hoshi-stars/sheets` draws four printable things as SVG strings measured in millimetres: connect-the-dots constellations (`dotsSvg`: dots sized by brightness and numbered in drawing order, at three levels, with an answer page), the constellations that suit a latitude (`skyForLatitude`, `regionGuideSvg`), a cut-out star wheel for a latitude (`starWheelDisc`, `starWheelPlate`, `starWheelPoster`) and a sky map for a month (`skyMapSvg`), with `DOT_LEVELS`, `WHEEL_LATITUDES` (20 to 70), `dotsSubtitle` (a constellation's name meaning for a title) and `whyFamous` (a note on a few famous ones). English and Japanese, a `kid` type (large, thick lines) and a `normal` one, and no dependency: the [demo](https://johnmorrisdotca.github.io/hoshi-stars/kids.html) puts them in kazoku-ui's print layout (header with the brand and a Name box, footer with credits, version and a QR code) on A4 or US Letter, with a country and region picker, and [ready-made PDFs](https://johnmorrisdotca.github.io/hoshi-stars/pdf/) are built with the site. [The guide](docs/guides/printable-sheets.md) has the details.

Hoshi Stars renders the sky as pictures and pages only. It has no ordering, checkout, print-lab or engraving code.

```ts
import { dotsSvg, skyForLatitude } from "@johnmorrisdotca/hoshi-stars/sheets";

const page = dotsSvg("Cru", { level: "easy", widthMm: 184.6, heightMm: 190, lang: "en" });
const sydney = skyForLatitude(-33.9);
console.log(page.includes("Join the dots from 1 to"), sydney.find((one) => one.constellation.abbreviation === "UMi")?.standing); // true never
```

## See my sky

`<hoshi-my-sky>` is the sky as someone standing outside sees it, at a place and a moment: a horizon with N, E, S and W, stars and constellations where they really are, the Moon in its real phase with its % lit and its rise and set, the planets that are up, and a dark ground under the horizon. A drag turns you round and up. With no `time` it is live. The maths is pure and tested, and is its own import:

```js
import { skyReport } from "@johnmorrisdotca/hoshi-stars/my-sky";

const report = skyReport({ latitude: 49.28, longitude: -123.12 }, new Date("2026-11-17T04:00:00Z"));
console.log(Math.round(report.moon.phase.illuminated * 100), report.moon.phase.name, report.planets.filter((p) => p.up).map((p) => p.id).join()); // 47 first-quarter saturn
```

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm"></script>
<hoshi-my-sky latitude="49.28" longitude="-123.12" style="height: 80vh"></hoshi-my-sky>
```

Set `target` (`planet:mars`, `moon`, `constellation:Ori`, a star's id or a point of your own) and it turns to the thing, rings it and says whether it is up; `marks` draws a page's own points. The attributes, the events, the Moon, planet and camera functions and how to open it from a button are in [See my sky](docs/guides/my-sky.md), and the [My sky page](https://johnmorrisdotca.github.io/hoshi-stars/my-sky.html) of the demo is the element with a place and a time to choose.

## Put a chart in a page

The demo's sky chart is an element: `<hoshi-chart>` draws the bright stars on any of seven projections, with the Milky Way, the figures' lines, the names, the boundaries, the deep-sky objects and the black holes, in English or Japanese and in the Western, Japanese or Chinese sky. A drag moves it, a pinch or Ctrl and the wheel zoom, and a tap says what it landed on (`hoshi-pick`).

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A sky chart from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart constellation="Ori" layers="milky lines names boundaries" style="max-width: 640px"></hoshi-chart>
    <p id="picked">Tap a star.</p>
    <script type="module">
      document.querySelector("hoshi-chart").addEventListener("hoshi-pick", (event) => {
        const { kind, id } = event.detail;
        document.getElementById("picked").textContent = kind === "none" ? "Nothing there." : `${kind} ${id}`;
      });
    </script>
  </body>
</html>
```

The same drawing as one SVG string, with no DOM and no clock, for a server, a build or a print:

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const svg = chartSvg({ width: 800, height: 500, ra: 56.9, dec: 24.1, zoom: 8, culture: japanese, lang: "ja", constellation: "subaru" });
writeFileSync(new URL("subaru.svg", import.meta.url), svg);
console.log("subaru.svg", svg.length > 10000, svg.includes('aria-label="星図"'));
// subaru.svg true true
```

`@johnmorrisdotca/hoshi-stars/chart` (`chartSvg`) is 224.2 kB minified and gzipped, and `/chart/element` and `/chart/define` 245.4 kB: the bright catalogue (146.7 kB) with the boundaries, the figures, the Milky Way and the black holes, and none of the NGC and IC, nearby or faint stars. The custom elements for the chart, My sky and flight use the family's view controls, `@johnmorrisdotca/kazoku-ui`, this package's one dependency. The attributes, the events and the frameworks are in [A sky chart in your page](docs/guides/sky-chart.md).

Your own dated points go on it too (an observing log, a comet's track), with a time range, a track joining a group and a click that says which: see [Your own points on the chart](docs/guides/sky-chart-markers.md) and the [markers page](https://johnmorrisdotca.github.io/hoshi-stars/markers.html) of the demo.

The Moon and the planets your page has worked out go on it as a plain `bodies` list (each by its magnitude, the Moon with its phase, named in English or Japanese, with an optional ecliptic line), and the package imports no planet package: see [Planets and the Moon on the chart](docs/guides/sky-chart-bodies.md).

To draw your own from the numbers, a chart is a few lines of SVG. In React, for example (Vue, Svelte, Angular, Vite, webpack, a plain `<script type="module">` from a CDN, Node and TypeScript are in the [guides](https://johnmorrisdotca.github.io/hoshi-stars/docs/)):

```tsx
import { starColour, stars, type Star } from "@johnmorrisdotca/hoshi-stars";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const view = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };

function place(star: Star): { x: number; y: number } | undefined {
  const at = project("stereographic", star, view);
  return at && { x: 200 + at.x, y: 200 - at.y };
}

function orionSvg(): string {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Orion"><rect width="400" height="400" fill="#0b1020"/>`;
  for (const [a, b] of figureOf("Ori").segments) {
    const from = place(a);
    const to = place(b);
    if (from && to) svg += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#6f93e0"/>`;
  }
  for (const star of stars({ magnitude: 4 })) {
    const at = place(star);
    if (at) svg += `<circle cx="${at.x}" cy="${at.y}" r="${Math.max(1, 4.2 - star.magnitude * 0.7)}" fill="${starColour(star)}"/>`;
  }
  return svg + "</svg>";
}

export function Orion() {
  return <div dangerouslySetInnerHTML={{ __html: orionSvg() }} />;
}
```

For a page that cannot run script, use the embed page in an iframe; the demo's "Put it in your page" panel writes the address for the chart you are looking at:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?proj=stereographic&ra=84&dec=0&zoom=1.5&mag=5&layers=lines,names&c=Ori"
      title="A chart of the sky around Orion"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## Nearby stars

`@johnmorrisdotca/hoshi-stars/nearby` adds the 5,593 stars of the Yale parallax catalogue that the bright stars leave out, among them Proxima Centauri, Barnard's Star and Wolf 359, each with its distance and the error of it. It is its own import (about 240 kB gzipped), so the bright-star import does not grow.

```ts
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStarByName, nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const barnard = nearbyStarByName("Barnard's Star")!;
console.log(`${barnard.lightYears!.toFixed(2)} ${barnard.lightYearsError!.toFixed(2)}`);        // 5.98 0.01
const close = nearest({ x: 0, y: 0, z: 0 }, { by: "space", among: [...stars(), ...nearbyStars()], count: 1 });
console.log(`${(close[0]!.thing as { name?: string }).name} ${close[0]!.distance.toFixed(2)}`); // Proxima Centauri 4.24
```

A distance is good (error under 5%) for 332 of the stars, fair (5% to 20%) for 1,195 and rough (over 20%) for 3,569; 497 have a parallax of 0 or less and no distance. 4,371 positions are from 2MASS and 133 from UCAC4 (found in the faint tiles); the other 1,089 are the Yale catalogue's own and flagged coarse. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## The sky from another star

`@johnmorrisdotca/hoshi-stars/sky-from` moves every star with a distance to where it would be seen from another star, or from any point in space, with its new right ascension, declination, distance and apparent magnitude (`m' = M + 5 log10(d' / 10 pc)`). The Sun is one of the stars: seen from Alpha Centauri it is a star of magnitude 0.45 in Cassiopeia. Near stars move a lot and far ones barely, and the directions are on the Earth's own axes, so the charts and projections work as they do at home. The 2,517 bright stars with no parallax cannot be moved and are left out (`skipped` counts them), as is the viewpoint star. `/sky-from/nearby` adds the nearby stars as its own import.

```ts
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sun = sky.find((star) => star.id === "sun")!;
console.log(`${(sun.rightAscension / 15).toFixed(2)} h ${sun.declination.toFixed(1)} ${sun.magnitude.toFixed(2)}`); // 2.66 h 60.8 0.45
console.log(sky.length, sky.skipped);                                                                        // 2562 2518
```

| Function | Gives |
|---|---|
| `skyFrom(viewpoint, { magnitude?, among? })` | a `SeenSky`: the `SeenStar`s brightest first, each with `rightAscension`, `declination`, `lightYears`, `parsecs`, `magnitude`, `absoluteMagnitude`, `colourIndex` and its `star`, and `skipped`; the viewpoint is a star, a name or a point `{ x, y, z }` in parsecs |
| `skyFromWithNearby(viewpoint, { magnitude? })` (`/sky-from/nearby`) | the same over the bright and the nearby stars |

The demo has a **View from** choice (the Earth's sky, Alpha Centauri, Sirius and more, or the star you picked) that redraws the chart, the constellation lines and the Nearby panel from there, kept in the address as `from=HR5459`. `scripts/check-sky-from.py` checks the result against astropy by hand. [The sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the details.

## A flight through the stars

`@johnmorrisdotca/hoshi-stars/flight` is the arithmetic of a camera that flies: a position in parsecs with the Sun at the origin (the point `skyFrom` takes, so the sky from where the flight is now is `skyFrom(state.position)`), a heading and a speed in multiples of the speed of light. `/flight/places` turns a star, a nearby star or a Messier galaxy into a place to fly to, with how well its distance is known. Neither draws anything.

```ts
import { flightReadout, flightSpeedFor, flightStart, flyToward } from "@johnmorrisdotca/hoshi-stars/flight";
import { flightAddress, flightPlaceById } from "@johnmorrisdotca/hoshi-stars/flight/places";

const vega = flightPlaceById("hr-7001")!;
let flight = { ...flightStart(), speed: flightSpeedFor(vega.lightYears / 3.2616, 4) };
let seconds = 0;
for (;;) {
  const leg = flyToward(flight, vega.position, 1 / 30, { stopAt: 1e-6, easeSeconds: 0.25 });
  flight = leg.state;
  seconds += 1 / 30;
  if (leg.arrived) break;
}
console.log(flight.speed, seconds.toFixed(1), flightReadout(flight.position).lightYears.toFixed(1)); // 1000000000 6.0 25.1
console.log(flightAddress("HR-7001")?.at);                                                           // hr-7001
```

| Function | Gives |
|---|---|
| `flightStart()` | a `FlightState` at the Sun: `position`, `heading`, `speed` |
| `flyStep(state, seconds)` | the state after moving along its heading |
| `flyToward(state, target, seconds, { stopAt?, easeSeconds? })` | a `FlightLeg`: the `state` turned to the place and moved, `arrived`, `remaining` and `moved`; it never passes the stop, and with `easeSeconds` it slows to arrive |
| `FLIGHT_SPEEDS`, `stepFlightSpeed(speed, 1 or -1)`, `flightSpeedFor(parsecs, seconds)` | the dial, 1 c to 10 million million c in tens; a step of it; the slowest of it that covers a distance in a time |
| `LIGHT_SPEED`, `flightTime(parsecs, speed)` | parsecs a second at 1 c; the seconds a leg takes |
| `flightReadout(position)` | the distance from the Sun in `parsecs`, `lightYears`, `astronomicalUnits` and `kilometres`, `lightSeconds`, and the `scale` that suits it |
| `flightPoint(rightAscension, declination, lightYears)` | the place of a direction and a distance |
| `fromCamera(place, camera, unit?)` | the place relative to the camera, subtracted in 64-bit numbers first (a floating origin) |
| `flightPointText(position)`, `flightPointOf(text)` | a point as `pc_<x>_<y>_<z>` for an address, and back |
| `flightPlace(thing)`, `flightPlaceById(id)`, `flightPlaces()` (`/flight/places`) | a `FlightPlace` (`id`, `name`, `kind`, `position`, `lightYears`, `lightYearsError`, `certainty`) from a star, a nearby star or a Messier galaxy; by its id (`sun`, `hr-7001`, `gctp-3278`, `M31`); a short list, nearest first |
| `flightAddress(text)` (`/flight/places`) | where a camera is, read from an address: a place's id or a point, with `at`, the one form to write back |

The demo's [flight page](https://johnmorrisdotca.github.io/hoshi-stars/flight.html) flies from the Sun to Vega and back on these: the sky is redrawn from where the camera is, the Sun is a star from afar, and a bright star is a ball up close. Limits: a position is a 64-bit number of parsecs, which is metres near the Sun and thousands of kilometres at the Andromeda galaxy; a cluster has no distance of its own in the tables (the Pleiades carry Alcyone's).

The flying view is an element: `<hoshi-flight at="sun"></hoshi-flight>` (`/flight/element`, defined by `/flight/define`), with `goTo(id)`, `lookAt(id)`, a `status` and a `hoshi-flight` event that says `moving`, `arrived`, and `home` at the Sun's stop, whose distance `sun-stop` sets. It draws with three.js, the package's optional peer (`npm install three`), and the demo's `embed-flight.html` puts it in an iframe. The attributes, the events and the frameworks are in [A flight through the stars in your page](docs/guides/flight.md).

## A constellation in 3D

`@johnmorrisdotca/hoshi-stars/constellation-3d` places the stars of a constellation's figure in space from their positions and parallaxes, each with the range its parallax error allows and the Earth's line of sight to it. Seen from the Earth every star is where the sky chart puts it, whatever its distance; turned to the side, the distances lie side by side. The Yale catalogue's ground-based parallaxes are rough, so each star has a quality (`good` under 5% error, `fair` to 20%, `rough` above, `none`) and a star is never put at a guessed distance: with no parallax it is a line of sight, and with an error bar wider than its distance it is a range with no point in the middle. Of the 593 stars in the 88 figures 25 have a good distance, 108 a fair one, 370 a rough one and 90 none; `distanceQualityTable()` says which constellations are worth turning today.

```js
import { constellationIn3D } from "@johnmorrisdotca/hoshi-stars/constellation-3d";

const orion = constellationIn3D("Ori");
// Alnilam has no parallax, so it has no distance: it is the one with none
console.log(orion.counts); // { good: 0, fair: 1, rough: 6, none: 1 }
```

The demo has a page for it (`constellation-3d.html`, also from "See it in 3D" on each constellation's page): pick a constellation, see it as from the Earth, then drag or press **Turn 90°** to see each star at its distance in light-years with its error bar, or **View from** another star. It is drawn with kazoku-ui's shared renderer (one WebGL context, drawn only when something moves, at most 30 frames a second) and has an embed page, `embed-3d.html`, and code for every way a page is made. A page with no WebGL can draw the figure from the side as SVG from the same numbers. [A constellation in 3D](docs/guides/constellation-in-3d.md) has the details.

## Faint stars

`@johnmorrisdotca/hoshi-stars/faint` adds 2,461,864 more stars, to magnitude 12, from UCAC4 (the U.S. Naval Observatory's CCD astrograph catalogue), as sky tiles of a few thousand stars that a page loads for the part of the sky it shows: nothing is added to the main import. Only the rows UCAC4 measured itself are in it, never the ones it copied from Hipparcos or Tycho; the magnitude is APASS V where UCAC4 has one, else UCAC4's own (between V and R); the colour is APASS B-V. It is thin brighter than about magnitude 9 (3,138 stars between 6.5 and 8), and its magnitudes of stars brighter than about 9.5 run 0.4 to 1.2 too faint; fills for the gap are built and on file, not merged yet (the guide). The tiles are on the demo's Pages site (12.6 MB gzipped in all, not in the npm package) and `faintSky()` loads them:

```js
import { faintTilePath, faintTilesFor } from "@johnmorrisdotca/hoshi-stars/faint";

console.log(faintTilesFor({ rightAscension: 83.8, declination: -5.4, radius: 1 }, 9).map(faintTilePath).join(" ")); // L0/8-8.bin
```

The demo's map has a **Faint stars** layer: zoom into Orion and more stars appear, with `Stars to magnitude 9.5 here` under the map. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the counts, the tile format and what is left out (`NOTICE.md` has the licence sentences).

## Names on the stars and faint constellation lines

For a sky your page draws itself, `@johnmorrisdotca/hoshi-stars/sky-labels` chooses which of the brightest stars get a name (a count or a magnitude, in English or katakana, only those in view and not behind a body you say covers them) and lays out the 88 constellation figures as very faint lines, with the figure the pointer is on (a line or a star of it), or that is touched, at full strength and its name clear above it. The names use Microma JP for Latin letters and kana, with Latin small capitals, a thin ring and the catalogue letter underneath. Load `MicromaJP-Regular.woff2` with kazoku-ui's `loadBodyLabelFont` (1.9.0 or later). If you host the font, keep both SIL Open Font License 1.1 notices beside it. [Font credits](NOTICE.md).

Both are off until asked for (`star-names="12"`, `star-names-magnitude="1.5"`, `constellation-lines="0.16"`), the look is a setting (`LabelStyle`, or CSS custom properties `--hoshi-label-*`), nothing is redrawn at rest and nothing is allocated while it moves. The embed page reads the same attributes from its address. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has every setting.

```js
import { createFigureLines, createStarNames, discCover, labelStyleVars, lineStrengthFromAttribute, starNamesFromAttributes } from "@johnmorrisdotca/hoshi-stars/sky-labels";

// Your own sky: this one looks at Orion, 8 pixels to the degree, in a view 1280 by 720.
const project = (ra, dec, out) => {
  const across = ((ra - 84 + 540) % 360) - 180;
  out.x = 640 - across * 8;
  out.y = 360 - dec * 8;
  return Math.abs(across) < 80;
};
const view = { width: 1280, height: 720 };

// The names. The settings come from the page's attributes, star-names="5" here, and a look is a setting too.
const names = createStarNames({ ...starNamesFromAttributes("5", null), style: { case: "upper" } });
names.update(project, view);
console.log(names.labels.map((label) => label.text).join(", "));

// A body in front of the sky hides the stars behind it: here a disc over Sirius, and the next star is named instead.
const sirius = names.labels[0];
names.update(project, view, discCover(sirius.x, sirius.y, 30));
console.log(names.labels.map((label) => label.text).join(", "));

// The lines, from constellation-lines="0.3": every figure at that strength, the one under the pointer at full strength.
const lines = createFigureLines({ strength: lineStrengthFromAttribute("0.3") });
lines.update(project, view);
const orion = lines.figures.find((figure) => figure.abbreviation === "Ori");
lines.point(lines.segments[orion.start * 4], lines.segments[orion.start * 4 + 1]);
const other = lines.figures.find((figure) => figure !== lines.picked);
console.log(lines.picked.abbreviation, lines.name.text, lines.opacityOf(lines.picked), lines.opacityOf(other));

// The look as CSS custom properties, to set on the element that holds the labels.
console.log(labelStyleVars({ size: 14, case: "upper" })["--hoshi-label-size"]);

// SIRIUS, RIGEL, PROCYON, BETELGEUSE, ALDEBARAN
// RIGEL, PROCYON, BETELGEUSE, ALDEBARAN, POLLUX
// Ori Orion 1 0.3
// 14
```

`createFigureLines({ culture: japanese })` lays out a sky culture's figures instead of the 88 (the Japanese sky's 昴, named すばる in Japanese; the Chinese sky's mansions), with the same `update`, `point` and name; the [guide](docs/guides/sky-names-and-lines.md) has an example.

## The sky by distance

`@johnmorrisdotca/hoshi-stars/distance` gives the stars and galaxies out to a limit (10, 50, 100, 500 or 1,000 light-years, or all), each in the band of its distance. A star whose distance is uncertain is kept apart, with the range its error allows, and one with no distance is counted and never placed. The demo draws the layers on the sky map (a **Distance** row, a colour for each band, a legend with the counts, `dist=100` in the address) and in 3D (`layers-3d.html`, the Earth in the middle, shells round it, stepped out one at a time). Nothing here adds data. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the rules.

```js
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { galaxyDistance, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyInput, layersByDistance, nearbyInput, starInput, stepLimit } from "@johnmorrisdotca/hoshi-stars/distance";
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";

// Everything that has a place on the sky: the bright stars, the nearby stars and the Messier objects, each with the distance its table gives (or none).
const everything = [...stars().map(starInput), ...nearbyStars().map(nearbyInput), ...messier().map((object) => deepSkyInput(object, galaxyDistance(object)))];

// Step the limit out, 10 light-years at a time to start with, and see the sky fill shell by shell.
let limit = 10;
for (let step = 0; step < 6; step += 1) {
  const layers = layersByDistance(everything, { limit });
  console.log(`${limit}: ${layers.things.length} things; bands ${layers.counts.join(" ")}; ${layers.uncertain} uncertain; ${layers.unknown} with no distance`);
  limit = stepLimit(limit, 1);
}

// A star whose distance is uncertain is in no band: it is kept apart, with the range its error allows.
const rigel = layersByDistance(everything, { limit: 700 }).things.find((thing) => thing.name === "Rigel");
console.log(rigel.uncertain, Math.round(rigel.low), Math.round(rigel.high));

// 10: 9 things; bands 9 0 0 0 0 0; 0 uncertain; 3084 with no distance
// 50: 899 things; bands 9 667 0 0 0 0; 223 uncertain; 3084 with no distance
// 100: 4140 things; bands 9 667 877 0 0 0; 2587 uncertain; 3084 with no distance
// 500: 7525 things; bands 9 667 877 330 0 0; 5642 uncertain; 3084 with no distance
// 1000: 7595 things; bands 9 667 877 330 10 0; 5702 uncertain; 3084 with no distance
// Infinity: 7699 things; bands 9 667 877 330 10 37; 5769 uncertain; 3084 with no distance
// true 593 1483
```

## Filter the stars by distance and brightness

Every sky the package draws (`<hoshi-chart>`, `<hoshi-my-sky>`, `<hoshi-flight>` and `chartSvg`) can keep only the stars inside a distance range in light-years (`distance-min`, `distance-max`) and no fainter than an apparent magnitude (`magnitude-limit`); `filter-bar` shows the two bars. A star with no known distance is hidden while a distance is set; the constellation lines and names stay. The values are short numbers, so a site can keep them in its address; the element sends `hoshi-filter` as a bar moves. See the sky chart guide.

```html
<hoshi-chart constellation="Ori" distance-max="100" magnitude-limit="4.5" filter-bar></hoshi-chart>
```

## Near stars and their planets

`@johnmorrisdotca/hoshi-stars/near-stars` is the 73 star systems within 20 light-years (Alpha Centauri with Proxima, Barnard's Star, Wolf 359, Sirius and the rest), each with its name in English and Japanese where known, its place (J2000), its distance with the error, its companions and the source of every value. `@johnmorrisdotca/hoshi-stars/exoplanet-hosts` is 80 host stars of confirmed planets (the ones within 50 light-years, the IAU-named ones beyond and TRAPPIST-1) with each planet's name and orbital period. The planets are the NASA Exoplanet Archive's; the stars' places and distances are the Yale tables' and 2MASS's, never the Archive's Gaia and Hipparcos values. A page that shows the planets shows `EXOPLANET_ARCHIVE_ACKNOWLEDGEMENT`. The limits are `NEAR_STAR_LIMIT_LY` (20) and `EXOPLANET_HOST_LIMIT_LY` (50). [The guide](docs/guides/near-stars.md) has the fields and the rules.

```ts
import { exoplanetHostByName } from "@johnmorrisdotca/hoshi-stars/exoplanet-hosts";
import { nearStarByName } from "@johnmorrisdotca/hoshi-stars/near-stars";

const sirius = nearStarByName("Sirius")!;
console.log(sirius.nameJa, sirius.lightYears.toFixed(1), sirius.members.map((m) => m.name));  // シリウス 8.5 [ 'Sirius', 'Sirius B' ]
console.log(exoplanetHostByName("Proxima Cen")!.planets.map((p) => p.name));                  // [ 'Proxima Cen b', 'Proxima Cen d' ]
```

## How well a star is known

`@johnmorrisdotca/hoshi-stars/accuracy` says, for every bright star and every nearby star, which catalogue each of its position, magnitude, colour, parallax and proper motion is from, the error that catalogue states (or the size of its last printed digit where it states none, never a guessed error) and a grade: **A** a distance known to under 5% with a modern position, **B** a distance known to 20% or better, **C** anything else. It loads no data. `stars`, `nearbyStars` and `nearest` take `minGrade`, and a query by space gives each answer its `range` and says where two answers are `tied`. The [guide](docs/guides/accuracy.md) has the rules and the counts by grade.

```ts
import { starByName, stars } from "@johnmorrisdotca/hoshi-stars";
import { starAccuracy } from "@johnmorrisdotca/hoshi-stars/accuracy";

const sirius = starAccuracy(starByName("Sirius")!);
console.log(sirius.grade, sirius.parallax.source, sirius.distance.quality);  // A GCTP good
console.log(starAccuracy(starByName("Rigel")!).grade);                       // C
console.log(stars({ minGrade: "A" }).length, stars().length);                 // 68 5080
```

`@johnmorrisdotca/hoshi-stars/catalogue` joins the tiers into one list, each star once, under an id that stays the same (`hr-2491` for Sirius, `gctp-3278` for Proxima Centauri), with its grade and its distance's range. It loads only the bright stars (147 kB gzipped); the nearby stars (`nearbyLayer` from `/catalogue/nearby`, 246 kB more) and the faint stars a page loaded (`faintLayer(stars)` from `/catalogue/faint`, 35 kB more) are layers handed in through `layers`. The headline counts, by tier and grade:

| Tier | Stars | Grade A | Grade B | Grade C | Source | Licence |
| --- | --- | --- | --- | --- | --- | --- |
| Bright (the main import) | 5,080 | 68 | 452 | 4,560 | Yale Bright Star Catalogue, Yale parallaxes | public domain, informally, with credit; Yale parallaxes credited |
| Nearby (`/nearby`) | 5,593 | 239 | 1,288 | 4,066 | Yale parallaxes, 2MASS and UCAC4 positions | credited (`NOTICE.md`) |
| Faint (`/faint`) | 2,461,864 | 0 | 0 | 2,461,864 | UCAC4, APASS magnitudes | free of charge, cited (`NOTICE.md`) |
| **All three, each star once** | **2,470,355** | **307** | **1,740** | **2,468,308** | | |

A faint star has no parallax, so it is grade C; the 2,182 faint stars that are also nearby stars are counted once. The [guide](docs/guides/accuracy.md) has the typical errors, what each layer costs and how a star is counted once.

```js
import { catalogueCounts, catalogueStar, catalogueStars } from "@johnmorrisdotca/hoshi-stars/catalogue";

console.log(`${catalogueStars().length} bright stars load with /catalogue`);

const { nearbyLayer } = await import("@johnmorrisdotca/hoshi-stars/catalogue/nearby");
const layers = ["bright", nearbyLayer];
for (const count of catalogueCounts({ layers })) console.log(`${count.layer}: ${count.stars} stars, A ${count.grades.A}, B ${count.grades.B}, C ${count.grades.C}`);

const proxima = catalogueStar("gctp-3278", { layers });
const [near, far] = proxima.distance.lightYearsRange;
console.log(`${proxima.id} ${proxima.name}: ${proxima.layer} tier, grade ${proxima.grade}, ${near.toFixed(2)} to ${far.toFixed(2)} light-years`);

const sure = catalogueStars({ layers, minGrade: "A", magnitude: 9 });
console.log(`${sure.length} grade A stars to magnitude 9, the faintest ${sure.at(-1).name ?? sure.at(-1).id}`);
```

## Outside data

The package draws; you bring the data. `@johnmorrisdotca/hoshi-stars/door` takes outside stars (and deep-sky objects) as a **source**: a small object that carries its own licence and credit, so the page can always say whose data is on the screen. Without a source the package draws exactly what it did before, from its own Yale and UCAC4 data. A source of yours may be non-commercial or share-alike; the credit line says so beside the licence, and the package never bundles one.

```js
import { creditLine, starSky } from "@johnmorrisdotca/hoshi-stars/door";

// A source of your own: here two stars in one tile, held in memory. A real one would fetch its tiles from a server, and says whose they are and under what licence.
const mine = {
  kind: "tiles",
  info: {
    id: "my-stars",
    name: { en: "My stars", ja: "私の星" },
    credit: { en: "My stars, A. Person (2026)", ja: "私の星（A. Person、2026年）" },
    licence: { name: "CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", nonCommercial: true },
    url: "https://example.org/my-stars",
    retrieved: "2026-11-10",
  },
  need: () => ["tile-0"],
  load: async () => {
    const column = (values) => Float64Array.from(values);
    return { id: { level: 0, band: 0, column: 0 }, count: 2, rightAscension: column([83.8, 83.9]), declination: column([-5.4, -5.3]), magnitude: column([9.1, 10.4]), colourIndex: column([0.6, NaN]) };
  },
  bytes: (tile) => tile.count * 32,
};

const sky = starSky({ sources: [mine] });
const orion = { rightAscension: 83.8, declination: -5.4, radius: 1 };
await sky.load(orion, 12);
const { stars } = sky.stars(orion, 12);
console.log(`${stars.length} stars, the brightest of magnitude ${stars[0].magnitude}`);
console.log(creditLine(sky.credits(), "en"));
console.log(creditLine(sky.credits(), "ja"));

sky.enable("my-stars", false);
console.log(`${sky.stars(orion, 12).stars.length} stars with the source off`);
```

`starSky` loads the tiles of a patch of sky from every source, under one 48 MB budget, six loads at a time per source, and sends nothing at rest. `remove()`, `enable(id, false)` and `ownOnly(true)` switch outside sources off, abort their loads and free their tiles. `ucac4Source` is the package's own faint stars as a source, `faintSky` is `starSky` with that one source, `withObjects` adds deep-sky objects from your records, `ownCredit` and `OWN_SOURCES` give the package's own credits, and `SkyPictureSource` is the shape of a sky picture in tiles. The [guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/) has the shapes and the rules.

## The data in other languages

Every release attaches the data as CSV and Parquet files with a schema, checksums and a note on which credit each table needs, so Python, R or Rust can load it without this package: [data files](docs/guides/data-files.md). To answer queries from your own server, see [serve it yourself](docs/guides/serve-it-yourself.md); we host nothing.

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | What changes in it |
| --- | --- |
| Patch (1.0.**1**) | Fixes that do not change any drawing. |
| Minor (1.**1**.0) | New stars, constellations and objects, pictures redrawn, and new options. A redrawn constellation is always named in the [changelog](./CHANGELOG.md), and its `revision` goes up in `revisions.json`. |
| Major (**2**.0.0) | Removing an id or an export, or a breaking change to the API. |

An id is a promise: a constellation's IAU abbreviation, a star's catalogue number and a deep-sky object's name are never removed, and never renamed so that they stop working. If a constellation is renamed, the old abbreviation still finds the same constellation, and `RENAMED_IDS` (in `/constellations`) lists it.

Each constellation has a `revision` (1, 2, 3 and on) and `revisedIn`, the version where its current pictures first shipped. Both are on the constellation's record, and `@johnmorrisdotca/hoshi-stars/revisions.json` holds the whole history. A revision follows the constellation's two pictures, the light and the dark one, as `thumbnails/svg/<look>/<abbreviation>.svg` has them. The star portraits and the sky culture pictures are not counted.

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn); // 1 0.10.0
```

If your pages need a picture to look exactly as it does today, pin an exact version (`"@johnmorrisdotca/hoshi-stars": "1.0.0"`, or `hoshi-stars@1.0.0` in a CDN address) rather than a range or `@1`. Old versions stay on npm and on the CDN. The package does not keep old drawings inside itself.

## Limits

Hoshi Stars is made for learning, teaching, comparing and drawing charts. It is not made for pointing a telescope, for navigation or for any work that needs positions better than an arc-minute, and it says where each number stops:

- **Bright stars only, by default.** The main import holds the 5,080 stars of the Yale Bright Star Catalogue to visual magnitude 6.0. Fainter stars, to magnitude 12 from UCAC4, are a separate tiled import.
- **Positions.** `/sky` gives a star's altitude and azimuth to about an arc-minute; nutation, aberration and parallax are left out, and a star's own proper motion is added only if you ask (`starPosition(star, when)`).
- **Distances and sizes.** A distance is worked out from the parallax and comes with its error; for many far stars the error is as large as the parallax. A star's size, temperature and luminosity are estimates with their uncertainty, and the one-standard-error range holds the measured disc for 33 of 43 stars the CHARA Array resolved, so about one in four is off (the [star profile guide](docs/guides/star-profile.md) says which).
- **Sky cultures.** The lines of the Chinese figures are our own joins, not the traditional drawings; a figure with stars not in our data (fainter than magnitude 6.0, or given no catalogue number in Wikidata) is drawn short, and `missing` says how many are lacking; the Chinese asterisms are read from Wikidata. They are for learning and comparing, not an authority on any tradition.
- **Data terms.** [NOTICE.md](NOTICE.md) gives the terms of every source. A few state no licence; NOTICE.md says which, that the owner wrote to their owners on 2026-11-10 to confirm the terms, and what is used until they answer.

## Development checks / 開発時の検査

Run `pnpm check` to lint with Biome, check types with strict TypeScript, build the package, enforce the Vitest coverage floor, and verify the packed package. Run `pnpm lint` or `pnpm typecheck` to run those checks individually. Use `pnpm test` for unit tests or `pnpm test:coverage` for the coverage report in `coverage/`.

`pnpm check` は Biome のリント、TypeScript の厳密な型検査、ビルド、Vitest のカバレッジ下限、配布パッケージを検査します。リントや型検査を個別に実行するには `pnpm lint` または `pnpm typecheck` を使います。単体テストは `pnpm test`、`coverage/` のカバレッジレポートは `pnpm test:coverage` で実行できます。

Run `pnpm test:demo` for Playwright in Chromium and WebKit. Chromium checks accessibility with axe at desktop and phone widths. The Linux x64 Chromium job also compares screenshots of the Orion chart and the whole-sky map. The [contributor guide](CONTRIBUTING.md) lists the rest of the checks and how to refresh baselines.

`pnpm test:demo` は Chromium と WebKit で Playwright を実行します。Chromium ではデスクトップとスマートフォンの幅で axe によるアクセシビリティ検査を行います。Linux x64 の Chromium では、オリオン座の星図と全天図の画像も比較します。その他の検査と基準画像の更新方法は [コントリビューターガイド](CONTRIBUTING.md) を参照してください。

## How to cite

> Morris, J. (2026). *Hoshi Stars* (version 1.3.0) [Computer software]. https://github.com/johnmorrisdotca/hoshi-stars

GitHub's "Cite this repository" button reads [CITATION.cff](CITATION.cff) and gives BibTeX and APA. Cite the version you used (`npm ls @johnmorrisdotca/hoshi-stars`), and credit the catalogues behind the numbers: [NOTICE.md](NOTICE.md) says who made each one and under what terms.

## Where the data comes from

The Yale Bright Star Catalogue (Hoffleit and Warren 1991), credited in [NOTICE.md](NOTICE.md). The nearby stars are the Yale General Catalogue of Trigonometric Stellar Parallaxes (van Altena, Lee and Hoffleit 1995; no licence stated, used with credit and removed on request) with 2MASS positions (IPAC acknowledgement in NOTICE.md). The larger catalogues (Hipparcos, Tycho, Gaia) are ESA's, licensed for non-commercial use only, so an MIT package cannot pass them on. The faint stars, 2,461,864 of them to magnitude 12 in the `/faint` tiles, are the US Naval Observatory's UCAC4 with APASS magnitudes (free of charge, cited; NOTICE.md has the sentences), read through NASA/IPAC's IRSA. The deep-sky objects are Wikidata's (CC0), with NASA HEASARC's Messier table and NED as checks. The Yale parallaxes (CDS I/238A), the constellation boundaries (Roman 1987, VI/42) and the galaxy shapes from RC3 (de Vaucouleurs et al. 1991, VII/155) were read through the CDS VizieR service, as the CDS asks credited with the original authors: this package makes use of data from the VizieR catalogue access tool, CDS, Strasbourg, France (https://doi.org/10.26093/cds/vizier); the original description of the VizieR service was published in F. Ochsenbein, P. Bauer and J. Marcout (2000), "The VizieR database of astronomical catalogues", Astronomy and Astrophysics Supplement Series 143, 23. The Milky Way's brightness comes from SAO star counts (NASA HEASARC; no licence stated, used with credit and removed on request) and NASA's IRAS and COBE dust maps.

## The family

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Hoshi Stars is one of forty-four packages, each made for the same site, each at
[github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). The code of every one is MIT.

**Games — board**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games, one engine.
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): world conquest on a real map.

**Games — cards & tiles**

- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): collectible card frames.
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a colour-card shedding game.
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a crossword tile race.
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaires.

**Games — puzzles**

- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a turning cube, 2×2 to 7×7.
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on many grids.
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a line-joining logic puzzle.

**Games — dice & random**

- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.

**Language**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): small Japanese text tools.
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rockets as drawings and 3D.
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.

**Geography & data**

- [address-plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): addresses in seven countries.
- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computers, phones and consoles, drawn.
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and months as SVG.
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.

**Sports**

- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.

**Emblems & heraldry**

- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.

**Developer tools**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.


**This package is Hoshi Stars.** The demos of all forty-four share one header and footer, so each links the rest.
<!-- family:end -->

## Licence

MIT: see [LICENSE](LICENSE). Data credits are in [NOTICE.md](NOTICE.md).
