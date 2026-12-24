---
title: Names on the stars and faint constellation lines
section: how-to
order: 12
description: How to add the names of the brightest stars, and constellation lines drawn very faintly, to a sky that you draw yourself, with the pointed-at figure at full strength, an area hidden by a planet or panel, and a label style set entirely by settings.
---

[日本語](ja/sky-names-and-lines.md)

`@johnmorrisdotca/hoshi-stars/sky-labels` is for a sky that your page draws itself (a 3D scene, a canvas or an SVG). Your page keeps the camera and does the drawing. It tells this module where each star is on screen, and the module decides what to show: which stars get a name and where it goes, and the 88 constellation figures as lines with a strength for each. Both are **off until you turn them on**, so by default the sky has no lines or names.

## Attributes and properties

If your page offers these settings as attributes on its element (so a settings panel can set them), parse them with the package's functions, so that every page interprets them the same way.

| Attribute | Effect | Off when |
|---|---|---|
| `star-names="12"` | Names the 12 brightest stars that are in view and not covered. `star-names` with no value means 10. The maximum is 335, the number of stars with names. | missing, `0`, or not a number |
| `star-names-magnitude="1.5"` | Names only stars at least this bright (Sirius is -1.46, and 1.5 names the 22 brightest). With `star-names` as well, both limits apply. | missing or not a number |
| `constellation-lines="0.16"` | Draws the 88 figures at this strength, from 0 to 1. `constellation-lines` with no value means 0.16, a faint line. The figure under the pointer (over one of its lines or stars) or touched is drawn at 1 and shows its name. | missing, `0`, `off`, `false` or not a number |

`starNamesFromAttributes(count, magnitude)` and `lineStrengthFromAttribute(value)` parse the attribute text. `STAR_NAMES_ATTRIBUTES` and `CONSTELLATION_LINES_ATTRIBUTE` hold the attribute names. Settings that cannot be attributes are passed in code:

| Where | What | Purpose |
|---|---|---|
| third argument of `StarNames.update(project, view, covered)` | a `CoverMask`, `(x, y) => boolean`, which returns `true` where something covers the sky | For the Earth, a planet or a panel in front of the stars. A name behind it is left out and the next star is named instead. |
| fourth argument of `FigureLines.update(project, view, avoid, covered)` | the same `CoverMask` | Lines with both ends behind the object are left out, lines that cross it are cut, figures cannot be picked through it, and the picked figure's name is not placed on it. |
| `style` in the settings of `createStarNames` and `createFigureLines` (and in `set`) | a partial `LabelStyle` | The appearance (see below). |

The package does not know what covers the sky. Your page does, and describes it with `discCover(x, y, radius)` for a round object or with its own function.

## Usage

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

`createStarNames(settings)` returns an object whose `update(project, view, covered)` fills `labels` with the names to draw, brightest first. Each is a `StarNameLabel`: the star, the text, the box and the short leader line.

`createFigureLines(settings)` returns an object with these members:

- `update(project, view)` lays out the lines in `segments` (four numbers per line). Each `FigureOnScreen` in `figures` owns the lines from `start` up to `end`.
- `opacityOf(figure)` returns how strongly to draw a figure.
- `point(x, y)` sets the pointer position and returns `true` if the picked figure changed, which is when you should redraw. `point()` with no arguments means the pointer has left. For touch, call `point` when a finger touches, and keep the pick until the next touch. Pointing at a star in a figure highlights the whole figure, as pointing at a line does.
- `name` is the picked figure's name, a `FigureName` with its text and position. It is placed above the figure (below it if the figure reaches the top of the view) and never over a star name. To get this, pass `names.labels` as the third argument, `lines.update(project, view, names.labels)`, and the name moves up past any star name in the way.
- A `CoverMask` passed as the fourth argument of `update` (the same one used for star names) cuts or omits lines behind the object.
- `step(1)` picks the next figure in view and `step(-1)` the previous one, for keyboard use. They follow the catalogue's order, wrapping around at the ends, and return `true` if the pick changed. The demo binds them to `]` and `[`, and Escape to `point()`.

`project` is a `SkyProjector`. It receives a star's right ascension and declination in degrees, writes the screen position into a `ScreenPoint` and returns `false` if the star is not in front of the camera. `view` is a `SkyView`: the size of the screen area to use, and an optional `margin`.

A name is shown only if it and its leader line fit entirely inside the view, and names never overlap. They are placed brightest first. Each is tried to the right of its star, then left, above and below (`LABEL_SIDES`, each a `LabelSide`), and takes the first position that does not cover another name, another name's ring or a star's dot. The dots counted are those of stars brighter than `dotMagnitude` (3 by default), with a radius of `dotRadius` pixels (3 by default); set both to match what your page draws. If no position is free, the name is left out and the next star is tried. `placeLabel` places a name on one side.

