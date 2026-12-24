---
title: The colour and brightness of the stars (the Hertzsprung-Russell diagram)
section: how-to
order: 15
description: "Plot the stars by colour and brightness, or by temperature and luminosity, with absoluteMagnitude and starProfile, and see the demo's life-of-a-star page."
---

[日本語](ja/hr-diagram.md)

A Hertzsprung-Russell diagram plots every star by how hot it is (across, hot on the left) and how bright it really is (up). Most stars fall in a band called the main sequence, where a star like the Sun spends most of its life; giants and supergiants are above it and white dwarfs below. The demo's [life of a star page](https://johnmorrisdotca.github.io/hoshi-stars/life.html) draws the diagram for the catalogue stars with accuracy grade A or B (about 500 of the 5,080, those with a distance good enough to trust; see [accuracy](accuracy.md)). It offers two pairs of axes for the same picture:

- **Colour and brightness:** the catalogue's B-V colour index across, and the **absolute magnitude** up (how bright the star would look from 10 parsecs; a smaller number is brighter). `absoluteMagnitude(star)` calculates it from the magnitude and the parallax (the small shift in a star's position as the Earth goes round the Sun, which gives its distance).
- **Temperature and luminosity:** the temperature in kelvins across and the luminosity (in multiples of the Sun's) up, from [`starProfile`](star-profile.md), which uses a temperature scale for the spectral type and a bolometric correction. Each result comes with its uncertainty.

```js
import { absoluteMagnitude, starByName } from "@johnmorrisdotca/hoshi-stars";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

for (const name of ["Sirius", "Aldebaran", "Betelgeuse"]) {
  const star = starByName(name);
  const profile = starProfile(star);
  console.log(`${name}: B-V ${star.colourIndex}, absolute magnitude ${absoluteMagnitude(star).toFixed(1)}, ${Math.round(profile.temperature.value / 100) * 100} K, ${Math.round(profile.luminosity.value)} suns`);
}
```

The output is:

```text
Sirius: B-V 0, absolute magnitude 1.4, 9500 K, 24 suns
Aldebaran: B-V 1.54, absolute magnitude -0.7, 3900 K, 403 suns
Betelgeuse: B-V 1.85, absolute magnitude -5.6, 3700 K, 52266 suns
```

## What the numbers are

`absoluteMagnitude` is `V + 5 + 5 log10(parallax in arc-seconds)`. A star with no parallax has none (`undefined`) and is left out, never guessed. Distances are the package's own: from the Yale parallax catalogue, the Bright Star Catalogue's parallax or a published paper (see `NOTICE.md`); no Hipparcos or Gaia values are used. Neither view corrects for dimming by interstellar dust, so a distant star appears a little too faint and too red. The Bright Star Catalogue gives its parallaxes to a whole milliarcsecond, so the diagram leaves out a star whose parallax from that source is under 2.5 mas (rounding alone would be an error of over 20%).

## What the page does

- **Click a dot, or press Enter on it, to select a star.** Its card shows the type, colour, brightness, temperature, luminosity, grade and distance, with a link that opens the sky map on that star. Tab to the diagram and use the arrow keys to step through the dots from hottest to coolest, or type in "Find a star by name".
- **Stars** chooses the graded set (A and B), grade A only, or only the named stars. A star with no colour or no usable distance in the catalogue has no place on the diagram, and its card says which is missing.
- **The Sun** is drawn as a diamond: it is not a catalogue star but a reference point from the Sun's own figures.
- **The address** stores the axes (`axes=physical`), the filter (`show=a` or `show=named`) and the selected star (`star=2491`, or `star=sun`), so a link opens the same view.
- **Two lives** lists the stages of a star like the Sun (nebula, young T Tauri star, main sequence, subgiant, red giant, planetary nebula, white dwarf) and of a massive star (red supergiant, supernova remnant, neutron star), each with an example from our data: Alpha Centauri A or the Sun, Aldebaran, Betelgeuse, M57 and M1. Choosing a star opens its card; choosing any other object opens it on the sky map. Our data has no separate entry for T Tauri or Sirius B, and the page says so.

## What it does not do yet

It does not draw the path a star takes across the diagram or show how long it spends at each stage. The package has stars as they are now, not how a star changes, and it uses no figures from elsewhere: Hipparcos and Gaia data and stellar-evolution tracks are under licences an MIT package cannot pass on, or are not ours to copy. Tracks and an animation will come when there is data we may publish.
