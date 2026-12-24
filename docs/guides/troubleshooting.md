---
title: Troubleshooting and FAQ
section: troubleshooting
order: 30
description: Fixes for an empty or upside-down chart, a line across the whole chart, a missing star, a constellation that does not look as it does in your book, and other problems.
---

[日本語](ja/troubleshooting.md)

## The chart is empty

`project` returns `undefined` for a point on the far side, and with `orthographic` and `gnomonic` the far side is half the sky. Check the centre: the stars you want must be within 90 degrees of it. If `scale` is too small, every star lands in the middle; if it is too large, the stars are off the page. For `stereographic`, a scale of about a quarter of the shorter side shows a hemisphere.

## The chart is upside down or mirrored

This is on purpose: you see the sky as you do looking up, with north up and east to the left. For the map convention, pass `mirror: true`. Also, `y` on an SVG or screen runs down while the chart's `y` runs up, so draw at `centreY - at.y`.

## A line runs across the whole chart

On the three whole-sky projections the chart has a seam at its edge. A segment from a star on one side to a star on the other becomes a long line across the chart. Skip any segment whose ends are more than half the chart apart. A boundary ring that crosses 0 h has the same problem: lift the pen between two points that land far apart.

## `starByName("sirius")` works but `starByName("alpha Canis Majoris")` does not

A name must be a common name (`Sirius`) or a designation as the package writes it (`α CMa`), in any case. Spelled-out Greek letters and Latin genitives are not recognised. To find the stars of a constellation, use `starsIn`.

## A star I can see is not in the table

The table has the stars of magnitude 6.0 and brighter (a smaller number is brighter). Fainter stars are not in it, and the package never invents one. The [faint stars](faint-stars.md) go to magnitude 12.

## A constellation does not look as it does in my book

The lines are our own. A figure only joins stars inside its constellation, so a shape that crosses a boundary (the Great Square of Pegasus) is left open. You can draw your own lines between stars: find them with `starByHr` and `starByName`.

## The star names are in English letters on the Japanese page

Named stars have a Japanese name in katakana in `nameJa` (`シリウス`), so use that on a Japanese page. `name` is the IAU's English spelling.

## `RangeError: ... declination must be between -90 and 90`

The projections check their arguments. A declination outside -90 to 90, or a scale of 0 or less, throws a `RangeError`, and a value that is not a number throws a `TypeError`. Both name the argument.

## The chart is slow with many stars

Every star is one SVG element. 1,600 stars (magnitude 5) draw in a few milliseconds; all 5,080 are fine on a desktop computer and slower on an old phone. Draw to a canvas instead, or lower the magnitude limit as the chart gets smaller.
