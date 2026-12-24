---
title: A star's size, temperature and portrait
section: how-to
order: 4
description: Calculate a star's temperature, size and brightness, with the uncertainty of each, and draw it from those numbers next to the Sun.
---

[日本語](ja/star-profile.md)

Most pictures of stars are artists' impressions, because only a handful of stars have ever been seen as discs. This package takes a more modest approach: it calculates each star's size and temperature from the catalogue data, says how certain the results are and draws a picture from those numbers, labelled as such. `/profile` calculates the numbers and `/portrait` draws the pictures.

## The numbers

`starProfile` takes a star and returns a `StarProfile` with these figures:

- `temperature`, from a published scale for the star's spectral type and luminosity class, and from its colour;
- `luminosity` and `radius`, in units of the Sun's, from its brightness, distance and temperature (`R = sqrt(L) / T²`);
- `angularDiameterMas`, the size of its disc as seen from Earth, in milliarcseconds (mas);
- `limbDarkening`, how much darker the edge of the disc looks than the centre.

Each figure is an `Estimate`: a `value`, its `error` and the `range` covered by one standard error.

```js
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

for (const name of ["Sirius", "Arcturus", "Betelgeuse", "Deneb"]) {
  const profile = starProfile(starByName(name));
  const { temperature, radius, angularDiameterMas } = profile;
  console.log(`${name}: ${Math.round(temperature.value)} K, ${angularDiameterMas.value.toFixed(1)} mas across`);
  console.log(radius === undefined ? `  radius not known: ${profile.unknown.radius}` : `  radius ${radius.value.toFixed(1)} Suns, from ${radius.range[0].toFixed(1)} to ${radius.range[1].toFixed(1)} (${radius.basis})`);
}
// Sirius: 9506 K, 6.5 mas across
//   radius 1.8 Suns, from 1.7 to 2.0 (parallax)
// Arcturus: 4487 K, 18.4 mas across
//   radius 22.4 Suns, from 19.2 to 26.2 (parallax)
// Betelgeuse: 3710 K, 30.6 mas across
//   radius 553.4 Suns, from 316.6 to 987.3 (parallax)
// Deneb: 9125 K, 1.9 mas across
//   radius not known: no-parallax
```

All 5,080 stars have a temperature, disc size and limb darkening, and about three in four have a radius. Betelgeuse's radius is anywhere from 320 to 990 Suns: its distance, 548 light-years from a published paper, is still only known to about 15%, and the temperature scale adds more uncertainty. If a figure cannot be calculated, it is `undefined` and `unknown` gives the reason, so that your page can say why instead of guessing. The reasons (`Unknown`) are `"no-parallax"`, `"poor-parallax"`, `"implausible-parallax"`, `"no-typical-radius"`, `"no-class"`, `"odd-type"` and `"no-colour-or-type"`.

The disc size does not depend on distance. It comes from the brightness and temperature alone, and it is what an interferometer measures, so every star has one, even where the radius is unknown. Comparing it with measurements is therefore a good test of the whole method, and the results below show how far off it can be.

`temperature.basis` (a `TemperatureBasis`) says how the temperature was found: from the star's `"spectral type"`, its `"colour"` or `"spectral type and colour"`. `radius.basis` (a `RadiusBasis`) is `"parallax"` if the radius was calculated from this star's distance, and `"type"` if the distance is missing or too uncertain, in which case the typical radius for the star's type is used. The demo's panel and the picture say so. `starProfile` accepts any object with the same fields (`ProfileInput`), so you can describe the Sun yourself:

```js
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const sun = starProfile({ magnitude: -26.74, colourIndex: 0.65, spectralType: "G2V", luminosityClass: "V", parallaxMas: 206264806.2, parallaxErrorMas: 1, parallaxSource: "GCTP" });
console.log(sun.radius.value.toFixed(2), Math.round(sun.temperature.value), sun.limbDarkening.toFixed(2));
// 1.00 5770 0.65
```

## Accuracy

The method was checked against 43 stars measured with the CHARA Array interferometer (A, F and G dwarfs and subgiants, Boyajian et al. 2012) and six famous stars with interferometric diameters (sources in `NOTICE.md`):

