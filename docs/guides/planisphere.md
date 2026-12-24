---
title: A digital planisphere
section: how-to
order: 15
description: "A star wheel on screen: drag the disc or pick a date and time, and the horizon window for your latitude shows what is up. Covers the rings, the geometry, the address and the limits."
---

[日本語](ja/planisphere.md)

The [Planisphere page](https://johnmorrisdotca.github.io/hoshi-stars/planisphere.html) is the [printable star wheel](printable-sheets.md) (`starWheelDisc`) turning under a plate whose window shows the horizon at your latitude. Drag the wheel, press the arrow keys, or pick a date and a time, and the window shows the stars above your horizon. A list beside it names the stars in the window.

## What is on the wheel

From the centre out: the stars to magnitude 5 around the pole (the north celestial pole, or the south one on a southern wheel), the constellation figures, the equator and the ecliptic (the Sun's yearly path) as dashed lines, then three rings.

| Ring | What it is | Spacing |
|---|---|---|
| Months | Each month and the 1st, 10th and 20th of it, placed where the Sun is on that day. | Uneven: the Sun is slower in July than in January, so a day is not always the same angle. |
| Sky's hours | Right ascension, 0 to 23, on the disc. | Even: 15 degrees an hour. |
| Clock | The hours of the day, on the plate, with 12 at the top and later hours in the direction the stars set. | Even: 15 degrees an hour. |

The window is a circle on the same chart, with radius `k / sin(latitude)` and centre `k / tan(latitude)` from the pole, where `k` is the chart's scale. That circle is the horizon, because a stereographic projection keeps circles round. N, E, S and W are written around its edge. The window is the sky as you face north on the north wheel (south on the south wheel), so east is on the right on the north wheel and on the left on the south one, as on the printed wheel. The wheel works for latitudes 20 to 70 degrees north or south; a place nearer the equator is drawn as 20.

## What turning does

The disc turns with local sidereal time (the sky's own clock): by minus that angle in the north and plus it in the south. The time you enter is **solar time where you are** (local mean solar time; a sundial can differ from it by up to about 16 minutes during the year), treated as if you were on the Greenwich meridian, so the page needs no time zone or longitude. It is not your time zone's clock time, and the page says so beside the time boxes. **Now** sets the dial to your device's own date and time as displayed, so the window can differ from the real sky by up to about an hour because of your time zone and daylight saving time. The page starts at 21:00 on today's date. The date and time boxes, the buttons for an hour earlier and later, dragging and the arrow keys all change that one moment, and the wheel is drawn from it.

- Dragging turns the wheel with your hand. In the north the sky turns counterclockwise around the pole, so turning clockwise goes back in time; in the south it is the other way round.
- An arrow key turns the disc by 15 minutes of the sky's rotation (about 3.75 degrees), or an hour with Shift, and Page Up and Page Down move the date by a day. Right and Up turn it clockwise, Left and Down counterclockwise.
- The address stores `hemi` (`n` or `s`), `lat`, `date` and `time`, for example `?hemi=s&lat=34&date=2026-12-21&time=21:00`. Your own location is not used.

## Does the window match the sky?

A star is in the window exactly when `horizontal()` puts it above the horizon. The tests check this three ways: against the printed plate's window and the printed disc's star positions; against `horizontal()` for every star to magnitude 4.5 at eleven latitudes (north and south, 20 to 70) and twelve times of night; and in the browser, by comparing where each star is on screen with the window's circle. The disc is drawn for J2000, not the current date (26 years of precession, the slow wobble of the Earth's axis, move a star by up to about 0.4 degrees), so a star within a degree of the horizon may be on either side. The tests leave those out and say so (two degrees in the browser, where positions are read from the screen).

## Limits

- The window is the geometric horizon: no refraction, and no hills.
- It shows the stars that are above the horizon, not the ones you can see: the Sun, the Moon and the darkness of the sky are not considered (see [what you can see tonight](tonight.md) for that).
- The month ring places each date by the Sun's position in 2026. In another year it is at most a day off, as on a printed wheel.
- The list names the stars brighter than magnitude 2.5 that have a name in the Yale Bright Star Catalogue data.
