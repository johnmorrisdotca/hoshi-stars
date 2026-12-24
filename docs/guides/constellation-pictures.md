---
title: Constellation pictures and facts
section: how-to
order: 5
description: A picture of each of the 88 constellations, in light and dark, as SVG and PNG files or drawn by a function, and a table of facts for a gallery or list.
---

[日本語](ja/constellation-pictures.md)

The package draws a picture of every IAU constellation from its own stars, lines and boundaries: the constellation framed in a square, with its boundary dashed, its stick figure and bright stars at full strength, and its neighbours' boundaries and stars drawn faintly around it. North is up and east is to the left, as in the sky. There are two styles, `dark` (a night sky) and `light` (ink on paper). The picture has no text, so it needs no font and works in any language.

## The files

The npm package includes the pictures as files, so a page can use them without running any code. They do not make the main entry larger.

| Path in the package | Contents |
|---|---|
| `thumbnails/svg/<look>/<abbreviation>.svg` | the picture, which scales to any size (480 pixels by default) |
| `thumbnails/png/160/<look>/<abbreviation>.png` | a small tile for a picker |

`<look>` is `light` or `dark`, and `<abbreviation>` is the IAU abbreviation with its capitals (`Ori`, `CMa`, `PsA`). From a CDN: `https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/thumbnails/svg/dark/Ori.svg`. A bundler can import the same path: `@johnmorrisdotca/hoshi-stars/thumbnails/svg/dark/Ori.svg`.

The demo site also has PNGs at 480 pixels (for a card) and 1200 pixels (for printing or sharing), such as `https://johnmorrisdotca.github.io/hoshi-stars/thumbnails/png/1200/light/Ori.png`. To generate your own files at any sizes, run `pnpm thumbnails <folder> 160,480,1200` in a checkout of the repository. resvg renders the PNGs from the SVGs, without a browser.

## Drawing pictures

`/thumbnails` is a separate import, so a page that only shows the files does not load it:

```js
import { constellationThumbnail, THUMBNAIL_UNITS } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const svg = constellationThumbnail("Orion", { theme: "light", size: 160 });
console.log(svg.startsWith("<svg"), svg.includes('width="160"'), THUMBNAIL_UNITS);
// true true 400
```

`constellationThumbnail(text, options)` accepts any name that `constellation` does and returns an SVG string. The options are:

| Option | Meaning |
|---|---|
| `theme` | `dark` (the default) or `light` |
| `size` | size in pixels; if omitted, the picture fills its container |
| `neighbours` | `false` omits the faint neighbouring boundaries and stars |

Every star in the constellation is a `<circle>` with a `data-hr` attribute holding its Bright Star Catalogue number, so a page can find and mark it.

## Drawing other figures

`thumbnailSvg(input, options)` draws any figure from outlines to frame it, line segments between sky positions and a function that says which stars belong to it. Other sets of figures (such as the traditional Japanese or Chinese ones) are drawn the same way and match the rest:

```js
import { boundaryOf } from "@johnmorrisdotca/hoshi-stars/boundaries";
import { thumbnailSvg } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const belt = thumbnailSvg({ title: "The belt", outlines: boundaryOf("Ori").outlines, segments: [], owns: (star) => star.name === "Alnilam" });
console.log(belt.includes('data-hr="1903"'));
// true
```

## Facts for galleries and lists

`/constellation-facts` has information that the star tables do not: the meaning of the name (English and Japanese), hemisphere, best month, who created the constellation and when, how easy it is to find, its asterisms (named star patterns) and the meteor showers whose radiant (apparent point of origin) is inside it.

```js
import { allConstellationFacts, constellationFacts } from "@johnmorrisdotca/hoshi-stars/constellation-facts";

const orion = constellationFacts("Orion");
console.log(orion.meaning.en, orion.hemisphere, orion.bestMonth, orion.origin, orion.designer.en, orion.difficulty);
console.log(orion.asterisms.map((a) => a.en), orion.meteorShowers.map((s) => `${s.name.en} ${s.peak}`));
console.log(allConstellationFacts().filter((f) => f.difficulty === "easy" && f.hemisphere === "north").map((f) => f.constellation.abbreviation).join(" "));
// Hunter both 1 ancient Ptolemy easy
// [ "Orion's Belt", 'Winter Triangle', 'Winter Hexagon' ] [ 'Orionids 10-21' ]
// And Aur Boo Cas Cyg Dra Gem Peg Per UMa
```

