---
title: Sky cultures
section: how-to
order: 9
description: "The same stars with Western, traditional Japanese and traditional Chinese figures and names: the 88 constellations and their asterisms, 昴 and 北斗七星, and the Twenty-Eight Mansions, in English, Japanese, Simplified Chinese and Traditional Chinese."
---

[日本語](ja/sky-cultures.md)

Different cultures have joined the stars into different figures. In this package, a sky culture is a named set of figures drawn from the same Bright Star Catalogue stars, each with its names and readings (pronunciations). The default is the 88 constellations of the IAU (International Astronomical Union). The three cultures are separate imports, so a page only downloads the one it uses. An asterism is a named group of stars that is not one of the 88 constellations.

| Import | Contents |
|---|---|
| `@johnmorrisdotca/hoshi-stars/cultures/western` | The 88 constellations with their names in Latin, English, Japanese and Chinese (Simplified and Traditional, with pinyin), and 17 asterisms, including the Big Dipper, the Summer Triangle and the Great Square of Pegasus. |
| `@johnmorrisdotca/hoshi-stars/cultures/japanese` | The 88 constellations with their Japanese names, and 18 traditional Japanese figures with their readings, including 昴 (Subaru), 北斗七星 (Hokuto Shichisei), 鼓星 (Tsuzumi-boshi), 織姫 (Orihime) and 彦星 (Hikoboshi). |
| `@johnmorrisdotca/hoshi-stars/cultures/chinese` | The traditional Chinese sky, 三垣二十八宿 (the Three Enclosures and the Twenty-Eight Mansions): 246 asterisms, with names in Traditional and Simplified characters and in pinyin. |
| `@johnmorrisdotca/hoshi-stars/culture` | The types, and `defineCulture` for making your own culture. |

Pass a culture as an extra argument to the usual functions: `constellations(culture)`, `constellation(text, culture)`, `starsIn(text, culture)`, `figures(culture)` and `figureOf(text, culture)`. Without it, you get the 88 IAU constellations.

## The traditional Chinese sky

```js
import { constellation, constellations, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";

const dipper = constellation("北斗", chinese);
console.log(dipper.name, dipper.readings.zh, dipper.kind);
console.log(starsIn("beidou", chinese).map((star) => star.name).join(", "));
console.log(constellations(chinese).length, constellations(chinese).filter((a) => a.kind === "mansion").length);
// 北斗 běi dǒu asterism
// Alioth, Dubhe, Alkaid, Mizar, Merak, Phecda, Megrez
// 246 28
```

`constellation` and `figureOf` find a figure by any of its names (Traditional or Simplified characters, pinyin with or without tone marks, or the id), ignoring case. The 28 mansions come first. Each has an English name and belongs to one of four quarters of the sky: the Azure Dragon (`azure-dragon`), the Black Tortoise, the White Tiger or the Vermilion Bird.

```js
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";

const horn = figureOf("角宿", chinese);
console.log(horn.asterism.names.en, horn.asterism.group, horn.asterism.readings.zh, horn.stars.map((star) => star.name).join(", "));
// Horn azure-dragon jiǎo xiù Spica, Heze
```

Spica is 角宿一, the first star of 角宿. A Chinese star name is the name of its asterism followed by its number in it.

50 of the other asterisms also have an English name, and 49 have `partOf`, the group they belong to: an enclosure (`purple-forbidden`, `supreme-palace` or `heavenly-market`) or a mansion's id. Both come from Wikidata, only where it states them. The others have neither, and nothing is invented.

```js
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";

const canopy = chinese.find("華蓋");
console.log(canopy.names.en, canopy.partOf);
console.log(chinese.asterisms().filter((a) => a.partOf === "heavenly-market").map((a) => a.name).slice(0, 4).join(" "));
// Canopy of the Emperor purple-forbidden
// 七公 列肆 天市左垣 天紀
```

### Missing stars

Most Chinese asterisms include stars fainter than magnitude 6.0, which the Bright Star Catalogue does not contain, and some include stars for which the source gives no catalogue number. A figure draws only the stars the package has. `missing` is a minimum count of the absent stars: the highest star number in the asterism minus the number of stars held. It is not always possible to tell which of the two reasons applies, so the demo says "not in our data".

Each star of a Chinese asterism also has its number, as in its name: `numbers` maps a star's HR (Bright Star Catalogue) number to it (`{ 5056: 1, 5107: 2 }` for 角宿, with Spica as 角宿一). Wikidata gives at least one star numbered 1 for 24 of the 28 mansions. The numbers are those in the source, including repeats: 斗宿 has two stars numbered 1 and 天園 has two numbered 4, and the pairs in 三台 share numbers by design. Stars known by a proper name (those of the Northern Dipper, and 天狼) are numbered by their position in the package's list. The Western and Japanese skies have no `numbers`.

