---
title: The Sun on your birthday
section: how-to
order: 6
description: The demo page that shows which constellation the Sun was really in on a given day, such as a birthday, on a chart around it, with the dates it entered and left, and the 13 constellations its path crosses in a year.
---

[日本語](ja/sun-on-a-birthday.md)

The demo's `birthday.html` answers one question: which constellation was the Sun really in on a given day? Pick a day and it shows the answer, the dates the Sun entered and leaves that constellation, and a chart of the stars around the Sun: the constellation highlighted with its boundary, its neighbours, and the Sun's yearly path among the stars (the ecliptic) as a dotted line. Below the chart are the constellations the Sun passes through that year, each with the date it enters; press one to go to it.

This is astronomy only. The Sun's path crosses 13 constellations, including Ophiuchus, and the time it spends in each does not match the dates of the twelve traditional signs: the boundaries are those the IAU agreed in 1930, and the constellations are different sizes. The page says so and does not discuss signs further.

## Moving and paused

The page opens moving: starting today, the Sun advances one day at a time, four days a second, and the date changes with it, so a year takes about a minute and a half. **Pause** holds it on the day shown, and **Play** continues from there. For a reader whose device asks for reduced motion, it stays still on today, with **Play** ready. Nothing is drawn while the page is off screen or in a hidden tab.

## The address

| Part | What |
|---|---|
| `date=2020-12-01` | stay on that day (year, month, day). Picking a day, pressing one of the year's constellations or pressing **Pause** sets it. |
| `lang=ja` | the page in Japanese |

With no `date`, the page opens moving from today.

## How it is calculated

- The Sun's position uses the low-precision formula in *The Astronomical Almanac* (U.S. Naval Observatory and HM Nautical Almanac Office, section C), good to about 0.01° from 1950 to 2050. The Sun moves that far in about a quarter of an hour.
- The constellation comes from the package's own `constellationAt`, given the Sun's position for that date: it precesses the position to B1875.0 and looks it up in N. G. Roman's table of the IAU boundaries (Delporte, 1930).
- The times of entry and exit are found by repeatedly halving the interval between a time inside and a time outside until it is under a minute.
- A date means noon on that day in the browser's time zone. Near a boundary the date can be one day off.

The times are tested against Guy Ottewell's published table for 2020 ("The Sun entering signs and constellations", universalworkshop.com). Both find the same 13 constellations in the same order. His longitudes of the Sun at those moments agree with ours to 0.015°, but the times differ by up to nine hours, because the points where his boundaries cross the ecliptic are up to 0.33° from those in Roman's table, which hoshi-stars follows and tests against Roman's own positions. So the test requires each time to be within half a day of his.