- **Disc size**: the one-standard-error range includes the measured disc for 33 of the 43 stars, in line with the two in three expected. The spread is 0.94 standard errors. The method comes out 4.7% too small on average and is 7.5% off for a typical star. The worst cases are ψ Draconis (F5IV-V, 19% too small), θ Pegasi (A2Vp, 16% too small) and μ Cassiopeiae (a metal-poor G5V, 14% too small), stars whose type and colour suggest a higher temperature than they have.
- **Radius** from the catalogue's own parallax, for the 37 of the 43 stars whose parallax gives a distance: 31 are within the range. (The Hipparcos parallaxes used in that paper are not used here.)
- **Famous stars**: Sirius A comes out 7% too large (its type, A1, is a little cooler than the star itself), Pollux 8% too large, Arcturus 12% too small (within the range; its radius is 22.4 Suns against a measured 25.4) and Aldebaran 2% too small.
- **Red supergiants**: Betelgeuse comes out 28% too small and Antares 34% too small, both within their wide ranges. The total light output of a cool red supergiant is hard to estimate, because the bolometric correction (the adjustment from visible light to all wavelengths) changes by 0.4 magnitudes for every 100 K. Both stars are about 0.7 magnitudes fainter than the red-supergiant table predicts, with part of their light lost to dust and molecules. Their parallaxes are poor, so their radii are rough estimates. Antares's radius of 386 Suns (range 200 to 790) is based on the 145-parsec distance of the Upper Scorpius association it belongs to. Its measured 37.4 mas disc implies about 580 Suns at that distance, and about 680 at the 170 parsecs usually quoted. Its catalogue parallax alone would give 116 Suns.
- **Fast rotators**: Altair, Regulus and Vega spin fast and are flattened. The disc calculated by this method is between the measured width across the poles and across the equator.

## The portrait

`starPortrait` draws a star from its profile as SVG text: a disc in the colour of its temperature, darkening toward the edge according to its limb darkening, with a generic surface texture showing the size of convection cells typical of its type, and a soft glow. `portraitLook` returns the style chosen (`PortraitLook`):

| Look | Appearance |
|---|---|
| `"supergiant"` | a few huge convection cells |
| `"giant"` | a dozen large cells |
| `"sun-like"` | fine granulation |
| `"red-dwarf"` | finer cells in a deeper red |
| `"hot"` | a smooth disc |
| `"fast-rotator"` | a smooth, flattened disc darkened by the star's spin, only for the stars with a measured shape |

The picture itself says that it is drawn from numbers and that its texture is generic. It is the package's own drawing, not a photograph.

```js
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { portraitLook, starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const profile = starProfile(starByName("Betelgeuse"));
const svg = starPortrait(profile, { name: "Betelgeuse", size: 320, lang: "ja" });
console.log(portraitLook(profile), svg.startsWith("<svg"), svg.includes("写真ではありません"));
// supergiant true true
```

The `PortraitOptions` are `size` in pixels, `lang` (`"en"` or `"ja"`), `name`, `background` (`"space"`, or `"none"` for a transparent picture) and `captions`. A given star is always drawn the same way, because the texture follows a fixed sequence, so a picture rendered on a server matches one rendered in a browser. `starPortrait` returns `undefined` for a star with no temperature.

`starComparison` draws the star next to the Sun at the same scale. A supergiant fills the picture, with the Sun as a dot at its centre and the orbits of Earth, Mars and Jupiter drawn over it where they fit, so you can compare its size with the solar system:

```js
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const betelgeuse = starComparison(starProfile(starByName("Betelgeuse")));
const aldebaran = starComparison(starProfile(starByName("Aldebaran")));
console.log(betelgeuse.includes("Earth's orbit"), aldebaran.includes("Earth's orbit"), aldebaran.includes("times the Sun's radius"));
// true false true
```

## Stars with a measured shape

Altair and Regulus spin so fast that they are flattened, and Vega is seen almost pole-on. Interferometers have measured all three. `starShape` returns the published figures (a `StarShape`) and their source, and `starProfile` includes them in `shape`. The portrait draws Altair and Regulus as ellipses with a cooler, darker equator, and Vega as a round disc that is hotter in the middle. `starShape` returns `undefined` for every other star.

```js
import { starShape } from "@johnmorrisdotca/hoshi-stars/profile";

const altair = starShape(7557);
console.log(altair.kind, altair.equatorialRadius, altair.polarRadius, starShape(2491));
console.log(altair.source);
// oblate 2.029 1.634 undefined
// Monnier et al. 2007, Science 317, 342 (CHARA)
```