The demo's **Mansions** switch (`layers=mansions`) draws 28 dashed hour circles (lines of constant right ascension) through the determinative stars (距星), at their J2000 right ascensions. For 23 mansions, the chart uses the only star numbered 1. For 氐宿, 斗宿, 牛宿, 觜宿 and 參宿 it uses `determinativeHr`, the Bright Star Catalogue number matched to [Chiu's published list](https://photino.cwa.gov.tw/rdcweb/lib/cd/cd07mb/MB/PDF/37/No.3/04.pdf#page=10). Some identifications differ between historical periods. The switch draws the mansion meridians. The two walls of the Purple Forbidden Enclosure are figures on the Lines layer.

```js
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";

const guard = figureOf("羽林軍", chinese);
console.log(guard.stars.length, guard.asterism.missing);
// 7 32
```

The Palace Guard has about 45 stars in the traditional lists, and the catalogue has 7 of them. The lines are the package's own, not the traditional drawings: the stars of each asterism are joined by the shortest set of lines that connects them all. 198 of the 246 asterisms have at least two stars to join, and the rest are single stars.

Four names are used by more than one asterism in the old lists (柱, 天田, 杵 and 五諸侯). Each is split into groups of neighbouring stars, with ids such as `tian1-tian2` and `tian1-tian2-2`. Looking up the name alone finds neither group, so use the id.

## The traditional Japanese sky

```js
import { constellation, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const subaru = figureOf("すばる", japanese);
console.log(subaru.asterism.name, subaru.asterism.readings.ja, subaru.asterism.names.en, subaru.stars.map((star) => star.name).join(", "));
console.log(constellation("六連星", japanese).id, constellation("Hokuto Shichisei", japanese).aka.join(" "));
console.log(starsIn("鼓星", japanese).length);
// 昴 すばる Subaru Taygeta, Maia, Electra, Merope, Alcyone, Atlas
// subaru 七つ星 ななつぼし 四三の星 しそうのほし
// 7
```

Each figure has these fields:

- `name`, in Japanese script;
- `readings.ja`, in hiragana;
- `names.en`, in romaji;
- `aka`, its other names (六連星 for 昴, 七つ星 for 北斗七星);
- `about`, a few words of English (`the Pleiades`).

The names, readings and stars come from the pages credited in `NOTICE.md`. The Japanese has not yet been checked by a native reader. The lines are the package's own.

## The Western sky and names in each language

```js
import { constellation, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { western } from "@johnmorrisdotca/hoshi-stars/cultures/western";

for (const text of ["天龍座", "天龙座", "tiān lóng zuò", "りゅう座", "Draco", "Dragon"]) console.log(text, constellation(text, western).id);
const dra = constellation("Dra", western);
console.log(dra.names["zh-Hans"], dra.names["zh-Hant"], dra.readings.zh, dra.names.ja);
const triangle = figureOf("Summer Triangle", western);
console.log(triangle.stars.map((star) => star.name).join(", "), triangle.segments.length);
console.log(starsIn("夏の大三角", western).length);
// 天龍座 Dra
// 天龙座 Dra
// tiān lóng zuò Dra
// りゅう座 Dra
// Draco Dra
// Dragon Dra
// 天龙座 天龍座 tiān lóng zuò りゅう座
// Vega, Altair, Deneb 3
// 3
```

The Western culture includes the Chinese names of the 88 constellations. The Traditional Chinese names are the astronomy terms of Taiwan's National Academy for Educational Research, and the Simplified names are the same names in mainland characters. Neither has yet been checked by a native reader.

## Making your own culture

`defineCulture` makes a culture from a function that lists its figures. A figure's stars are given as chains of Bright Star Catalogue (HR) numbers.

```js
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { defineCulture } from "@johnmorrisdotca/hoshi-stars/culture";

const mine = defineCulture("mine", { en: "Mine", ja: "私の" }, () => [
  { id: "w", name: "W", names: { en: "The W" }, readings: {}, aka: [], about: "", kind: "asterism", group: undefined, missing: 0, chains: [[21, 168, 264, 403, 542]] },
]);
console.log(figureOf("the w", mine).stars.map((star) => star.name).join(", "));
// Caph, Schedar, Navi, Ruchbah, Segin
```

## Pictures of the figures

In the demo, each culture is also a set of picture cards, and all three use the same card design and height: a picture, the name in the culture's own script and one small line below it. The small line is the reading (pinyin for a Chinese figure, hiragana for a Japanese one) and the English name, where there is one. On a Western card it is the abbreviation and the name in the other language (`Ori · オリオン座`).

If some of a figure's stars are not in the data, the number missing (`3+ stars not in our data`) appears in the card's title (the tooltip, also read by screen readers) rather than on a third line. A figure with only one of its several stars in the data has no lines: the picture shows that star, circled, and the small line says `1 star in our data, no lines`.

The strip above the sky map, the gallery (`constellations.html?culture=chinese`) and the list (`constellation-list.html?culture=chinese`) all follow the Sky culture setting and keep it in the address:

| Sky | Cards |
|---|---|
| Western | The 88 constellations. |
| Japanese | 106: the 18 traditional figures first (昴, 北斗七星, 鼓星, 織姫, 彦星 and the others), then the 88 with their Japanese names. |
| Chinese | 246: the 28 mansions first, then the other 218 asterisms of the Three Enclosures and the Mansions. |

Tapping a card opens that figure on the map in its culture (`?culture=chinese&pick=C:bei3-dou3`). Search finds a figure by its Chinese name in either script, by pinyin with or without tone marks and spaces, by Japanese, kana (katakana matches hiragana) or romaji, and by English. The gallery's title and count say which sky it shows (`The Chinese sky: 246 figures`, `28 mansions and 218 asterisms`).

The pictures are drawn by the same renderer as the 88 constellations, from the package's stars and its own lines, so a Chinese or Japanese figure looks like a Western card: a square with the same margin around the figure, the boundaries of neighbouring constellations and faint stars behind it, and the same line weight and star sizes. A figure of two or more stars has a soft dashed outline with a faint fill, in the style of the Western card's boundary. Only the 88 constellations have official boundaries. This outline is the hull of the figure's stars with a margin, a drawing aid and not a border.

A picture is at least 5 degrees wide, and is widened (to at most 24 degrees) until a neighbouring boundary crosses it, so that every picture has some faint lines. A figure of one star (源氏星 is Rigel, 天狼 is Sirius) is drawn inside its constellation's picture with the star circled in the accent colour, never as a lone dot. `figureThumbnail` draws a picture, and `paddedOutline` returns the soft outline:

```js
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { figureThumbnail, paddedOutline } from "@johnmorrisdotca/hoshi-stars/thumbnails";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";

const dipper = figureOf("北斗", chinese);
const svg = figureThumbnail({ title: "北斗", stars: dipper.stars, segments: dipper.segments }, { theme: "dark" });
const sirius = figureOf("天狼", chinese);
const ringed = figureThumbnail({ title: "天狼", stars: sirius.stars, segments: sirius.segments }, { theme: "dark" });
console.log(svg.includes("stroke-dasharray"), svg.includes("data-hr"), ringed.includes("data-ring"), paddedOutline(dipper.stars).length > 8);
// true true true true
```

The pictures of the Chinese and Japanese figures exist only as files on the Pages site (`thumbnails/chinese/png/<size>/<look>/<id>.png`, and likewise under `japanese`; 160 and 480 pixels, light and dark: 264 figures, 1,056 PNGs, about 12 MB in all), made by `pnpm site`. The npm package does not include them, although it does include those of the 88. A card's picture is loaded only when the card scrolls into view.

## In the demo

The demo's Sky culture setting (Western, Japanese, Chinese) is kept in the address as `culture=` (omitted for the Western sky), for example `?culture=chinese`. Changing it redraws the figures and names over the same stars. Tap a figure, or search for it by any of its names, to open its card. The card shows its names and readings, what it is, its quarter of the sky, its enclosure or mansion where Wikidata states one, the constellations it lies in and its bright stars. If some stars are not in the data, it notes that only the available stars are drawn. The embed page accepts the same `culture=`.

For children and others still learning kanji, the Japanese version of the Chinese sky can show small kana readings (furigana) above 三垣 (the Three Enclosures), 二十八宿 (the Twenty-Eight Mansions), 星官 (asterisms) and the names of the 28 mansions, in the strip above the map, the gallery and the list. They are off by default. Turn them on with the Readings switch (ふりがな), next to the page's other options. The setting is saved on the device and written to the address. `readings=on` in the address turns them on for that visit only, without changing the saved setting: `constellations.html?culture=chinese&lang=ja&readings=on`. The sheets page links to the gallery this way. The English page has no switch, because each card already shows the pinyin and English.

## Data sources

The Chinese asterisms, meaning which star has which traditional name, are read from Wikidata (CC0). The lines, the Western asterisms and the Japanese figures are the package's own. Stellarium's sky-culture files (GPL and CC BY-SA) are not used, and neither is any source with non-commercial or share-alike terms. [Data and licences](data-and-licences.md) has a table, and `NOTICE.md` lists each source with its address and the date it was read.
