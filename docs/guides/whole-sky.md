---
title: The whole sky on one map
section: how-to
order: 10
description: The whole sky on a 2:1 map in galactic or equatorial coordinates, with lines cut cleanly at the edge, and a demo page that draws all 88 constellations on it and prints it as a poster.
---

[日本語](ja/whole-sky.md)

`@johnmorrisdotca/hoshi-stars/all-sky` fits the whole sky into a box twice as wide as it is tall, so little of the picture is wasted. It does only the maths: it gives you points in your own units, and you draw them with SVG, canvas or anything else.

## Place a point

```js
import { allSkyProject, allSkyUnproject } from "@johnmorrisdotca/hoshi-stars/all-sky";

const options = { width: 1000 }; // 1000 wide, 500 tall, galactic, Mollweide
const centre = allSkyProject({ rightAscension: 266.4168, declination: -29.0078 }, options); // the centre of the Galaxy
console.log(Math.round(centre.x), Math.round(centre.y));
console.log(allSkyUnproject({ x: 500, y: 250 }, options)?.declination.toFixed(0));
// 500 250
// -29
```

`x` increases to the right and `y` increases DOWNWARD from the top left corner, as on a screen. The options are:

| Option | What |
|---|---|
| `width` | the picture's width in your units (required); the height is half that |
| `frame` | one of `ALL_SKY_FRAMES`: `galactic` (the default: the Galaxy's plane across the middle and its centre in the centre) or `equatorial` (the celestial equator across the middle and right ascension 12 hours in the centre) |
| `projection` | one of `ALL_SKY_PROJECTIONS`: `mollweide` (the default) or `hammer`, both equal-area ovals, or `equirectangular`, a plain rectangle |
| `centre` | the longitude in the chosen frame that is put in the middle, in degrees (0 for galactic, 180 for equatorial) |
| `mirror` | `false` by default: the sky is seen from inside, so longitude increases to the LEFT; `true` is the map convention |

## Lines, the edge and the grid

A line that crosses the edge of the map (half a turn from the centre) would be drawn right across the picture if you simply joined its points. `allSkyLine` follows great circles, adds a point every `step` degrees so that curves stay smooth, and splits the line at the edge into pieces that each end ON the edge, at the same height on both sides.

```js
import { allSkyLine, allSkyOutline, allSkyGrid } from "@johnmorrisdotca/hoshi-stars/all-sky";
import { boundaryOf } from "@johnmorrisdotca/hoshi-stars/boundaries";

const options = { width: 1000, frame: "galactic" };
const runs = allSkyLine(boundaryOf("Aur").outlines[0], options);
const d = runs.map((run) => run.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("")).join("");
console.log(runs.length >= 1, d.startsWith("M"), allSkyOutline(options).length, allSkyGrid(options).length);
// true true 183 17
```

`allSkyOutline` is the edge of the oval (or rectangle), for a background or a clip path, and `allSkyGrid` gives the meridians and parallels of the chosen frame: in a galactic picture, the parallel at 0 is the plane of the Milky Way.

## The demo's page

`whole-sky.html` in the demo draws all 88 constellations with their figures, boundaries and names, the Milky Way across the middle, with the options described above. It uses data the package already has: `boundaries` for the outlines, `lines` for the figures (following the sky culture of the main map: Western, Japanese or Chinese), `milky-way` for the brightness, which the page turns into a soft image in the browser, and `constellationAt` for what is under the pointer.

- **Tap or click** a constellation to open the sky map on it (`./?go=Ori`, with `culture=` when it is not Western). Hover over it, or Tab to it, and it lights up with its name; Enter opens it.
- **Zoom and pan** with the family's view controls (the control bar, a pinch, Ctrl or Command with the wheel, or the keyboard). More names appear as the map grows. A name that does not fit its constellation is shortened to the three-letter abbreviation. One that would touch another name or a bright star is moved, shortened or left out, so names never overlap each other or cover a bright star.
- **Stars grow as you zoom.** With the whole sky in view, the Bright Star Catalogue stars are small dots (3.6 pixels across for the brightest, 2.2 and 1.2 for fainter ones). Zooming in enlarges them by the sky map's rule, matched by pixels per degree: a magnitude-2 star is about 12 pixels across from 6.5x on a desktop map (about 1,100 pixels wide), a magnitude-4 star about 8, and a brighter star is never drawn smaller than a fainter one. Because size follows pixels per degree, a phone's narrower map shows the same dots at a higher zoom. Bright stars are drawn over the figure lines and boundaries, each with a thin ring of the background colour so that lines stop just short of it. Faint stars are always smaller dots than the faintest bright star.
- **Choose** a constellation from the strip of pictures or the search, and the map zooms to it, with a card that opens it on the sky map.
- **Faint stars** from UCAC4 appear as you zoom in, with a line under the map saying how faint they go there ([Faint stars](faint-stars.md#on-the-whole-sky-page)). A button in the layers row turns them off.
- **Print** the map on one page (A4, Letter, A3 or Tabloid, turned to fit) or as a 60 by 30 cm poster in tiles, in kazoku-ui's print layout, with the "Space Program X" header and a QR code for the page's address.

Every choice is stored in the address: `frame=equatorial`, `map=hammer`, `culture=japanese`, `layers=milky,names` (`faint` is one of the layers, on unless omitted), `c=Ori`, `paper=a4`, `form=poster`.
