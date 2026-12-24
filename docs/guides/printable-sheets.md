---
title: Printable sheets
section: how-to
order: 6
description: Printable connect-the-dots constellations, a guide to the constellations for your region, a cut-out star wheel for your latitude and a monthly sky map, on A4 or US Letter, in English and Japanese, with PDFs you can download.
---

[日本語](ja/printable-sheets.md)

`/sheets` draws four kinds of sheet from the package's stars and figures. Each is an SVG string measured in millimetres (a millimetre in the picture is a millimetre on paper), so it needs no browser and no dependencies.

- **Connect the dots** (`dotsSvg`, `dotsFigure`): a constellation's figure as large dots for a child, sized by brightness and numbered in drawing order, with an answer page showing the lines, 1 mm thick. There are three levels:
  - `easy` joins the 5 to 10 brightest stars in one line;
  - `medium` joins every star of the figure;
  - `hard` has the dots with no numbers.

  Where a figure has more than one line, you lift the pencil: the dot that starts a new line has a ring. A star that the line passes through twice has both numbers (`4·8`).

  Dot sizes stay within `DOT_LIMITS` (1 to 5 mm for a child, 0.6 to 2 mm for the normal type), and no dot is wider than a third of the distance to its nearest neighbour, unless that would make it smaller than the minimum size. Stars too close together for even the smallest dots are moved apart, by at most 2 mm, so they can be told apart. The picture is then not to scale at that spot: it is for joining dots, not measuring. No number touches a dot, line or other number, and a test checks this for every figure, level, type and paper size.
- **Your sky** (`skyForLatitude`, `regionGuideSvg`): the constellations that are always up at a latitude, the best of the evening sky in a month (about 21:00 solar time on the 15th) and those never seen. Latitude matters most: Ursa Minor is never seen from Sydney, the Southern Cross never from Toronto, and the Big Dipper never sets in Toronto.
- **Star wheel** (`starWheelDisc`, `starWheelPlate`, `starWheelPoster`): a cut-out planisphere for a latitude. It has a disc of stars and figures with dates around the edge, and a plate with a window shaped like the horizon and hours around the edge. Turn the disc until the date lines up with the time you are observing. The poster version is 400 mm across, tiled over several pages. Wheels are made for latitudes 20 to 70 degrees north or south.
- **Monthly sky map** (`skyMapSvg`): the evening sky at a latitude, with the horizon at the edge and the zenith in the middle, and the figures and names of the best-known constellations that are up.

```ts
import { DOT_LIMITS, dotsSvg, latitudeBand, monthName, skyForLatitude, skyMapSvg, starWheelPlate } from "@johnmorrisdotca/hoshi-stars/sheets";

const room = { widthMm: 184.6, heightMm: 190 };
console.log(dotsSvg("Ori", { ...room, level: "easy", lang: "en" }).includes("Join the dots from 1 to"), DOT_LIMITS.kid.ceiling);

const sydney = skyForLatitude(-33.9);
console.log(sydney.find((one) => one.constellation.abbreviation === "UMi")?.standing, sydney.find((one) => one.constellation.abbreviation === "Cru")?.standing);
console.log(latitudeBand(-33.9, "en"), monthName(7, "en"));
console.log(starWheelPlate(-34, { ...room, lang: "en" }).includes('data-cut="window"'), skyMapSvg(-34, 7, { ...room }).includes("Face north"));
```

## The functions

| Function | Returns |
|---|---|
| `DOT_LEVELS`, `DOT_LIMITS`, `dotsFigure(name, { level, widthMm, heightMm, type })` | the levels (`easy`, `medium`, `hard`), the smallest and largest dot for each type in millimetres, and a figure laid out as dots, numbers and lines |
| `dotsSvg(name, { level, widthMm, heightMm, lang, answer, type })`, `dotsSubtitle(constellation, lang)` | a puzzle or answer page, and a line with the name's meaning for a title (`Orion: the Hunter`) |
| `skyForLatitude(latitude, month?)`, `latitudeBand(latitude, lang)`, `monthName(month, lang)`, `whyFamous(abbreviation, lang)` | how each constellation appears from a place, the ten-degree latitude band, the month name and a note on a famous constellation |
| `regionGuideSvg(latitude, month, options)` | the sheet "constellations for where you live" |
| `WHEEL_LATITUDES`, `starWheelDisc`, `starWheelPlate`, `starWheelPoster` | the latitudes wheels are made for (20 to 70) and the three drawings of a wheel |
| `skyMapSvg(latitude, month, options)` | the evening sky for a month |

