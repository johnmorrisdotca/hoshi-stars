---
title: Deep-sky sizes and pictures
section: how-to
order: 7
description: The angular size, orientation and outline of galaxies, clusters and nebulae, pictures of the brightest ones placed at their true position and size, which parts are measured and which are only drawn, and how far away a galaxy is.
---

[日本語](ja/deep-sky-pictures.md)

You can draw every deep-sky object in the package at its true angular size, and the brightest ones have pictures. This guide explains the data, how to draw it, and which parts are measured and which are only drawn.

## What a shape is

`deepSkyShape(object)` returns three catalogue measurements of an object. Each is a number or `undefined`:

| Part | Meaning |
|---|---|
| `majorArcmin` | the largest diameter, in arc-minutes |
| `minorArcmin` | the smallest diameter, where it has been measured |
| `positionAngle` | the angle of the major axis, from 0 up to 180 degrees, measured from north through east, where it has been measured |
| `source` | where the numbers come from: `RC3`, `NED` or `Catalogue row` |

No value is guessed. For a galaxy, the numbers come from RC3, the Third Reference Catalogue of Bright Galaxies (the diameter at the 25th magnitude isophote, the axis ratio and the angle). Where RC3 has none, they come from the diameters table of NASA/IPAC NED: the same isophote from the ESO-Uppsala and UGC catalogues, otherwise the 2MASS total diameter, otherwise the SDSS r-band 25 mag/arcsec^2 isophote. That gives a shape to 9,812 of the 10,231 galaxies: 7,013 from RC3 and 2,799 from NED.

Every other object (the clusters, the nebulae and the galaxies that neither source covers) has only the single diameter in its own catalogue row (`Catalogue row`), with no axis ratio and no angle. Only galaxies have an angle. In total, 9,888 of the 11,898 objects have a size and 7,385 have an angle. The rest are drawn as a dotted symbol of fixed size. `measuredParts(shape)` lists the measurements a shape has. An object without a minor axis or an angle is drawn as a circle with the major diameter, never as an ellipse that was not measured.

RC3's terms of use are still being confirmed (`NOTICE.md`), so the shapes can also be built without it. `python3 -I scripts/make-deep-sky-shapes.py --no-rc3 --from DIR` builds them from NED alone (9,572 galaxies, 8,439 with an angle), using NED's responses that were saved when they were first fetched. NED's terms are also being confirmed. `--fetch-missing` asks NED for each galaxy that has no shape yet, one request every 10 seconds and never two at once, and does not change sizes that are already shipped. `--no-ned` builds the shapes without NED: RC3's 7,013 galaxies keep their shapes, and the 2,799 that had NED shapes are drawn as the dotted symbol. This fallback is ready but not yet used. NGC 2000.0 and the Sky Catalog are not used.

There are two imports, so a page loads only the shapes it needs: `@johnmorrisdotca/hoshi-stars/deep-sky/shape` has the shapes of the Messier objects (about 3 kB gzipped), and `.../deep-sky/ngc-ic-shape` has all of them (about 52 kB).

## The outline

`deepSkyOutline(centre, shape, points)` returns a ring of points on the sky around the object. The ring is an ellipse with the major and minor axes at the measured angle, on the plane that touches the sky at the object (the plane that sky photographs are taken on). The points are sky coordinates, so any of the seven projections can draw them, and the ellipse keeps the right size and orientation on any map. `offsetOnSky(centre, east, north)` does the same offset for a single point.

## Pictures

`deepSkyPicture("M31")` describes the widest picture of an object: its file name (`pictures/M31.webp`), width and height, the sky coordinates of its centre, the number of arc-seconds per pixel, its rotation, its credit and its source. `deepSkyPicturesOf("M51")` returns all the pictures of an object, widest first. Some objects also have finer pictures of one part, to draw over the wide one. `deepSkyPictures()` returns every picture. `pictureCorners(picture)` returns the four corners on the sky, and a map positions a picture by three of them (see the page example below). Each picture is a WebP with transparency, so over a dark sky it adds light without showing a rectangle.

Most of the wide pictures are survey images that NASA's SkyView cut out around each object when they were fetched. Their position on the sky is therefore exact: it comes from the request itself, and nothing was aligned by eye. There are three surveys. `NOTICE.md` in the repository records each file with its address, credit, licence and the date it was read:

