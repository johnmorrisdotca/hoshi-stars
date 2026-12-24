---
title: A star in 3D
section: how-to
order: 4
description: Show a star as a slowly turning 3D ball drawn from its numbers, with limb darkening, colour, its measured shape where there is one and the Sun at the same scale, in the demo or in an iframe.
---

[日本語](ja/star-in-3d.md)

The demo's star panel has three pictures of a selected star: its portrait, the star in 3D, and the star beside the Sun. The 3D star is a slowly turning ball, drawn from the same numbers as the portrait (see [A star's size, temperature and portrait](star-profile.md)). None of it is a photograph.

## What is drawn from numbers, and what is generic

- **The colour** is that of a black body (an ideal glowing object) at the star's surface temperature (`profile.colour`).
- **The darker edge** is limb darkening: near the edge we see higher, cooler gas. It follows the linear law `I(μ) = 1 − u(1 − μ)`, with a coefficient `u` for the star's temperature and surface gravity from Claret and Bloemen (2011, A&A 529, A75), given by `profile.limbDarkening`.
- **The shape.** Altair and Regulus are flattened by their spin, and their axes are tilted as measured by interferometry (`profile.shape`, with the paper named in `source`). Their cooler equators are drawn darker, because the light a surface gives off goes as the fourth power of its temperature. We see Vega almost pole-on, so it looks round. Every other star is drawn as a ball, because its shape is not known well enough.
- **The cells** on a cool star show what stars of its kind look like (a few huge cells on a supergiant, finer ones on a star like the Sun), not this star's actual surface. A note under the picture says so. No cells are known on hot stars, so those are drawn smooth.
- **The size.** A line under the star is as wide as the star as drawn, with a dot beside it for the Sun at the same scale. The radius is given with its range.

The picture makes one turn in 40 seconds, a speed chosen for viewing, not the star's real spin. It turns only while on screen. The Play button in the view controls below stops and starts it, and a reader who prefers reduced motion sees it still, with Play ready. It is drawn with WebGL through the page's one shared renderer. Where WebGL is not available, the flat portrait is shown with a note saying so.

## Seeing it turn

Nothing on a smooth star shows that it is moving, so a guide turns with it: a faint grid of latitude and longitude every 30 degrees, and the spin axis through the poles. The guide starts out on for smooth stars and measured shapes. **Grid and axis** switches it for any star, and a note under the picture says that they are not part of the star.

A line under the picture says how fast the star really spins: the period where a paper gives one (Vega, Regulus), with how many times faster the picture turns; otherwise the Bright Star Catalogue's v sin i, a measure of rotation speed (`profile.rotation`, see [A star's size, temperature and portrait](star-profile.md)); or that no speed has been measured.

## Turning it by hand

Below the star are the family's view controls, and they turn it like a globe: their angle is the rotation about the star's own axis, and their Auto-turn is its spin. Drag to turn it (it keeps spinning from where you let go) or tilt it, use Ctrl and the wheel or a pinch to zoom up to four times, and use the arrow keys to turn and tilt. A double-click, Home or **Fit** returns it to the front.

## The numbers behind it

```js
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";
import { portraitLook } from "@johnmorrisdotca/hoshi-stars/portrait";

// What the 3D picture of Altair is drawn from: the colour, the limb-darkening coefficient, the look of its surface and its measured shape.
const altair = starProfile(starByName("Altair"));
const { shape } = altair;
console.log(altair.colour, altair.limbDarkening.toFixed(2), portraitLook(altair));
console.log((shape.polarRadius / shape.equatorialRadius).toFixed(3), shape.inclinationDegrees, shape.source);
```

The package gives you numbers and SVG, not a 3D engine. To draw your own 3D star, take a sphere in `colour`, scale it by `polarRadius / equatorialRadius` along its axis, tilt it `inclinationDegrees` from the line of sight, turn it `positionAngleDegrees` from north through east and darken it by `1 − u(1 − μ)` (μ is the cosine of the angle between the surface's outward direction and the line of sight). That is all there is to it.

## In your page

The demo's star embed page draws the turning star described by its address: the Bright Star Catalogue number (`star=7557`), `view=3d`, and `lang=ja` for Japanese.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A star in 3D in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/star.html?star=7557&view=3d"
      title="Altair in 3D"
      width="360"
      height="780"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

In the demo, select a star, choose **3D** above its picture, and open **Embed** with "This star's picture". The iframe is the live 3D star. The code for your own page (HTML, a module, React, Vue, Angular or Svelte) draws the portrait, the still image the 3D view is based on. The choice is kept in the demo's address as `pview=3d`.
