---
title: What you can see tonight
section: how-to
order: 14
description: "The stars you can see from a place at a moment, with the Sun, the sky's darkness and the air taken into account: visibleStars, the twilight, the airmass and how easy each star is."
---

[日本語](ja/tonight.md)

`@johnmorrisdotca/hoshi-stars/tonight` answers "what can I see from here, now". It builds on `horizontal` (the altitude and azimuth of [your sky](sky-charts.md)) and adds the three things that decide whether you see a star: the Sun, the sky's own brightness and the air. It is pure (no DOM, and no clock: you pass the moment in) and its own import, so a page that does not use it does not pay for it. The [Tonight page of the demo](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html) is this call with a place picker.

```js
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const night = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(`${night.twilight}, limit ${night.limitingMagnitude}: ${night.stars.length} stars, the brightest ${night.stars[0].star.name}`);

const noon = visibleStars({ observer: vancouver, when: new Date("2026-11-08T20:00:00Z") });
console.log(`${noon.twilight}: ${noon.stars.length} stars`);

const polaris = night.stars.find((one) => one.star.name === "Polaris");
console.log(`Polaris ${polaris.altitude.toFixed(0)} degrees up, ${polaris.ease}`);
```

The output is:

```text
night, limit 5: 543 stars, the brightest Sirius
day: 0 stars
Polaris 50 degrees up, easy
```

## What the call decides

A star is in the list when all of these hold:

1. **It is above the horizon** (`sky.minAltitude`, default 0 degrees).
2. **The sky is dark enough.** The Sun's altitude gives the twilight: `day`, `civil` (down to -6 degrees), `nautical` (-12), `astronomical` (-18) and `night`. The faintest magnitude seen in each is a rough line of our own (about -5 in the day, 1.5 at the end of civil twilight, 4.5 at the end of nautical, the site's own limit by about -15), not a measurement.
3. **The site's limit.** `sky.limit` is `"city"` (4), `"suburb"` (5), `"rural"` (6, the default), `"dark"` (6.5) or a number: the faintest star seen at the zenith (round figures of our own, near the limits of the Bortle dark-sky scale's classes 8 to 9, 6 to 7, 4 to 5 and 2 to 3). `sky.moonPenalty` lowers it by the magnitudes you pass in for the Moon's glare.
4. **The air.** The airmass is Kasten and Young's (1989): 1 at the zenith, 2 at 30 degrees, about 38 at the horizon. A star loses `0.2 x (airmass - 1)` magnitudes (`sky.extinction`, 0.2 for a clear low site, 0.3 to 0.4 in haze; the zenith's own airmass is already in the site's limit). So a star 3 degrees up is about 3 magnitudes fainter than it is overhead.

Each star in `stars` (brightest first) has its `altitude`, `azimuth` (from north through east), `airmass`, `apparentMagnitude` and an `ease`: `"easy"` (a magnitude or more brighter than the limit), `"needs dark adaptation"` (within a magnitude of it: twenty minutes without a light) or, with `sky.all: true`, `"not tonight"`.

The pieces are exported too: `sunPosition(when)`, `sunAltitude(observer, when)`, `twilightOf(altitude)`, `airmass(altitude)`, `nightOf(observer, when, options)` and `SKY_LIMITS`. The Sun is the Almanac's low-precision formula, good to 0.01 degree from 1950 to 2050.

`moonGlare(observer, when)` is the Moon's glare in magnitudes that `visibleStars` uses when you pass no `moonPenalty`: 0 when the Moon is down, otherwise twice its lit fraction (our own estimate). `starsBelowHorizon({ observer, when, magnitude })` lists the stars just under the horizon, for drawing them dimmed outside a chart's circle; none of them can be seen.

## A night, not a moment

`nightOf(observer, when, { at, timeZone })` picks the moment of the night that belongs to a date. The night of a date runs from local noon on it to local noon the next day, and the date is read in `timeZone` (an IANA name; the device's own zone when left out), so daylight saving time is followed. With `at: "darkest"` (the default) it is solar midnight, found by searching for the lowest Sun over those 24 hours, to the nearest minute. It is never the clock's midnight, which can be an hour or two away from it. With `at: "22:00"` it is that clock time on the evening of the date (a time before 12:00 is the small hours after it). It returns `{ when, sunAltitude, twilight, dark }`. Where the Sun does not get down to -18 degrees (the midnight Sun, or the white nights of the high latitudes) the darkest moment is still returned, with `dark` false.

```js
import { nightOf } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const zone = { timeZone: "America/Vancouver" };
// the night of 8 March, the day the clocks go forward: solar midnight is 01:23 daylight time, 08:23 UTC
const march = nightOf(vancouver, new Date("2026-03-08T20:00:00Z"), zone);
console.log(new Date(march.when).toISOString(), march.dark); // 2026-03-09T08:23:00.000Z true
// midsummer: the Sun only gets to -17.3 degrees, so the sky is never fully dark
const june = nightOf(vancouver, new Date("2026-06-21T20:00:00Z"), zone);
console.log(june.twilight, june.dark); // astronomical false
// 22:00 by the clock on the evening of 8 March, 05:00 UTC the next day
console.log(new Date(nightOf(vancouver, new Date("2026-03-08T20:00:00Z"), { ...zone, at: "22:00" }).when).toISOString()); // 2026-03-09T05:00:00.000Z
```

`<hoshi-my-sky daylight="night">` and the three buttons of the Tonight page (that moment, that night, stars anyway) use it; both say which time is drawn, in the reader's own zone unless a `timezone` is set.

## The brightest of a season

`brightestOfSeason(season, observer)` lists the brightest stars at least 30 degrees up at 21:00 local mean time on the 15th of the middle month, at the place you pass. Winter is 15 January, spring 15 April, summer 15 July and autumn 15 October. The southern hemisphere uses the same months. Six stars, brightest first, when you leave the count out. Cloud and city lights are not in it. A planet is not in it. `SEASONS` lists the four season names in that order, `["winter", "spring", "summer", "autumn"]`, for a menu or a loop.

## Known cases

Polaris is up every night from the northern middle latitudes and never from the far south (from the equator it sits on the horizon, where the air takes it). Sirius is never up north of latitude 73, and it is not in the list in daylight at any latitude. Both are in the package's tests.

## Limits

The limit is an approximation, good for "will I see Orion", not for the faintest star at the threshold. The Moon is worked out when `moonPenalty` is left out. Its place is the Astronomical Almanac's low-precision series (section D) and its phase angle is Meeus, Astronomical Algorithms, 2nd ed., chapter 48, equation 48.3. The glare is our own estimate: 0 when the Moon is down, otherwise twice the lit fraction of the disc (about 0.5 for a crescent, 2 when it is full and up). Pass `moonPenalty` to use your own. The catalogue stops at magnitude 6.0, so a dark site sees no more than the list holds (the [faint stars](faint-stars.md) go deeper). A planet is not in the list.
