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

The diagram also leaves out a star when the stated error is as large as the parallax or larger. Its distance then has no upper limit.

## What the page does

- **Click a dot, or press Enter on it, to select a star.** Its card shows the type, colour, brightness, temperature, luminosity, grade and distance, with a link that opens the sky map on that star. Tab to the diagram and use the arrow keys to step through the dots from hottest to coolest, or type in "Find a star by name".
- **Stars** starts with grades A and B. Choose grade A alone, named stars of grades A and B, or all 5,080 stars. The last choice includes less certain distances and counts the stars left out because the axes need more data.
- **The Sun** is drawn as a diamond: it is not a catalogue star but a reference point from the Sun's own figures.
- **The address** stores the axes (`axes=physical`), the filter (`show=a`, `show=named` or `show=all`) and the selected star (`star=2491`, or `star=sun`), so a link opens the same view.

## Two lives

The solid gold line follows a star like the Sun from a young T Tauri star to a white dwarf. The dashed blue line follows a massive star up to the red supergiant stage. Choose a neutron star or a black hole for its ending. The lines join rough examples of each stage. For the planetary nebula, the point shows the hot core. On the temperature axes, the sketch uses the square of the radius in Suns times the fourth power of the temperature divided by 5,772 K.

Play moves the ring along the line and changes the star's colour, size and inner layers. Each step takes the same time on screen. The captions give rough spans in years. With reduced motion, use Previous and Next to see each stage at once. The player compresses the size differences. On the red giant card the small dot shows the Sun at the same scale as Aldebaran, about 44 times as wide.

Choose a catalogue star to open its card and follow the link to the sky map. Other examples open the map directly. T Tauri comes from the nearby stars table. The ring for Sirius B marks the Sirius system, which has a single position in the data. The Crab pulsar lies inside M1, the remains of a supernova. Both links mark the nebula on the map.