- **Hemisphere** is `north`, `south` or `both` (it crosses the celestial equator by more than a degree), calculated from the boundary.
- **Best month** (1 to 12) is when the constellation is highest in the evening sky (about 21:00 solar time on the 15th), calculated from the position of its figure.
- **Origin** is one of these, and `designer` and `year` say who and when:
  - `ancient`: Ptolemy's 48, which are 47 constellations and Argo Navis, later split by Lacaille into Carina, Puppis and Vela, making 50 of today's 88;
  - `voyages`: 12 southern constellations from the Dutch voyages of the 1590s;
  - `early`: 12 added in the 1500s and 1600s;
  - `modern`: 14 by Lacaille, in 1756.
- **Difficulty** is `easy`, `medium` or `hard`, based only on the brightness of the constellation's stars: the third-brightest decides, and a very bright star helps. It describes how easy the stars are to see, not how easy the shape is to learn.
- **Asterisms** and **meteor showers** are small hand-typed tables of well-known facts, written for this package. The showers use the IAU names and the usual peak night, which varies by about a day from year to year. `NOTICE.md` lists the sources.

The types are `ConstellationFacts`, `Words` (a text in `en` and `ja`), `Hemisphere`, `Origin`, `Difficulty`, `MeteorShower`, `ThumbnailInput`, `ThumbnailOptions` and `ThumbnailTheme`.

## In the demo

The demo's pages show what the pictures and facts are for:

- **Picker** (above the sky map on the home page): a strip of all 88 pictures with a search box (English, Latin or Japanese name, or abbreviation). Tap one and the map flies there and selects the constellation. Pressing Enter in the search picks the first match. A link with `?go=Ori` does the same.
- **Neighbouring constellations**: shown everywhere as picker cards, a picture with the name below. This covers Neighbours on a constellation's page and the neighbouring constellations in the Nearby panel beside the sky map. The grid puts as many on a row as will fit: three in the side panel on a desktop, two or three on a phone. Tapping a card opens that constellation. The cards are keyboard-accessible links or buttons, each named for screen readers.
- **Gallery** (`constellations.html`): all 88 pictures, 24 per page, with search. A tile opens the constellation's own page.
- **Figure page** (`constellation.html?c=Ori`, `?c=hokuto-shichisei&culture=japanese` or `?c=bei3-dou3&culture=chinese`): a page for one figure in any of the three skies. It has a large picture with its files, then facts in that sky's terms:
  - Western: the name spoken by your browser, its bright stars and Messier objects.
  - Japanese: the name in kanji and kana, romaji, other names, what it is and its story where the package has one.
  - Chinese mansion or asterism: Traditional and Simplified characters with pinyin, the English name where there is one, its quarter of the sky and, for a mansion, its number.

  Below the facts are the Western stars the figure uses, each linking to the sky map, and **the same stars in the other two skies, side by side** (stacked on a phone): the figures in each sky that share most of the stars, as picture cards linking to their pages. Three links at the top switch sky, each going to the matching figure. The sky is kept in the address (`culture=`, omitted for the Western sky), so reloading or sharing the link keeps it. An address naming a figure that the sky lacks (`?c=Ori&culture=chinese`) is corrected. The neighbours are that sky's picture cards, and a short list of caveats appears where they apply: that the lines are the package's own, how many fainter stars the catalogue lacks and that the Chinese names and stars come from Wikidata. The page has no live view or clock, so nothing on it moves.
- **List** (`constellation-list.html`): a table of the IAU's 88 constellations (the Japanese and Chinese skies are on the sky map), with six filters: hemisphere, best month, origin, ease of finding, asterisms and meteor showers. On a desktop each filter is a small chip showing its choice (`Hemisphere: any`) that opens a menu. On a phone, a Filters button opens a sheet. Choices within one filter combine, different filters narrow each other, a count shows how many remain and Clear all resets them. The choices are kept in the address.

The demo is at https://johnmorrisdotca.github.io/hoshi-stars/ . Every page is in English and Japanese, in light and dark, and the pictures follow the theme.
