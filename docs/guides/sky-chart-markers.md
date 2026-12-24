---
title: Your own points on the chart
section: how-to
order: 14
description: "Put your own dated points on the sky chart, such as an observing log, a comet's path or the stars you have seen. A time range filters them by date, a track joins a group in date order, a click or Enter identifies a point and the data never leaves the page."
---

[日本語](ja/sky-chart-markers.md)

You can add your own points to the sky chart, in both `<hoshi-chart>` and `chartSvg`: an observing log, a comet's path, the stars you have seen or the places a game has visited. Each point has a position and, optionally, a date, label, colour, size and group. A time range shows only the points dated within it, so you can replay a log with a slider. The points stay in your page: the package keeps them in memory, draws them and sends nothing anywhere.

## Markers

A `SkyMarker` is a plain object:

| Field | Meaning |
|---|---|
| `ra`, `dec` | Position in degrees: right ascension 0 to 360 and declination -90 to 90 (J2000). A point whose `ra` or `dec` is not a finite number is not drawn. |
| `date` | An ISO 8601 string (`2026-11-08T21:30:00Z`), milliseconds since 1970 or a `Date`. A point with no date is always shown and is never part of a track. |
| `label` | Text shown beside the point. The chart's label placement keeps it clear of stars and other labels, and omits it if there is no free space (the point is still drawn). |
| `color` | Any CSS colour (`#ff8fb1` by default). |
| `size` | Dot width in pixels (9 by default). |
| `group` | The group it belongs to (`Comet`, `Observing log`). A track joins the points of one group. |
| `id` | The id reported when the point is clicked. The default is `m<position in the list>`. |

A date without a time (`2026-11-08`) is read as JavaScript reads it, as midnight UTC. If the calendar day in the user's time zone matters, include a time, either with a time zone (`2026-11-08T21:30:00Z`) or without one, meaning the user's local time (`2026-11-08T21:30:00`).

## In a page

Set `markers` with a property (any array, stored as you gave it) or the `markers` attribute (JSON text), the time range with the `timeRange` property or the `time-from`, `time-to` and `time-fade` attributes, and `tracks` with a property or an attribute. The last one set wins. The `hoshi-marker` event reports which point was clicked, tapped or chosen with Enter or Space.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My observing log on the chart</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart ra="84" dec="0" zoom="4" layers="milky lines names" tracks="all" style="max-width: 640px"></hoshi-chart>
    <input id="day" type="range" min="1" max="9" value="9" aria-label="Last day shown" />
    <p id="card">Click a point, or Tab to one and press Enter.</p>
    <script type="module">
      const chart = document.querySelector("hoshi-chart");
      chart.markers = [
        { id: "first", ra: 80, dec: 0, date: "2026-11-01T20:00:00Z", label: "First night" },
        { id: "second", ra: 84, dec: 0, date: "2026-11-05T20:00:00Z", label: "Second night" },
        { id: "third", ra: 88, dec: 3, date: "2026-11-09T20:00:00Z", label: "Third night" },
      ];
      chart.addEventListener("hoshi-marker", (event) => {
        const { marker, source } = event.detail;
        document.getElementById("card").textContent = `${marker.label}, ${new Date(marker.date).toUTCString()} (${source})`;
      });
      document.getElementById("day").addEventListener("input", (event) => {
        chart.timeRange = { to: `2026-11-${String(event.target.value).padStart(2, "0")}T23:59:59Z` };
      });
    </script>
  </body>
</html>
```

`hoshi-marker` has a `ChartMarkerDetail`: `{ marker, id, index, source }`. `marker` is your object (the same one, if `markers` was set as a property), `index` is its position in the list and `source` is `pointer` for a click or tap, or `key` for Enter or Space on a focused point. Clicking a point fires `hoshi-marker` instead of `hoshi-pick`. Clicking anywhere else fires `hoshi-pick` as usual.

| Attribute or property | Meaning |
|---|---|
| `markers` | The points: an array (property) or JSON text (attribute). |
| `timeRange` | `{ from, to, fade }`: shows the points dated from `from` to `to`, inclusive. Either end may be omitted. The `time-from`, `time-to` and `time-fade` attributes set the same (a number is milliseconds, other text is an ISO date). `undefined` shows every point. |
| `tracks` | `true` joins every group, or give a list of group names. As an attribute, an empty value or `all` means every group, or give names separated by commas. By default nothing is joined. |

The points work with a keyboard too. Each point drawn is a button named after it, the first 40 (in the order given) can be reached with Tab, Enter or Space chooses one and focus stays on it when the chart redraws. All points can be clicked.

## As an SVG string

`chartSvg` takes the same three options, `markers`, `timeRange` and `tracks`, and draws them into the SVG. It does not read the clock: the time range is always the one you give.

```js
import { writeFileSync } from "node:fs";
import { chartSvg, markerSpan } from "@johnmorrisdotca/hoshi-stars/chart";