## Page layout

The pictures are the body of a sheet. The header (brand, package and title, and a "Name:" line), the optional box with the region, flag and latitude band, and the footer (credits, version, date and a QR code back to the demo) come from [kazoku-ui's print module](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/print.md). This package does not depend on it: the demo builds the sheets, in the `kid` type (names 28 pt, body 18 pt, lines 1.2 mm) or `normal`. Measure the space in the page body and pass it to the drawing function as `widthMm` and `heightMm`:

```ts no-run
import { buildSheet, printCss, printSheet } from "@johnmorrisdotca/kazoku-ui/print";
import { dotsSvg } from "@johnmorrisdotca/hoshi-stars/sheets";

const layout = { page: "a4", type: "kid", language: "en" } as const;
const holder = document.createElement("div");
holder.style.cssText = "position:absolute;inset:0";
const sheet = buildSheet({ ...layout, brand: "Space Program X", packageName: "Hoshi Stars", title: "Orion", pages: [holder] });

// lay it out out of sight once, to read the body's size
const style = document.createElement("style");
style.textContent = printCss(layout);
document.head.append(style);
sheet.style.cssText = "position:fixed;left:-10000px;visibility:hidden";
document.body.append(sheet);
const body = sheet.querySelector(".kazoku-body")!.getBoundingClientRect();
sheet.style.cssText = "";
holder.innerHTML = dotsSvg("Ori", { level: "medium", widthMm: body.width * 25.4 / 96, heightMm: body.height * 25.4 / 96, lang: "en" });
document.body.append(sheet);
printSheet(sheet);
```

## Tap the dots on screen

The demo's [Tap the dots](https://johnmorrisdotca.github.io/hoshi-stars/tap-dots.html) page turns the same figure into a game. Pick a level (`easy`, `medium` or `hard`) and a constellation from the rows of buttons, then tap 1, 2, 3 in order, and the line grows one segment at a time. A wrong tap changes nothing, shakes the picture gently and says which number to find. The last tap shows the constellation's name, its meaning and the names of its stars.

The numbers and order come from `dotsFigure` (the order is read from `lines`, so the hard level, which prints no numbers, has one too, and numbers appear as you reach their stars). A tap counts for the nearest dot within a finger's width (24 pixels), so small dots are easy to hit. Each dot can also be reached with Tab and pressed with Enter or Space. With reduced motion on, nothing shakes or grows, and a message says what happened instead. The picture is redrawn only when something changes, and the constellation and level are kept in the address (`c` and `level`). The rules (the visit order, which dot a tap meant and what a tap does) are pure functions in the demo, with unit tests.

## Choosing a location

The demo's location picker uses this family's `kuni` (countries and their regions, with a point for each) and `hata` (flags) packages, only in the demo: this package depends on neither. Choosing a country gives a latitude. A country that spans many latitudes (Canada, the United States, Russia, Brazil, Australia, Japan, China, India, Chile, Argentina, Mexico, New Zealand) also asks for a region. A slider takes any latitude, and "Use my location" asks the browser once and never stores or sends the answer. The sheets show the region, its flag if the page has it, the latitude band and the month.

## PDFs to download

The Pages build prints PDFs from the demo: the dots for twelve famous constellations at each level, a star wheel for every latitude band, and the "your sky" sheet and sky map for January, April, July and October in four bands, on A4 and US Letter, in English and Japanese. See the [English list](https://johnmorrisdotca.github.io/hoshi-stars/pdf/) and the [Japanese list](https://johnmorrisdotca.github.io/hoshi-stars/pdf/ja.html).

## Testing

Tests without a browser check that:

- every constellation with a figure makes a sheet at every level, with each number from 1 to N appearing once and every line joining a number to the next;
- the latitude rules agree with known places;
- the wheel's window matches the geometry of the horizon (a circle of radius 1/sin(latitude) centred cot(latitude) from the pole);
- every star on a sky map is inside its horizon;
- every line of text fits on A4, Letter, A3 and Tabloid, in both languages and both types.

The tests also play the demo in Chromium and WebKit, and in Chromium every kind of sheet is printed to PDF on the four paper sizes and the PDF's paper size and page count are checked.