- **SDSS g, r, i**: visible light, where the Sloan Digital Sky Survey covers the sky (Creative Commons Attribution).
- **2MASS J, H, K**: near-infrared, everywhere (a US government work).
- **WISE 3.4, 4.6, 12 micron**: mid-infrared, for the nebulae (public domain).

The infrared pictures are in false colour. They are survey data turned into images, not photographs that anyone took, and the demo's card says so.

Where a true-colour photograph is available under a licence that a package can pass on, it replaces the survey picture as the widest view of the object. There are 16: M7, M8, M16, M17, M18, M20, M27, M31, M33, M42, M45, M81, M110, NGC 1316, NGC 2403 and NGC 5139. They come from NSF NOIRLab and ESO (both under Creative Commons Attribution 4.0; `NOTICE.md` quotes their terms and records the file, address, credit and date read). ESA/Hubble's picture of M101 is laid over its survey picture as a finer picture.

The picture of Andromeda is the Local Group Survey's panorama of the whole galaxy (NOIRLab; T.A. Rector and the Local Group Survey Team), 3.6 degrees long and rotated 126 degrees so that it lies along the galaxy. The Hubble strip is drawn over it. It replaces the mid-infrared picture, whose false red and cyan made the galaxy look nothing like itself. These are photographs released by an observatory, not survey data, and the card says so. Adam Evans's photograph on Wikimedia Commons is not used: its Flickr page now says Attribution-NonCommercial, which a package cannot pass on.

Each photograph is placed on the sky by matching its stars, not by relying on its tags. The position, scale and rotation in the release (its Astronomy Visualization Metadata) are the starting point. The stars in the photograph are then detected and matched to the package's own stars (the Yale stars to magnitude 6 and the faint tiles to magnitude 12), and the rotation, scale and centre are fitted by least squares, leaving out the worst fifth of the matches. For Andromeda's panorama, the fit uses 125 stars, is accurate to 0.6 arc-second and differs from the release's tags by 5 arc-seconds.

Some fields of a few arc-minutes contain too few of these stars for a full fit (M20, M110, NGC 2403). There, only the centre is fitted, using 3 to 7 stars. Where there are almost none (M27, NGC 1316, the Hubble picture of M101, and the ESA/Webb and ESO finer pictures of M1, M16, M51, M74, M82, M104, M106, NGC 5128, NGC 7293 and IC 434), the position in the release is used without a check.

For every picture, `scripts/natural-pictures.json` records which of these three methods was used, the stars matched and the residual. For galaxies it also records the centre and disc angle measured in the picture. For Andromeda, the long side of the picture runs 36 degrees east of north (the catalogue says 35), and the disc in it is at 38.5 degrees. That figure is a fit of the catalogue's ellipse to the light: the catalogue uses RC3's 25th magnitude isophote, and the galaxy's inner isophotes are rotated relative to the outer disc. The middle of the bright part is 1.7 arc-minutes from the catalogue position. `scripts/make-natural-pictures.py` makes these pictures.

