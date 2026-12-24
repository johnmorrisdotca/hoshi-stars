---
title: Colour and distance
section: how-to
order: 3
description: Turn a star's colour index into a temperature and a colour to draw, and its parallax into light-years.
---

[日本語](ja/colour-and-distance.md)

## Colour

The catalogue gives each star a B-V colour index: about -0.3 for a hot blue star, 0.65 for the Sun and over 1.5 for a cool red one. `starTemperatureK` converts it to a surface temperature with Ballesteros's formula, and `blackBodyColour` converts a temperature to a colour you can draw. `starColour` does both, and returns white where the catalogue has no index:

```js
import { blackBodyColour, starByName, starColour, starTemperatureK } from "@johnmorrisdotca/hoshi-stars";

console.log(Math.round(starTemperatureK(0.65)), "K for a star like the Sun");
console.log(starColour(starByName("Rigel")), starColour(starByName("Betelgeuse")));
console.log(blackBodyColour(10000));
// 5778 K for a star like the Sun
// #c6d8ff #ffbc83
// #cadaff
```

This approximates the colour a camera would record; it is not a measurement, and it comes out too cool for the hottest stars. How a colour looks also depends on the screen, so draw coloured stars a little larger than white ones, and not on a bright background.

## Distance

`starDistanceLightYears` divides 3,261.56 by the parallax in milliarcseconds. Parallax is the small shift in a star's position as the Earth goes round the Sun. The function returns `undefined` where the catalogue has no parallax, so say that the distance is unknown instead of printing 0:

```js
import { starByName, starDistanceLightYears } from "@johnmorrisdotca/hoshi-stars";

for (const name of ["Sirius", "Vega", "Betelgeuse"]) {
  const light = starDistanceLightYears(starByName(name));
  console.log(name, light === undefined ? "not known" : `${Math.round(light)} light-years`);
}
// Sirius 9 light-years
// Vega 25 light-years
// Betelgeuse 548 light-years
```

A parallax of a few milliarcseconds is only accurate to a few tens of per cent, so the distances of far stars are rough. `starDistance` tells you how rough, with the distance, its error and the nearest and farthest it could be.

```js
import { starByName, starDistance } from "@johnmorrisdotca/hoshi-stars";

for (const name of ["Sirius", "Vega", "Betelgeuse"]) {
  const star = starByName(name);
  const distance = starDistance(star);
  const [near, far] = distance.lightYearsRange;
  console.log(`${name} ${star.spectralType} (${star.luminosityClass}): ${distance.lightYears.toFixed(1)} light-years, from ${near.toFixed(1)} to ${far.toFixed(1)}`);
}
// Sirius A1Vm (V): 8.5 light-years, from 8.5 to 8.6
// Vega A0Va (V): 25.1 light-years, from 24.8 to 25.5
// Betelgeuse M1-2Ia-Iab (Ia): 548.2 light-years, from 479.6 to 639.5
```

The range is one standard error either side of the parallax. Sirius's distance is known to a few hundredths of a light-year; Betelgeuse's could be anywhere from 480 to 640 light-years. A parallax from the Bright Star Catalogue alone (`parallaxSource` `"BSC"` or `"dynamical"`) has no error, so `lightYearsError` and `lightYearsRange` are `undefined`. Where the error is as large as the parallax, the farthest distance is `Infinity`.

For a few supergiants the catalogue parallax is too poor to use as it is. The package then does something else, and explains it in `parallaxNote`. Betelgeuse, Rigel, Polaris and Antares take a distance typed in from a published paper (`parallaxSource` is `"literature"`): Betelgeuse 168 (+27/-15) parsecs (Joyce et al. 2020); Rigel 0.26 kiloparsecs with a range that reaches 0.45 (de Almeida et al. 2022); Polaris the Hubble parallax of its companion (Bond et al. 2018); and Antares the mean distance of the Upper Scorpius association it belongs to, 145 parsecs (de Zeeuw et al. 1999, section 4.2). For Antares the error is the depth of the association: 117 to 189 parsecs, about 473 light-years, with the usually quoted 550 inside the range. Canopus and Mu Cephei keep the Yale parallax, but with its error widened to at least the parallax itself, so their distance is `rough` and has no farthest limit. Canopus has no peer-reviewed distance that does not come from Hipparcos: the interferometry papers on its diameter use the Hipparcos distance, and the 2021 PIONIER paper (Domiciano de Souza et al.) says Gaia has none for so bright a star. For any distance whose `distanceQuality` is `"rough"`, show the range, never the best value alone. The sources are in `NOTICE.md`.

The full spectral type (`spectralType`, `M1-2Ia-Iab` for Betelgeuse) and the luminosity class in it (`luminosityClass`: `Ia`, `Iab`, `Ib` and `I` for supergiants, `II` bright giants, `III` giants, `IV` subgiants, `V` dwarfs, `VI` subdwarfs, `D` white dwarfs) tell a giant from a dwarf of the same colour. `luminosityClass(type)` reads the class from any spectral type string.
