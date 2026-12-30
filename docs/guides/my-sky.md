---
title: See my sky
section: how-to
order: 15
description: "The sky as seen by a person standing outside: the <hoshi-my-sky> element and the calculations behind it (the Moon's phase, rise and set, the planets, the Sun and the camera)."
---

[日本語](ja/my-sky.md)

`<hoshi-my-sky>` shows what a person at a given place and time sees when they look up: a horizon marked N, E, S and W, stars and constellations in their true positions, the Moon in its current phase with its rise and set times, the planets that are up, the Sun by day and dark ground below the horizon. Drag to turn and to tilt your view up or down. The [My sky page of the demo](https://johnmorrisdotca.github.io/hoshi-stars/my-sky.html) is this element with controls for choosing a place and time.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm"></script>
<hoshi-my-sky latitude="49.28" longitude="-123.12" timezone="America/Vancouver" style="height: 80vh"></hoshi-my-sky>
```

The element fills its container, so give the container a height. Without `time`, the live sky reads the clock when it opens, when you return to the page and as you move the view. It rests between changes. In the demo, choose **Now** to refresh the time. **Twinkling** keeps the live sky moving while it is in sight. A fixed time or a preference for reduced motion turns twinkling off.

In the demo, choose a Bortle class from 1 for a dark site to 9 for a city centre. The brighter sky hides faint stars and washes out the Milky Way and zodiacal light. Adjust **Milky Way brightness** to see the band on its own. **Twilight colours** follow the Sun's altitude. **Horizon** adds a low ridge.

## Attributes

| Attribute | Effect |
|---|---|
| `latitude`, `longitude` | The location, in degrees (north and east are positive). Both are required, and the element shows a message if either is missing. |
| `time` | The moment to show, as an ISO string or milliseconds. If omitted, the sky is live. |
| `lang` | `en` or `ja`. If omitted, the nearest `lang` attribute above the element is used, and changes to it are followed. |
| `heading` | The compass direction you face at first: 0 is north, 90 is east. If omitted, you face the equator: south in the northern hemisphere and north in the southern. |
| `pitch` | The starting angle above the horizon, in degrees (default 35). |
| `fov` | The field of view (the angle across the shorter side), 20 to 130 degrees (default 90). |
| `timezone` | An IANA time zone name, such as `America/Vancouver`, used for the Moon's rise and set times, the "Drawn at" line and the date for `daylight="night"`. The default is the user's time zone. |
| `info="none"` | Hides the Moon and planet panel. |
| `constellation-lines` | Line opacity from 0 to 1, or `off`. The default in a dark sky is a faint 0.32. |
| `star-names` | The number of star names, or `off`. The default depends on the size. |
| `distance-min`, `distance-max`, `magnitude-limit` | Show only stars at least or at most this far from Earth, in light-years, and no fainter than this apparent magnitude. Stars with no known distance are hidden while a distance limit is set. Constellation lines stay. See [Filter by distance and brightness](sky-chart.md#filter-by-distance-and-brightness). |
| `filter-bar` | Shows the distance and brightness sliders over the sky. They start collapsed in a narrow container, and `filter-bar="open"` keeps them open. A slider sets the three attributes and fires `hoshi-filter`. |
| `daylight` | Which sky to draw. `exact` (the default) shows the chosen moment with faint stars by day. `night` moves a daytime view to solar midnight, the darkest moment found by `nightOf`. After sunset it keeps the chosen time if the sky gets dark that night. If the sky stays light all night, it shows the darkest moment and explains why in the panel. Before dawn it uses the previous evening’s night. `stars` draws the chosen moment without sunlight. The older name `show` still works. A line at the bottom of the sky gives the moment drawn, in the `timezone`, as in "Drawn at 00:56 GMT-7 on Nov 13". |
| `target` | An object to turn to and circle: see [See it in my sky](#see-it-in-my-sky). |

The element has these members:

- **Properties:** `latitude`, `longitude`, `time` (a `Date`, or `null` for live), `heading`, `pitch`, `fov`, `target` and `marks` (see the next section), the read-only `sky` (a `MySkyReport`, the same report that `skyReport` below returns, plus the `target`) and the method `setView({ heading, pitch, fov })`.
- **Events:** `hoshi-sky-view` (`MySkyViewDetail`: `heading`, `pitch`, `fov`, `final`) as the view turns, and `hoshi-sky-pick` (`MySkyPick`: `kind` is `sun`, `moon`, `planet`, `figure` or `none`, plus `id`) when you tap something.
- **Class and tag:** the class is `HoshiMySkyElement`, the tag name is `MY_SKY_TAG` (`hoshi-my-sky`) and `defineMySky()` registers it. Importing `@johnmorrisdotca/hoshi-stars/my-sky/define` registers it for you. `/my-sky/element` only exports the class.

Drag, pinch, Ctrl with the mouse wheel, the arrow keys (with Shift for a bigger step), + and - and Home all work, using this family's shared view controls from `@johnmorrisdotca/kazoku-ui`. The sky uses the stereographic projection, which preserves shapes in views up to 130 degrees across, so the horizon is a curve. As in most pictures of the sky, the Moon and planets are drawn larger than their true size. Stars fade as the Sun rises. The limit for seeing stars falls from magnitude 6 in the dark to -3 in daylight. Faint dots still mark the brighter stars by day. The air dims stars near the horizon.

## Fonts and parts

The text drawn on the canvas of `<hoshi-my-sky>` (names of stars, constellations, the Moon and planets, the target and your marks) uses CSS custom properties from the page, like the sky labels and the chart:

| Property | Sets |
|---|---|
| `--hoshi-label-font` | the font family list |
| `--hoshi-label-size`, `--hoshi-label-weight` | the size and weight of star and constellation names |
| `--hoshi-sky-font` | the font of the compass letters and the filter bars |

If they are not set, the package's font stack is used (Hiragino Sans, Noto Sans JP, then the system font). They are read on every draw, so a change takes effect on the next draw.

```css
hoshi-my-sky { --hoshi-label-font: "Georgia", serif; --hoshi-label-size: 13px; --hoshi-sky-font: system-ui; }
```

You can style the Moon card and filter bars with `::part()`. On `<hoshi-my-sky>` the parts are `panel`, `title` (the card heading, 14px and weight 600 by default), `rows` (its lines) and `toggle` (the collapse button, 32px high with an 8px radius and a blue border). The filter bars of all three elements have `filters`, `filters-title`, `filters-toggle`, `filters-group`, `filters-legend`, `filters-label`, `filters-range`, `filters-count` and `filters-reset`.

```css
hoshi-my-sky::part(title) { font-size: 16px; }
hoshi-my-sky::part(toggle) { border-radius: 999px; border-color: currentColor; }
hoshi-chart::part(filters) { background: #101a3a; }
```

## The calculations

The element only does the drawing. Every number it shows comes from a pure function in `@johnmorrisdotca/hoshi-stars/my-sky` (no DOM, clock or star table), tested against published values:

```js
import { moonPhase, moonRiseSet, skyReport } from "@johnmorrisdotca/hoshi-stars/my-sky";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const evening = new Date("2026-11-17T04:00:00Z");
const report = skyReport(vancouver, evening);
console.log(Math.round(report.moon.phase.illuminated * 100), report.moon.phase.name, report.planets.filter((p) => p.up).map((p) => p.id).join()); // 47 first-quarter saturn

const next = moonRiseSet(vancouver, evening);
console.log(new Date(next.set).toISOString().slice(0, 16), next.rise > next.set); // 2026-11-17T06:58 true
console.log(moonPhase(new Date("2026-11-24T15:01:00Z")).name); // full
```

- `skyReport(observer, when)` returns a `SkyReport`: the Sun, the Moon (`MoonInSky`: altitude, azimuth, `phase`, next `rise` and `set`, apparent size and the direction of the Sun), the five planets (`PlanetInSky`) and `limit`, the faintest star visible in that sky (`limitingMagnitude(sunAltitude)`). Altitude is the angle above the horizon, and azimuth the compass bearing.
- `moonPosition(when)` (`MoonPosition`), `moonPhase(when)` (`MoonPhase`, `MoonPhaseName`), `moonHorizontal(observer, when)` and `moonRiseSet(observer, when)` use the Astronomical Almanac's low-precision formulas for the Moon. They are accurate to about 0.3 degrees, a few minutes for rise and set and 0.3 percent for the illuminated fraction. A test checks them against the ELP series in wakusei-planets, which is used only during development. This package never imports it.
- `planetPlaces(when)` (`PlanetPlace`, `NakedEyePlanet`, `NAKED_EYE_PLANETS`): Mercury to Saturn, from Standish's approximate orbital elements for 1800 to 2050 (accurate to a few arc-minutes), with the Almanac's magnitudes.
- `sunPlace(when)`: the Sun's position on that date and its distance.
- `localFrame(observer, when)` (`LocalFrame`, `Direction`) and `altitudeAzimuth(direction)`: a single rotation from J2000 coordinates to east, north and up. It gives the same result as `horizontal` in [your sky](sky-charts.md) and is fast enough for the whole catalogue.
- The camera: `SkyCamera`, `ScreenSpot`, `CameraAxes`, `cameraAxes`, `projectDirection`, `directionAt`, `viewScale`, `degreesPerPixel`, `clampView`, `openingHeading`, `PITCH_MIN`, `PITCH_MAX`, `FOV_MIN` and `FOV_MAX`.
- The colours of the sky and ground: `skyColours(sunAltitude)` and `paintBackground`.
- The text: `mySkyWords(language)` (`MySkyWords`, `MySkyLanguage`), `say`, `compassPoint` and `COMPASS` (`CompassPoint`).

## See it in my sky

If your page mentions a star, planet or constellation, it can open My sky facing it. Set `target`, and the view moves smoothly to it (or jumps, for a user who prefers reduced motion), circles it, labels it and says whether it is up.

```html
<hoshi-my-sky id="sky" latitude="49.28" longitude="-123.12" timezone="America/Vancouver" style="height: 80vh"></hoshi-my-sky>
<button id="mars">See Mars in my sky</button>
<script type="module">
  import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm";
  const sky = document.getElementById("sky");
  document.getElementById("mars").addEventListener("click", () => {
    sky.target = "planet:mars";
  });
  sky.addEventListener("hoshi-sky-target", (event) => console.log(event.detail.label, event.detail.up, event.detail.reached));
</script>
```

`target` is both an attribute and a property. It accepts:

| Target | What the view turns to |
|---|---|
| a star's id, such as `betelgeuse`, `hr-2061` or `alpha-orionis` | The star. The ids are those of `nameRows` in [the names index](names.md), and a Messier object such as `m31` also works. |
| `planet:mars` | One of the five bright planets: `mercury`, `venus`, `mars`, `jupiter`, `saturn`. |
| `moon`, `sun` | The Moon or the Sun. |
| `constellation:Ori` | A constellation, by its abbreviation or any name that `constellation` accepts (`constellation:Orion`, `constellation:オリオン座`). |
| `{ azimuth, altitude, label }` | A point of your own (property only): the azimuth in degrees from north through east, the altitude above the horizon and the label to show. |

What happens when you set it:

- **The view turns to the target.** A star, planet, the Moon, the Sun or a point is centred, and the field of view stays the same unless it was wider than 90 degrees. A constellation is framed whole: the view faces the middle of its stars, is wide enough for the farthest one (between 20 and 130 degrees) and highlights its lines. The movement takes under a second, requests at most one animation frame at a time, and nothing is drawn after it arrives until something changes. A drag, the wheel or a key stops it. Setting the same target again repeats the movement, and `null` removes the circle.
- **The target is circled and labelled**, and a card gives its position and set time: `Saturn: 40° above the horizon, south-east`. The circle stays on the object as the sky moves. The position updates with the live sky. Rise and set times are recalculated only after they have passed.
- **If it is below the horizon**, the card says how far and in which direction (`Sirius is below the horizon: 25° down, toward the east`) and when it next rises (`Rises 11:31 p.m.`). The view faces that way with the horizon visible, and a marker on the horizon shows where it will appear. For a star that never rises at that location, the card says `never rises from here`, and for one that never sets, `is always above the horizon here`. The card also says when a planet, the Moon or the Sun does not rise in the next day. A constellation counts as up when the middle of its stars is up.
- **Your page is notified.** The element fires `hoshi-sky-target` (`MySkyTargetDetail`) with `reached: true` when the view arrives, or `reached: false` if a user action or a new target stops it first. The detail has the target as you set it, its `kind`, its `label` in the current language, and `altitude`, `azimuth` and `up`. `sky.target` (a `MySkyTargetReport`, inside `MySkyReport`) has the same, plus the next `rise` and `set` (milliseconds since 1970, or `null`) and `always` and `never`. It is `null` when there is no target or the id matches nothing (the card then says `Nothing called … was found`).
- **A target waits for the location.** If you set it before `latitude` and `longitude`, the view turns once they arrive. If the element has no size yet (in a closed dialog), the view jumps, so it is already facing the target when the dialog opens.

A star id such as `betelgeuse` is looked up in the names index, which is loaded the first time it is needed. A page that only uses planets, the Moon, the Sun, constellations and points never loads the index, and neither does a catalogue number (`hr-2061`).

### Your own points

`marks` is a list of your own points to draw on the sky, such as a satellite's position updated each second, a probe or a landmark. Each is a `SkyMark`, `{ id, azimuth, altitude, label, kind? }`. A `satellite` is drawn as a diamond and any other kind as a dot, with its label beside it, dimmed when it is below the horizon.

```html
<script type="module">
  const sky = document.getElementById("sky");
  sky.marks = [{ id: "iss", azimuth: 250, altitude: 42, label: "ISS", kind: "satellite" }];
  sky.addEventListener("hoshi-sky-mark", (event) => console.log(event.detail.id));
</script>
```

Tapping a mark, or pressing Enter on its button, fires `hoshi-sky-mark` (`MySkyMarkDetail`: `id`, `label`, `kind`, `azimuth`, `altitude`). Each mark is a button in a list that screen readers and the Tab key can reach. The sky is redrawn only when the marks or the view change, so you can set `marks` every second, and setting a list identical to the previous one draws nothing. Entries with no `id`, with a number that is not finite or with a duplicate `id` are dropped, and at most 500 are kept (`cleanMarks`, `MARKS_MAX`, `sameMarks`).

### Calculating without the element

The element's pure functions are exported from `@johnmorrisdotca/hoshi-stars/my-sky`, so your page can calculate where an object is without the element:

```js
import { resolveStarId, resolveTarget, targetInSky, viewOfObject } from "@johnmorrisdotca/hoshi-stars/my-sky";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const evening = new Date("2026-11-17T04:00:00Z");

const mars = targetInSky(resolveTarget("planet:mars").locator, vancouver, evening);
console.log(mars.up, Math.round(mars.altitude), new Date(mars.rise).toISOString().slice(0, 16)); // false -23 2026-11-17T07:09

const sirius = targetInSky((await resolveStarId("sirius")).locator, vancouver, evening);
console.log(sirius.up, Math.round(sirius.altitude), new Date(sirius.rise).toISOString().slice(0, 16)); // false -25 2026-11-17T06:31
console.log(viewOfObject(sirius.altitude, sirius.azimuth, 90).pitch); // 10
```

- `parseTarget(target)` (`ParsedTarget`, `SkyTarget`, `SkyPoint`) parses a target string or point and reports its kind, without looking anything up.
- `resolveTarget(target)` resolves everything that needs no extra data (a planet, the Moon, the Sun, a constellation, a point or a star by catalogue number) and returns `"later"` for an id that `resolveStarId(id)` looks up in the names index. A `ResolvedTarget` has its `kind`, its `label` in English and Japanese, its `locator` and, for a constellation, its `figure`.
- `locate(locator, observer, when)` returns its position (`altitude`, `azimuth`). `riseAndSet(locator, observer, when)` (`RiseAndSet`) returns the next `rise` and `set` and whether it is `always` or `never` up. `targetInSky(locator, observer, when, times?)` (`TargetInSky`) returns both, plus `up`.
- A `SkyLocator` is a planet, the Moon, the Sun, a fixed position among the stars (a star, or the middle of a constellation) or a point. Rise and set for a star or planet are found by following it for 26 hours in six-minute steps and finding each crossing to the second, at the altitude where the atmosphere bends it into view (-34 arc-minutes). The Sun is measured at its upper edge (-50 arc-minutes), and the Moon uses `moonRiseSet`. A star that never crosses the horizon during a full turn of the Earth is `always` or `never` up.
- `viewOfObject(altitude, azimuth, fov)` returns the view that centres an object. For an object more than 8 degrees below the horizon, the view faces its direction, tilted 10 degrees up. `viewOfGroup(directions)` frames a group of directions with a margin (1.3 times their spread). `glideView(from, to, fraction)` returns the view partway through a movement, taking the shorter way round and easing at both ends.
- The element's types, from `@johnmorrisdotca/hoshi-stars/my-sky/element`, are `MySkyTargetDetail` and `MySkyMarkDetail` (the events), and `MySkyReport` and `MySkyTargetReport` (the `sky` property).

## Opening it from a button

A page that knows the location (from the user's device or their choice) can put the element in a dialog or full-screen panel and set the coordinates:

```html
<dialog id="sky"><hoshi-my-sky id="my-sky" style="width: min(96vw, 900px); height: 85vh"></hoshi-my-sky></dialog>
<button id="see">See my sky</button>
<script type="module">
  import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm";
  document.getElementById("see").addEventListener("click", () => {
    const sky = document.getElementById("my-sky");
    sky.latitude = 49.28;
    sky.longitude = -123.12;
    document.getElementById("sky").showModal();
  });
</script>
```
