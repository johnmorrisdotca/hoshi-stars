---
title: What you can see tonight
section: how-to
order: 14
description: "The stars you can see from a place at a given time, allowing for the Sun, the darkness of the sky and the air: visibleStars, twilight, airmass and how easy each star is to see."
---

[日本語](ja/tonight.md)

`@johnmorrisdotca/hoshi-stars/tonight` answers "what can I see from here, now?" It builds on `horizontal` (altitude and azimuth, described in [Your sky](tour-sky.md#your-sky-and-the-sky-from-another-planet)) and adds the three things that decide whether you see a star: the Sun, the brightness of the sky itself and the air. It does not use the DOM or read the clock (you pass in the time), and it is a separate import, so it adds nothing to a page that does not use it. The [Tonight page of the demo](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html) is this function with a place picker.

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

## What decides whether a star is listed

A star is listed when all of these are true:

1. **It is above the horizon** (`sky.minAltitude`, default 0 degrees).
2. **The sky is dark enough.** The Sun's altitude gives the twilight: `day`, `civil` (down to -6 degrees), `nautical` (-12), `astronomical` (-18) or `night`. The faintest magnitude visible at each (magnitude measures brightness, and a larger number is fainter) follows a rough curve of our own, not a measurement: about -5 in the day, 1.5 at the end of civil twilight, 4.5 at the end of nautical, and the site's own limit from about -15.
3. **It is brighter than the site's limit.** `sky.limit` is the faintest magnitude visible at the zenith: `"city"` (4), `"suburb"` (5), `"rural"` (6, the default), `"dark"` (6.5) or a number. These are our own round figures, close to the limits of classes 8 to 9, 6 to 7, 4 to 5 and 2 to 3 of the Bortle dark-sky scale. `sky.moonPenalty` lowers the limit by the magnitudes you give for the Moon's glare.
4. **The air does not dim it too much.** The airmass, the amount of air you look through, follows Kasten and Young (1989): 1 at the zenith, 2 at 30 degrees, about 38 at the horizon. A star loses `0.2 x (airmass - 1)` magnitudes (`sky.extinction` is the 0.2, right for a clear low site; use 0.3 to 0.4 in haze). The zenith's airmass is already part of the site's limit. A star 3 degrees up is about 3 magnitudes fainter than it would be overhead.

Each star in `stars` (brightest first) has its `altitude`, `azimuth` (from north through east), `airmass`, `apparentMagnitude` and `ease`: `"easy"` (a magnitude or more brighter than the limit), `"needs dark adaptation"` (within a magnitude of it: allow twenty minutes without any light) or, with `sky.all: true`, `"not tonight"`.

The parts are exported too: `sunPosition(when)`, `sunAltitude(observer, when)`, `twilightOf(altitude)`, `airmass(altitude)`, `nightOf(observer, when, options)` and `SKY_LIMITS`. The Sun's position uses the Astronomical Almanac's low-precision formula, good to 0.01 degree from 1950 to 2050.

`moonGlare(observer, when)` is the Moon's glare in magnitudes, which `visibleStars` uses when you pass no `moonPenalty`: 0 when the Moon is down, otherwise twice its lit fraction (our own estimate). `starsBelowHorizon({ observer, when, magnitude })` lists the stars just below the horizon, so you can draw them dimmed outside a chart's circle. None of them can be seen.

## A night, not a moment

`nightOf(observer, when, { at, timeZone })` chooses the time that represents the night of a date. That night runs from local noon on the date to local noon the next day. The date is read in `timeZone` (an IANA name; the device's time zone if omitted), so daylight saving time is handled. With `at: "darkest"` (the default) the time is solar midnight, found to the nearest minute by searching those 24 hours for the lowest Sun. It is not 00:00 on the clock, which can be an hour or two away. With `at: "22:00"` it is that clock time on the evening of the date (a time before 12:00 means the early hours of the next morning). It returns `{ when, sunAltitude, twilight, dark }`. Where the Sun never gets down to -18 degrees (the midnight Sun, or the white nights of high latitudes), you still get the darkest moment, with `dark` false.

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

On the Tonight page, **That moment** shows the chosen time. By day, faint dots mark the stars and the list of visible stars is empty. **That night** uses `nightOf` to find solar midnight by day. After sunset it keeps the chosen time if the sky gets dark that night. If the sky stays light all night, it shows the darkest moment and says so. Before dawn it uses the night that began the previous evening. **Show stars anyway** draws the chosen time without sunlight. `<hoshi-my-sky>` offers the same choices through `daylight`. Both charts show the time drawn in the device’s time zone unless you set `timezone` on the element.

## The brightest stars of a season

`brightestOfSeason(season, observer)` lists the brightest stars at least 30 degrees up at 21:00 local mean time on the 15th of the season's middle month, at the place you pass: 15 January for winter, 15 April for spring, 15 July for summer and 15 October for autumn. The southern hemisphere uses the same months. It returns six stars, brightest first, unless you ask for another number. It does not allow for cloud or city lights, and it does not include planets. `SEASONS` lists the four season names in that order, `["winter", "spring", "summer", "autumn"]`, for a menu or a loop.

## Examples that are tested

Polaris is up every night from northern middle latitudes and never from the far south (from the equator it sits on the horizon, where the air hides it). Sirius is never up north of latitude 73, and it is not listed in daylight at any latitude. The package's tests check both.

## Meteor showers

Choose **Meteor showers** in Tonight or My sky. The rings mark the radiants, the points the meteors seem to come from. The counts cover the whole sky. **Play streaks** shows one example straight away and then uses the estimated interval between meteors. The paths are an illustration, not a forecast. In My sky, the view turns to the strongest shower's radiant when it is above the horizon. Showers with fewer than one meteor an hour are left out.

```ts
import { METEOR_SHOWERS, meteorRadiant, meteorRates, type MeteorRate, type MeteorStream } from "@johnmorrisdotca/hoshi-stars/meteors";

const place = { latitude: 49.28, longitude: -123.12 };
const when = Date.UTC(2026, 7, 13, 10);
const shower: MeteorStream = METEOR_SHOWERS.find((s) => s.code === "PER")!;
console.log(shower.parent, meteorRadiant(shower, when));
const rates: MeteorRate[] = meteorRates(place, when, "dark");
for (const rate of rates) console.log(rate.shower.name, rate.perHour.toFixed(1));
```

The 13 showers use the [IMO 2026 calendar](https://www.imo.net/files/meteor-shower/cal2026.pdf) and [IAU Meteor Data Center](https://www.ta3.sk/IAUC22DB/MDC2022/) solutions. See [the source notes](../../NOTICE.md). The dates are UTC for 2026. In other years the season follows the same stretch of Earth's orbit. `meteorRadiant` gives J2000 coordinates in degrees, allowing for daily drift, or `null` outside the season.

The zenithal hourly rate (ZHR) assumes a radiant overhead and a limiting magnitude of 6.5. We estimate how it falls off by squaring the fraction of the orbital arc left to the edge of the season, measured from the peak. We multiply by the sine of the radiant's altitude and by the population index raised to the power of the limiting magnitude minus 6.5. The site defaults to rural. Twilight and the Moon dim the sky as for the stars above.

The estimates include active showers with a zero count by day or below the horizon. They omit sporadic meteors and outbursts. Actual rates can vary widely, especially for the Draconids and Leonids.

## Limits

The limit is an approximation: good for "will I see Orion?", not for deciding about the faintest star at the threshold. The Moon is calculated when `moonPenalty` is omitted. Its position comes from the Astronomical Almanac's low-precision series (section D) and its phase angle from Meeus, *Astronomical Algorithms*, 2nd ed., chapter 48, equation 48.3. The glare is our own estimate: 0 when the Moon is down, otherwise twice the lit fraction of the disc (about 0.5 for a crescent, 2 when it is full and up). Pass `moonPenalty` to use your own. The catalogue stops at magnitude 6.0, so a dark site shows nothing fainter (the [faint stars](faint-stars.md) go deeper). Planets are not listed.