// A comet's track and an observing log: where (right ascension and declination, in degrees) and when.
const markers = [
  { id: "c1", ra: 62, dec: 22, date: "2026-11-01T21:00:00Z", label: "Comet, 1 Nov", group: "Comet", color: "#ff8fb1" },
  { id: "c2", ra: 70, dec: 18, date: "2026-11-04T21:00:00Z", group: "Comet", color: "#ff8fb1" },
  { id: "c3", ra: 79, dec: 13, date: "2026-11-07T21:00:00Z", label: "Comet, 7 Nov", group: "Comet", color: "#ff8fb1" },
  { id: "m42", ra: 83.82, dec: -5.39, date: "2026-11-05T20:30:00Z", label: "M42 with binoculars", group: "Log" },
];

// The first five days of November only, with the comet joined by a line.
const svg = chartSvg({ width: 640, height: 400, ra: 75, dec: 8, zoom: 5, markers, tracks: ["Comet"], timeRange: { from: "2026-11-01", to: "2026-11-05T23:59:59Z" } });
writeFileSync(new URL("november.svg", import.meta.url), svg);

const span = markerSpan(markers);
console.log("november.svg", (svg.match(/data-marker=/g) ?? []).length, "markers,", (svg.match(/data-track=/g) ?? []).length, "track,", (span.to - span.from) / 86_400_000, "days");
// november.svg 3 markers, 1 track, 6 days
```

## Time ranges and fades

A range is `{ from, to, fade? }`, with each end an ISO string, milliseconds or a `Date`. A dated point outside the range is not drawn, and a point without a date always is. `fade` is a number of days over which points fade in from each end: a point at the edge is faint, and one `fade` days inside is at full strength. This makes a slider feel smooth, with points easing in and out as the range passes.

`markerSpan(markers)` returns the first and last date in a list, which you can use as a slider's range. `visibleMarkers(markers, range)` returns the points inside a range, each with its `opacity`. `markerTracks(visible, tracks)` returns the groups with their points in date order (a group of one has nothing to join), for a page that draws its own list or cards. `markerTime(date)` converts a date to milliseconds.

```js
import { markerSpan, markerTime, markerTracks, visibleMarkers } from "@johnmorrisdotca/hoshi-stars/chart";

const log = [
  { id: "late", ra: 30, dec: 10, date: "2026-11-03", group: "Comet" },
  { id: "early", ra: 10, dec: 5, date: "2026-11-01", group: "Comet" },
  { id: "undated", ra: 90, dec: 0 },
];
const shown = visibleMarkers(log, { from: "2026-11-02" });
console.log(shown.map((m) => m.id), markerTracks(visibleMarkers(log), true)[0].items.map((m) => m.id));
console.log(markerSpan(log).to - markerSpan(log).from === 2 * 86_400_000, markerTime("2026-11-01") === Date.UTC(2026, 10, 1));
// [ 'late', 'undated' ] [ 'early', 'late' ]
// true true
```

## Tracks

With `tracks`, each group's points are joined by a line in date order, whatever the order of the list. Lines run straight between neighbouring points and are broken where they would cross the edge of a whole-sky projection or the far side of the sky. A group with one dated point has no line, and a time range shortens the line along with the points: a comet's track grows as the range moves forward.

## CSV and JSON

`markersToCsv(markers)` writes the points as CSV with the header `id,ra,dec,date,label,color,size,group`, and `markersFromCsv(text)` reads it back. The columns can be in any order, only `ra` and `dec` are required and rows that cannot be read are skipped. `normaliseMarkers(list)` cleans a list from `JSON.parse` the same way: numeric strings become numbers, right ascension wraps into 0 to 360 and declination is limited to -90 to 90.

```js
import { markersFromCsv, markersToCsv, normaliseMarkers } from "@johnmorrisdotca/hoshi-stars/chart";

const csv = markersToCsv([{ ra: 83.82, dec: -5.39, date: "2026-11-08T21:30:00Z", label: "M42, Orion Nebula" }]);
console.log(markersFromCsv(csv)[0].label, normaliseMarkers(JSON.parse('[{"ra":"370","dec":12}]'))[0].ra);
// M42, Orion Nebula 10
```

## The demo

[The demo's markers page](https://johnmorrisdotca.github.io/hoshi-stars/markers.html) shows all of this: sample data (stars seen on several evenings, and an invented comet path that is not any real orbit), a two-handled slider for the date range, Play and Pause, a card for the selected point and CSV or JSON import and export. Dates are shown in the user's time zone. It makes no network requests of its own: your file is read in the page and stays there.