Names are in English (the IAU spelling), or in katakana with `lang: "ja"` (a `NameLanguage`). A star with no katakana name uses its English name. Constellation names are Latin or Japanese in the same way.

`project` is a `SkyProjector`: it gets a star's right ascension and declination in degrees and writes where it is into a `ScreenPoint`, answering `false` when the star is not in front of the camera. `view` is a `SkyView`, the size of the part of the screen to use and an optional `margin`. A name is kept only when the whole of it, and its leader line, is inside the view; names never overlap. They are placed brightest first, and each tries the right of its star, then the left, then above, then below (`LABEL_SIDES`, a `LabelSide` each), and takes the first place that covers no other name, no other name's ring and no star's dot (the dots of the stars brighter than `dotMagnitude`, 3 by default, each `dotRadius` pixels, 3 by default: set them to what your page draws). If no place is free the name is left out, and the next star is tried. `placeLabel` is the placing on one side. Names come in English (the IAU spelling) or, with `lang: "ja"` (a `NameLanguage`), in katakana; a star with no katakana is named in English. A constellation's name is Latin or Japanese the same way.

### Figures from another culture

`createFigureLines({ culture })` draws the figures of a sky culture instead of the 88 constellations. Pass `japanese` or `chinese` from `@johnmorrisdotca/hoshi-stars/cultures/…`, or your own culture made with `defineCulture`. The figures follow the culture's order, and each `FigureOnScreen`'s `abbreviation` is the figure's id (`Ori` for a constellation, `subaru`, `bei3-dou3`). `update`, `point`, `step`, `opacityOf` and the name work as they do for the 88.

Names are chosen like this:

- a constellation is named as usual (Latin, or Japanese with `lang: "ja"`);
- an asterism (a named star pattern that is not a constellation) uses its English name (`Subaru`) or, in Japanese, its reading in kana (`すばる`);
- a figure with no name in the current language uses its own name (`昴宿`).

Passing a new `culture` to `set` rebuilds the figures and clears the pick, and leaving out `culture` draws the 88 again. `set` replaces every setting, so `set({ strength })` on its own also goes back to the 88, to English and to the default style. For a strength slider, keep the other settings with `lines.set({ ...lines.settings, strength })`.

```ts
import { createFigureLines } from "@johnmorrisdotca/hoshi-stars/sky-labels";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

// the Japanese sky, its names in Japanese, the Pleiades in the middle of the view
const lines = createFigureLines({ culture: japanese, lang: "ja" });
const project = (ra: number, dec: number, out: { x: number; y: number }): boolean => {
  out.x = 640 - (ra - 56.9) * 40;
  out.y = 360 - (dec - 24.1) * 40;
  return Math.abs(ra - 56.9) < 15 && Math.abs(dec - 24.1) < 9;
};
lines.update(project, { width: 1280, height: 720 });
const subaru = lines.figures.find((figure) => figure.abbreviation === "subaru")!;
lines.point(lines.segments[subaru.start * 4]!, lines.segments[subaru.start * 4 + 1]!);
console.log(lines.figures.length, lines.picked?.abbreviation, lines.name?.text);
// 106 subaru すばる
```

## No redraws at rest and no allocations while moving

Call `update` and `point` only when something has changed: the camera moved, the size changed or a setting changed. At rest there is nothing to call or redraw. After the first call they allocate no memory: arrays and objects are reused, and `labels` and `figures` are the same objects from one `update` to the next, so you can call `update` on every frame while the camera moves.

The exception is a new `culture` in `set`. The figures are rebuilt, so `segments` and `figures` are new objects, and code that keeps a reference to them (a GPU buffer made from `segments`, for example) must read them again. When the pointer moves without changing the picked figure, `point` returns `false` and you do not need to redraw.

## Default style and font

The default style, chosen from several proposals, is "Display with catalogue letters": the name in Microma JP, in small capitals with wide letter spacing, a thin ring around the star, and the star's catalogue letter below in small monospace (`α Ori`; a star with no Bayer letter or Flamsteed number has none). Every part can be changed with the settings below.

Load Microma JP in your page with `loadBodyLabelFont()` from `@johnmorrisdotca/kazoku-ui/body-label` (version 1.9.0 or later). The function fetches `MicromaJP-Regular.woff2` (46,360 bytes) when you call it. Microma JP covers Latin letters, hiragana, katakana and Japanese punctuation. Kanji, and labels shown while the font is loading, use the next font in the list (`system-ui`). To use your own font, load it and set `font`. The demo and the embed page fetch Microma JP from their own `fonts/` directory when names or lines are on. If you host a copy, keep both SIL Open Font License 1.1 notices with it (`OFL-Michroma.txt` and `OFL-M-PLUS-2.txt`).