## Rotation speed

The Bright Star Catalogue gives a projected rotation speed for about 2,800 of the 5,080 stars: v sin i, the equatorial speed multiplied by the sine of the angle between the spin axis and the line of sight. The true speed is at least this, because the tilt of the axis is unknown. `starRotation` returns it with the catalogue's flags (`upperLimit` if only a limit is given, `uncertain` if the value is marked uncertain), and `starProfile` includes it in `rotation`. It returns `undefined` for a star with no value.

```js
import { starRotation } from "@johnmorrisdotca/hoshi-stars/profile";

const phecda = starRotation(4554);
console.log(phecda.vSinIKmS, phecda.upperLimit, starRotation(2061));
// 168 false undefined
```

## Using it in your page

On a server, in Node:

```js
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison, starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

// A server draws the same picture a browser does: pure, no DOM, no clock. Here Betelgeuse's portrait and its size beside the Sun, to two files.
const profile = starProfile(starByName("Betelgeuse"));
writeFileSync(join(tmpdir(), "betelgeuse-portrait.svg"), starPortrait(profile, { name: "Betelgeuse", size: 320 }));
writeFileSync(join(tmpdir(), "betelgeuse-and-the-sun.svg"), starComparison(profile, { name: "Betelgeuse", size: 360 }));
console.log(`Betelgeuse ${Math.round(profile.radius.value)} Suns across, from ${Math.round(profile.radius.range[0])} to ${Math.round(profile.radius.range[1])}`);
```

In a plain HTML page from a CDN:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A star from jsDelivr</title>
  </head>
  <body>
    <div id="star"></div>
    <script type="module">
      import { starByName } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/index.js";
      import { starProfile } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/profile.js";
      import { starPortrait } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/dist/portrait.js";

      const profile = starProfile(starByName("Arcturus"));
      document.querySelector("#star").innerHTML = starPortrait(profile, { name: "Arcturus", size: 320 });
    </script>
  </body>
</html>
```

In React, the picture is a string, so insert it as markup. The same works in Vue with `v-html` and in Svelte with `{@html}`. In Angular you have to mark the string as trusted HTML, because a plain binding strips the drawing. The demo's "What to embed" writes the code for each of these, for the star you picked.

```tsx
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const svg = starPortrait(starProfile(starByName("Sirius")!), { name: "Sirius", size: 320 }) ?? "";

export function Star() {
  return <div dangerouslySetInnerHTML={{ __html: svg }} />;
}
```

The same picture in Vue:

```vue
<script setup lang="ts">
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const svg = starPortrait(starProfile(starByName("Sirius")!), { name: "Sirius", size: 320 }) ?? "";
</script>

<template>
  <div v-html="svg"></div>
</template>
```

In Svelte:

```svelte
<script lang="ts">
  import { starByName } from "@johnmorrisdotca/hoshi-stars";
  import { starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
  import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

  const svg = starPortrait(starProfile(starByName("Sirius")!), { name: "Sirius", size: 320 }) ?? "";
</script>

<div>{@html svg}</div>
```

In Angular:

```ts no-run
import { Component, inject } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starPortrait } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const drawn = starPortrait(starProfile(starByName("Sirius")!), { name: "Sirius", size: 320 }) ?? "";

@Component({
  selector: "app-star",
  template: `<div [innerHTML]="picture"></div>`,
})
export class StarComponent {
  readonly picture = inject(DomSanitizer).bypassSecurityTrustHtml(drawn);
}
```

You can also use an iframe, with no script of your own. The star embed page reads the Bright Star Catalogue number (`star=2061`), `view=compare` to show the star next to the Sun (the default is the portrait) and `lang=ja`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A star in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/star.html?star=2061&view=compare"
      title="Betelgeuse next to the Sun"
      width="360"
      height="310"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## Sources of the numbers

The temperature scales are published ones: Mamajek's dwarf sequence (Pecaut and Mamajek 2013), van Belle et al.'s giants (2021) and Levesque et al.'s red supergiants (2005). The bolometric correction is Flower's (1996) with Torres's (2010) coefficients, the limb darkening is Claret and Bloemen's (2011) model-atmosphere table and the shapes are from the three CHARA papers. `NOTICE.md` names each table and its terms. No photograph, artist's picture or Wikipedia text is used. ESA's data (Hipparcos, Tycho, Gaia), which would improve the parallaxes the most, is not used at all.