The finer pictures are images from ESA/Hubble (Creative Commons Attribution 4.0, see https://esahubble.org/copyright/), and, under the same licence, from ESA/Webb (https://esawebb.org/copyright/) and ESO. The ESA/Webb pictures are of M1, M16, M51, M74, M82, M104, M106, NGC 5128, NGC 7293 and IC 434, and the ESO ones of M1 and M104. The 19 ESA/Hubble pictures show some of the best-known objects, including M1, M16, M31, M33, M42, M51, M57, M81, M82, M83, M101, M104 and 47 Tucanae. Each is positioned and rotated by the image's own Astronomy Visualization Metadata, resized, given transparency where its edges were black, and laid over the survey picture. The release's credit line is shown on its card and recorded in `NOTICE.md`.

Every photograph and finer picture fades out softly towards its edges: from the edge of its data, and to an oval inside its frame, so that no straight side or corner shows against the Milky Way or the wider picture underneath. Andromeda's panorama, which the galaxy fills from end to end, fades only from the edge of its data. The Digitized Sky Survey, Stellarium's textures and pictures with no stated licence are not used.

84 of the 110 Messier objects have a picture, including every galaxy, globular cluster and nebula that shows up in a survey, and the Pleiades. The rest are mostly open clusters in the star clouds of the Milky Way (in a survey they are just another layer of faint stars, so the demo's map circles their bright stars instead), plus the star cloud M24, the asterisms M40 and M73, and M32, which is inside the picture of M31. In total there are 145 pictures of 115 objects: the 84 Messier objects and 31 brighter NGC and IC objects. They are 98 survey pictures, 16 true-colour photographs and 31 finer pictures from ESA/Hubble, ESA/Webb and ESO (the Tarantula, NGC 2070, has only its Hubble picture).

**The picture files are not in the npm package.** They are about 10 MB, which every install would otherwise download. The package contains the code and the index described above, and the files are served from the demo site, like the tiles of faint stars. No picture loads by itself. A page calls `pictureUrl(picture)` when it wants one, which returns an address under `PICTURES_BASE`, `https://johnmorrisdotca.github.io/hoshi-stars/`. To serve the pictures yourself, copy the repository's `pictures/` folder to your server and pass `pictureUrl(picture, base)` the address of the folder that contains it.

Each file is at most 90 kB, including the true-colour photographs. The demo requests a picture only when it would be at least 90 pixels wide on screen, shows it from 130 pixels (fully at 360) and never draws more than five at once. A view therefore loads at most 450 kB of pictures, within a budget of 500 kB, and usually 50 to 150 kB. It fetches the NGC and IC objects (about 190 kB of script) only when the deep-sky layer is on and the map is zoomed in.

While a picture is on the chart, its credit is shown there too, not only on the object's card. A small line above the buttons gives each credit word for word and its licence (CC BY 4.0 links to the licence, and SDSS's CC BY to its image use policy), says that the pictures are resized and faded at the edges, and links to all the credits in `NOTICE.md`. The embed page shows it too. CC BY requires the credit wherever the picture is shown, and ESA/Hubble requires it to be clear and visible. If your page draws the pictures itself, do the same: `DeepSkyPicture.credit` and `source.licence` have the text to show.

The demo never enlarges a picture beyond its own resolution. When the view is over a picture, zooming stops where one pixel of the finest picture there equals one pixel of the chart. The limit depends on the picture:

| Picture | Zoom limit |
|---|---|
| the Ring Nebula's Hubble picture (0.16 arc-second per pixel) | the maximum, 8000, where the 1 arc-minute ring fills over half of the chart's smaller side |
| survey pictures, at 1 to 3 arc-seconds per pixel | earlier: M91 at about 600 to 1,000 and M51 at about 2,000, depending on the size of the chart |
| true-colour photographs, at 1 to 8 arc-seconds per pixel | earlier still: M31 at about 200 over its Hubble strip, M45 at about 180 and M8 at about 130 |

Zooming out starts from the level where it stopped. Flying to an object (from search or by tapping its name) stops at the same limit. An address that asks for more (`zoom=8000` over M91) is honoured. The picture is then drawn enlarged and dimmed (to 0.6 of its strength at 4 times and 0.35 at 16 times, where its pixels show as blocks), so the object appears as a soft blur rather than empty sky. A picture enlarged more than 120 times is not drawn. The wheel, the buttons and flights stop at the limit.

The demo draws 142 of the 145 pictures, showing 112 of the 115 objects. Every picture was checked on the map, at the zoom where it first appears and at its limit. Two survey pictures are left out because each has a box of speckle noise: the planetary nebulae NGC 3242 and NGC 7009. No clearly licensed natural-colour picture of either can be placed; the closest candidates are a false-colour image from two narrow filters, a black-and-white picture and a small gallery thumbnail with no position. The finer picture of NGC 2070 is also not drawn, because it would appear alone on the sky.

Nine pictures that used to be left out because of hard edges, seams and holes (M8, M16, M17, M20, M33, M110, NGC 1316, NGC 2403 and NGC 5139) have been replaced by photographs and are now drawn, as is the Hubble tile of M33, over its photograph. A finer picture is a detail drawn over the wide picture. `LEFT_OUT` in `src/chart/picture-quality.ts` lists the omitted pictures and what is wrong with each. The files and the package's index are unaffected: this is the demo's choice, and a page that draws the pictures itself can make its own.

## Stars inside a cluster

`starsInside(object, shape)`, from `@johnmorrisdotca/hoshi-stars/deep-sky/members`, lists the Bright Star Catalogue stars (to magnitude 6) inside a circle with the object's major diameter, brightest first. It reports where a star appears, not what it belongs to. The catalogue gives no cluster distances, so stars far in front of or behind the cluster are listed too. Describe them as "inside the outline", not as confirmed members.

```ts
import { deepSkyObject } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyShape } from "@johnmorrisdotca/hoshi-stars/deep-sky/shape";
import { starsInside } from "@johnmorrisdotca/hoshi-stars/deep-sky/members";

const pleiades = deepSkyObject("M45")!;
console.log(starsInside(pleiades, deepSkyShape(pleiades)).slice(0, 3).map((star) => star.name));   // [ 'Alcyone', 'Atlas', 'Electra' ]
```

## On a server

All of the functions above are pure, so a script in Node 22 or later can draw the outline and the frame of the picture to a file:

```js
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deepSkyObject } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyOutline, deepSkyShape } from "@johnmorrisdotca/hoshi-stars/deep-sky/shape";
import { deepSkyPicture, pictureCorners } from "@johnmorrisdotca/hoshi-stars/deep-sky/pictures";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

// Andromeda at its measured size and angle, and the frame of its picture, on a map 4 degrees across (north up, east on the left).
const m31 = deepSkyObject("M31");
const shape = deepSkyShape(m31);
const picture = deepSkyPicture("M31");
const view = { centre: m31, scale: (800 / 4) * (180 / Math.PI) };
const path = (ring) =>
  ring
    .map((point, i) => {
      const at = project("gnomonic", point, view);
      return `${i === 0 ? "M" : "L"}${(400 + at.x).toFixed(1)} ${(400 - at.y).toFixed(1)}`;
    })
    .join("") + "Z";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="Andromeda"><rect width="800" height="800" fill="#0b1020"/><path d="${path(pictureCorners(picture))}" fill="none" stroke="#6f93e0"/><path d="${path(deepSkyOutline(m31, shape))}" fill="none" stroke="#e0a458"/></svg>`;
writeFileSync(join(tmpdir(), "hoshi-m31.svg"), svg);
console.log("M31", shape.majorArcmin, shape.minorArcmin, shape.positionAngle, picture.file);
```

## In a page

A picture is positioned on the sky by three of its corners, and the outline is drawn over it:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Andromeda and its picture</title>
  </head>
  <body>
    <div id="sky"></div>
    <script type="module">
      import { deepSkyObject } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/deep-sky.js";
      import { deepSkyOutline, deepSkyShape } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/deep-sky-shape.js";
      import { deepSkyPicture, pictureCorners, pictureUrl } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/deep-sky-pictures.js";
      import { project } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/projection.js";

      const m31 = deepSkyObject("M31");
      const picture = deepSkyPicture("M31");
      const view = { centre: m31, scale: (400 / 4) * (180 / Math.PI) };
      const place = (point) => {
        const at = project("gnomonic", point, view);
        return { x: 200 + at.x, y: 200 - at.y };
      };

      // The picture is pinned to the sky by three of its corners: its pixels (0, 0), (width, 0) and (0, height).
      const [topLeft, topRight, , bottomLeft] = pictureCorners(picture).map(place);
      const matrix = [(topRight.x - topLeft.x) / picture.width, (topRight.y - topLeft.y) / picture.width, (bottomLeft.x - topLeft.x) / picture.height, (bottomLeft.y - topLeft.y) / picture.height, topLeft.x, topLeft.y];
      const ring = deepSkyOutline(m31, deepSkyShape(m31)).map((point, i) => `${i === 0 ? "M" : "L"}${place(point).x.toFixed(1)} ${place(point).y.toFixed(1)}`).join("");

      document.querySelector("#sky").innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Andromeda"><rect width="400" height="400" fill="#0b1020"/><image href="${pictureUrl(picture)}" width="${picture.width}" height="${picture.height}" transform="matrix(${matrix.join(" ")})"/><path d="${ring}Z" fill="none" stroke="#e0a458"/></svg>`;
    </script>
  </body>
</html>
```

## How far away a galaxy is

`galaxyDistance(object)` returns the distance to a galaxy, or `null` for other objects and for galaxies with no distance. 6,201 of the 10,231 galaxies have one, including all 40 Messier galaxies. Import it from `@johnmorrisdotca/hoshi-stars/deep-sky` for the Messier galaxies (2 kB more) or from `.../deep-sky/ngc-ic` for all of them (about 70 kB gzipped more).

| Part | Meaning |
|---|---|
| `lightYears`, `parsecs` | the distance (the median of the published values), in both units |
| `error` | the error that the statement gives, in both units (a `DistanceValue`), or `null` if no statement gives one |
| `method` | always `"compiled, method not stated"` |
| `sources` | where the values were read (a `GalaxyDistanceSource`): `name`, `licence`, `items` (the Wikidata item numbers where you can look the values up) and `values` (the number of statements) |
| `count` | the number of statements the median is taken from |
| `spread` | the `low` and `high` statements, each a `DistanceValue` |
| `disagree` | `true` if the highest value is more than 1.2 times the lowest |

The numbers come from Wikidata's "distance from Earth" statements (CC0), read on 2026-11-10. Wikidata collects published values without naming the method, so the package does not name one either. It never averages the values as if they came from a single method. The error is the one given by a statement (1,178 galaxies have one), which is a statistical error, not a total error.

Where there are several values, they usually differ by more than any one error would suggest. That is what `disagree` is for: 22 galaxies have values that differ by a factor of more than 1.2, and a card or label should say so and show the range. Statements that Wikidata marks as deprecated are not used, and neither are values under 20 kiloparsecs. The nearest galaxy in the lists is the Small Magellanic Cloud, at 60, so such a value belongs to a star cluster that the table wrongly calls a galaxy.

NASA/IPAC NED's distances (NED-D), Cosmicflows-4 and HyperLEDA are not used, because their terms do not allow an MIT package to pass the values on (NED-D's file says "All Rights Reserved"; permission has been requested). A distance with a known method, from a paper that is free to reuse, can be added to the same record later.

```ts
import { deepSkyObject, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m74 = galaxyDistance(deepSkyObject("M74")!)!;
console.log(Math.round(m74.lightYears / 1e5) / 10, m74.count, m74.disagree);               // 29.2 2 true
console.log(m74.spread.low.parsecs, m74.spread.high.parsecs, m74.method);                  // 7200000 10731000 compiled, method not stated
console.log(galaxyDistance(deepSkyObject("M33")!)!.error?.parsecs, m74.sources[0]?.items);  // 100000 [ 'Q14013' ]
```

To find the nearest and farthest galaxies, sort the whole table:

```ts
import { deepSky, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky/ngc-ic";

const ranked = deepSky({ type: "galaxy" })
  .map((galaxy) => ({ id: galaxy.id, distance: galaxyDistance(galaxy) }))
  .filter((one) => one.distance !== null)
  .sort((a, b) => a.distance!.parsecs - b.distance!.parsecs);
console.log(ranked.length, ranked[0]?.id, ranked[ranked.length - 1]?.id);  // 6201 NGC 292 IC 4059
```

## In the demo

The **Deep sky** layer draws every object at its true size, and the **Pictures** layer adds the pictures. Both settings are stored in the address (`layers=…,deep,pictures`). Tapping an object opens its card, which shows:

- what is measured (size, angle, source) and what is drawn;
- the picture's credit and licence;
- for a galaxy, its distance, the range of the values and a note that they are compiled from Wikidata, method not stated;
- for an open cluster, the bright catalogue stars inside its outline (circled on the map). The catalogue gives only their positions. Whether they belong to the cluster has not been checked, because it gives no cluster distance.

How to read the symbols:

- A galaxy is an ellipse with its measured size, axis ratio and angle. If the axis ratio or angle is missing, it is a dotted circle with the major diameter.
- A globular cluster is a circle with a cross, an open cluster a dashed circle, a planetary nebula a ring with two ticks, a supernova remnant two concentric dashed rings and any other nebula a dashed outline.
- Brighter objects, by magnitude, are drawn more strongly.
- A fainter dotted symbol of fixed size marks an object with no measured size.
- Until an object is large enough to see at its true size, its symbol is drawn at a minimum size.

The **Nearest and farthest galaxies** list beside the map shows the ten nearest or ten farthest (the choice is stored in the address as `gal=near` or `gal=far`). The first click fetches the NGC and IC objects, and clicking a row opens that galaxy's card.