## Changing the style

The whole style is one object, `LabelStyle`, with defaults in `DEFAULT_LABEL_STYLE`. `labelStyle(part)` clamps out-of-range values instead of throwing.

| Setting | CSS custom property | Meaning | Default |
|---|---|---|---|
| `font` | `--hoshi-label-font` | font family | `"Microma JP", system-ui, sans-serif` |
| `size` | `--hoshi-label-size` | size in pixels, 6 to 48 | 11 |
| `weight` | `--hoshi-label-weight` | font weight, 100 to 900 | 400 |
| `colour` | `--hoshi-label-colour` | any CSS colour | a soft white |
| `halo` | `--hoshi-label-halo` | outline colour that keeps text readable over stars, or `none` | dark blue |
| `haloWidth` | `--hoshi-label-halo-width` | outline width in pixels, 0 to 12 | 3 |
| `case` | `--hoshi-label-case` | `small-caps` (drawn with CSS `font-variant: small-caps`), `as-written`, `upper` or `lower`; Japanese is unchanged | `small-caps` |
| `letterSpacing` | `--hoshi-label-letter-spacing` | letter spacing in em, -0.1 to 1 | 0.14 |
| `leader` | `--hoshi-label-leader` | length in pixels of a short line from the star to its name, 0 to 80; with 0 there is no line and the name sits beside the star | 0 |
| `leaderColour` | `--hoshi-label-leader-colour` | any CSS colour | a soft blue-white |
| `offset` | `--hoshi-label-offset` | gap in pixels from the ring (or star) to the name or line, 0 to 40 | 4 |
| `ring` | `--hoshi-label-ring` | radius in pixels of a thin ring around a named star, 0 to 30; 0 for no ring | 6 |
| `ringColour` | `--hoshi-label-ring-colour` | any CSS colour | a soft blue-white |
| `ringWidth` | `--hoshi-label-ring-width` | ring width in pixels, 0.25 to 4 | 0.75 |
| `designation` | `--hoshi-label-designation` | `below` writes the star's catalogue letter (`α Ori`) in small type under its name; `none` omits it | `below` |
| `designationFont` | `--hoshi-label-designation-font` | font family of the catalogue letter | a small monospace font |
| `designationSize` | `--hoshi-label-designation-size` | size in pixels, 6 to 24 | 9 |
| `designationColour` | `--hoshi-label-designation-colour` | any CSS colour | a fainter white |

`LABEL_STYLE_PROPERTIES` lists the property names. `labelStyleVars(style)` converts a style to custom properties to set on the element that holds the labels, and `labelStyleFrom(read)` reads a style back from them (`(name) => getComputedStyle(element).getPropertyValue(name)`). `labelText(name, style)` applies the case, and `labelWidth`, `designationWidth` and `labelHeight` return the space that a name and catalogue letter take. So changing the look needs only settings, not new code.

The line settings are separate from the style: `strength` (0 to 1, default `DEFAULT_LINE_STRENGTH` 0.16, limited by `clampStrength`), `reach` (how close to a line the pointer must be, 14 pixels by default and more for a finger) and, for a flat map, `maxLength` (the longest line to draw, so that a figure crossing the edge of the map is not drawn across it).

## On the embed page

The page made for embedding in an iframe reads the same settings from its URL: `star-names=12`, `star-names-magnitude=1.5`, `constellation-lines=0.16`, and the style as `label-` plus the setting name (`label-size=14`, `label-case=upper`, `label-leader=14`, `label-halo=none`; write `#` in a colour as `%23`). `constellation-lines` replaces the `lines` layer, and `star-names` replaces the chart's own star names. A mouse picks the figure under it (over one of its lines or stars) and releases it when it leaves. A finger picks what it touches, and the pick stays until the next touch.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars with names and faint lines</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?ra=84&dec=0&zoom=1.5&layers=milky&star-names=10&constellation-lines=0.16&label-case=upper&label-leader=14"
      title="The sky around Orion with its brightest stars named and its constellations in faint lines"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## Data sources

The names are from the list of the IAU Working Group on Star Names, which the catalogue's stars already include (a name is a fact; the katakana are written by hand, see `NOTICE.md`). The figures are the package's own, drawn from the star positions. This module adds no new source or data file. It is about 7 kB gzipped as shipped (including comments), plus the star and line tables that a page already loads.
