---
title: How accurate is the sky?
section: explanation
order: 35
description: Compare the sky over two cities, follow the seasons and check a star or planet for yourself.
---

[日本語](ja/sky-accuracy.md)

## Compare two cities

Both charts start at 10 pm local time on 1 July 2026. Choose **Same moment** to keep the left clock fixed and see what the other city sees then. Drag the date through the year or move the time into daylight. Each caption gives the Sun's height, the number of stars and, when named, the brightest star's height above the horizon.

## Why is east on the left?

Imagine the stars on a great sphere around you. You're looking up from inside this celestial sphere. The centre of each chart is straight overhead and the rim is your horizon. Hold the chart overhead with its top pointing north. As you look up at it, east is on your left. The sky turns around the celestial pole as Earth spins. That pole is usually away from the centre of the chart.

## Why do two places look so similar?

Stars are so far away that a trip between cities barely changes the direction to any one of them. Your latitude changes how the sky tilts. Your longitude and the time change which part faces you.

**New York and Washington, DC** share a clock. Their longitudes differ by 3.0° and their latitudes by 1.8°. Switching between the two ways of comparing them leaves both clocks alone.

**Sydney and Perth** are 35.35° apart in longitude. At the same moment, the sky has turned that much farther in Sydney. At 10 pm in both cities in July, Perth has had two more hours to catch up. Earth turns 30.1° in those two hours, leaving just 5.3° between the skies.

Try 1 January. Sydney is on summer time, so when it is 10 pm there, Perth reads 7 pm. Switching to the same moment turns Perth's sky back 45.1°. A rough estimate of 48° would mean about 3 hours 12 minutes of rotation. The charts use the actual clock difference and Earth's turn relative to the stars.

## Why can two months look alike?

As Earth travels around the Sun, a star crosses the meridian about four minutes earlier each night. At the same clock time the sky turns about 1° a day, or 30° in a month. Much of the sky still overlaps. After three months the turn is about 90°. Watch a constellation move west as you drag the date. A change to summer time adds a one-hour jump to the clock.

## Can the same date and place look different?

Check the hour first. A star rises in the east and moves west as the night passes. Even at the same hour, leap years shift the date a little relative to Earth's orbit. The Moon and planets move among the stars from year to year.

The stars move too. Arcturus changes its declination by nearly two arcseconds a year, about 200 arcseconds in a century. The charts apply each star's recorded motion and allow for the slow change in the direction of Earth's axis, called precession.

## What changes in the southern hemisphere?

Look for the Southern Cross in the Australian charts. Polaris stays below the horizon there. In the US pair, Polaris is near the north celestial pole. Facing the north pole, stars turn anticlockwise around it. Facing the south pole, they turn clockwise. Some stars near the pole stay above the horizon all night.

## Was it daytime?

Look at the light and the Sun's height under each chart. The yellow disc marks the Sun by day. Daylight begins when its upper edge comes into view, with the centre about 0.83° below the horizon. The stars fade through twilight and disappear in daylight. The [sky for one place](my-sky.md) also lets you choose the darkest part of the night.

## Why can't I see all those stars from a city?

Choose **City** and compare the counts. A smaller magnitude means a brighter star. The limits are rough guides for a clear night, based on the Bortle scale.

| Sky | Bortle classes | Faintest magnitude |
| --- | --- | --- |
| City | 8–9 | 4 |
| Suburb | 6–7 | 5 |
| Country | 4–5 | 6 |
| Dark site | 2–3 | 6.5 |

The catalogue stops at magnitude 6.0. Moonlight, twilight and the extra air you look through near the horizon can hide more stars. A line between two stars disappears when either end fades from view. See [what you can see tonight](tonight.md).

## Where are the planets?

Green dots mark Mercury, Venus, Mars, Jupiter and Saturn whenever they are above the horizon. Their names appear below the chart. A planet can be up in daylight and still be lost in the glare. Move the time to see it rise or set. For a chart of your own, you can [supply the positions of planets and the Moon](sky-chart-bodies.md).

## Why does my phone show a different sky?

Compare the location, date and **time actually drawn**. A map set to 10 pm, a phone showing now and a chart set to the darkest hour can all show different skies. Check the city's time zone and its offset from UTC on that date. For an old date, check the daylight saving rules then in force. Your device may have incomplete records. An hour's difference turns the sky about 15°.

Check the direction and the view too. A phone may show only the part of the sky you're facing. Air bends light upwards in the apparent sky, lifting a star near the horizon by about half a degree. These charts use geometric star positions. Turn off atmospheric refraction for a closer comparison.

## How precise are the stars?

The Yale Bright Star Catalogue records declination to **one arcsecond**, or 1/3,600 of a degree. It gives right ascension to 0.1 second of time, equivalent to 1.5 arcseconds at the celestial equator. These are the smallest steps in the record. The catalogue gives no error for each position. See [how well a star is known](accuracy.md).

The tests compare eight bright stars with published J2000 positions, within 1.6 arcseconds in right ascension and 1.1 in declination. They also check proper motion, precession and the conversion to altitude and azimuth. For the sky above you, expect about **one arcminute** of precision. The calculation leaves out small effects such as the yearly shift caused by Earth's motion through space.

## How precise are the planets?

These charts use JPL's approximate orbits for 1800–2050, accurate to a few arcminutes. The tests compare all five planets with a separate VSOP87 calculation for 12 November 2026 at 00:00 UTC. Each coordinate must agree within 0.2°.

The [Wakusei planets accuracy guide](https://johnmorrisdotca.github.io/wakusei-planets/docs/guides/accuracy.html) compares its default calculations with JPL Horizons on 60 dates from 1800 to 2200. The largest differences in direction **from the Sun** were 2.8 arcseconds for Jupiter and 4.4 for Saturn. Those figures describe that comparison.

## How can I check for myself?

1. Choose Sydney, 1 January 2026, 22:00. In Stellarium set the location to 33.87° south, 151.21° east and the time to 11:00 UTC. Turn off the atmosphere and select Sirius. It should be about 12° north of east and 47° up. Compare its altitude with the caption.
2. In [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) request an observer table for Jupiter from Earth's centre at 00:00 UTC on 12 November 2026. Choose astrometric right ascension and declination in ICRF, in degrees. Compare with the test's J2000 reference of 147.66° and +13.83°. The apparent coordinates of the date use a different reference frame.

## Where do the data come from?

The 5,080 stars come from the Yale Bright Star Catalogue by D. Hoffleit and W. H. Warren Jr. Its documentation calls it public domain and asks for credit. That statement is informal. The constellation lines were drawn for this package. The code is MIT licensed. See [data and licences](data-and-licences.md) for the sources and terms.
