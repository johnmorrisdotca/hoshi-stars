---
title: Near stars and their planets
section: how-to
order: 12
description: The 73 star systems within 20 light-years, and the nearest and best-known stars with confirmed planets, with English and Japanese names, positions, distances and the source of every value.
---

[日本語](ja/near-stars.md)

Two imports cover the stars worth travelling to. `@johnmorrisdotca/hoshi-stars/near-stars` has the **73 star systems within 20 light-years**: Alpha Centauri with Proxima, Barnard's Star, Wolf 359, Sirius and the rest. `@johnmorrisdotca/hoshi-stars/exoplanet-hosts` has **80 stars with confirmed planets** that visitors are likely to care about (their "host stars"), with each planet's name and orbital period. They are separate imports (about 6 kB and 9 kB gzipped), so they add nothing to a page that does not use them. Neither uses the DOM or reads the clock.

```js
import { exoplanetHostByName } from "@johnmorrisdotca/hoshi-stars/exoplanet-hosts";
import { nearStarByName, nearStars } from "@johnmorrisdotca/hoshi-stars/near-stars";

const near = nearStars();
console.log(`${near.length} systems within 20 light-years, the nearest ${near[0].name}`);

const barnard = nearStarByName("Barnard's Star");
console.log(`${barnard.name} (${barnard.nameJa}): ${barnard.lightYears.toFixed(2)} light-years, ${barnard.spectralType}`);
console.log(`position from ${barnard.sources.position}, distance from ${barnard.sources.distance}, ${barnard.constellation}`);

const trappist = exoplanetHostByName("TRAPPIST-1");
console.log(`${trappist.name}: ${trappist.planetCount} planets, periods ${trappist.planets.map((p) => p.periodDays.toFixed(2)).join(", ")} days`);
```

That prints:

```text
73 systems within 20 light-years, the nearest Alpha Centauri
Barnard's Star (バーナード星): 5.98 light-years, M5 V
position from 2MASS, distance from GCTP, Oph
TRAPPIST-1: 7 planets, periods 1.51, 2.42, 4.05, 6.10, 9.21, 12.35, 18.77 days
```

## The stars within 20 light-years

`nearStars({ maxLightYears })` returns the systems, nearest first. `nearStarByName(text)` finds one by its name, its Japanese name, its designation or the name of any of its stars, ignoring case and spacing: `Proxima Centauri`, `Rigil Kentaurus`, `Sirius B`, `GJ 699`, `ウォルフ359`.

A system is one star or a group, and its values are those of its **primary** star (the brightest, or the one the table names). A system with companions lists them in `members`, primary first: Alpha Centauri has Rigil Kentaurus, Toliman and Proxima Centauri, each with its own position and distance. `starsAtLeast` is the number of stars in the system, as published for well-known multiple stars (3 for Alpha Centauri, 2 for Sirius and 61 Cygni), or 1 for a star with no known companion. A companion that is in neither Yale table (Sirius B, Procyon B, the brown dwarfs of Epsilon Indi) is a member with a spectral type and a `note`, no position or distance of its own, and `source: "typed"`.

Each `NearStar` has:

- `id`, `name`, `nameJa`, `designation`, `aliases` and `constellation` (`Cen`).
- `rightAscension` and `declination` in degrees at J2000, with `positionErrorArcsec` where it is known.
- `parallaxMas` and `parallaxErrorMas`, and the distance `lightYears` with its `lightYearsError`. Parallax is the small shift in a star's position as the Earth goes round the Sun, and it gives the distance. Every system's distance is known to 10% or better. `NEAR_STAR_LIMIT_LY` (20) is the distance limit of the list.
- `spectralType` and `luminosityClass` (`V` for a dwarf), `magnitude` (V), and `properMotionRaMas` and `properMotionDecMas` (proper motion, the star's movement across the sky).
- `members`, `starsAtLeast` and `flags` (`coarsePosition`: the position is the Yale catalogue's own, good to arc-seconds at best; `ambiguousMatch`: the match to the source is not clear).
- `sources`: where each value comes from: `BSC` (the Yale Bright Star Catalogue), `GCTP` (the Yale General Catalogue of Trigonometric Stellar Parallaxes), `2MASS` (the Two Micron All Sky Survey) or `typed` (a published value typed into the package). The distance comes from `GCTP`, `BSC` or `dynamical` (the orbit of a binary).

**What is missing.** The list has the stars for which a source this package may redistribute gives a distance. In effect it is the nearest stars as measured by 1995, with modern positions. A star discovered or measured since (Teegarden's Star, GJ 1061, Luhman 16, WISE 0855) is not in it, because the catalogues with its distance are the European Space Agency's (Hipparcos, Tycho and Gaia), whose non-commercial licence an MIT package cannot pass on. The distances are therefore a little rougher than modern ones (Proxima is 4.24 light-years here and 4.25 in the literature; Barnard's Star 5.98 and 5.96), and every error is stated. A stated error is the catalogue's formal one, and a parallax of Yale's era can be off by more: 51 Pegasi (Helvetios, a host below) is 56.7 light-years here and about 51 in the literature, about 11% apart.

The 20 light-year limit is applied to the Yale value, so a star that Yale puts just beyond it is left out even if the literature puts it closer: 82 Eridani, which has planets, is 20.4 light-years here (about 19.7 in the literature). Wolf 1055 (GJ 752 A, HD 180617, 19.1 light-years) is in.

**Do not draw the coarse positions as precise.** Eight systems have `flags.coarsePosition` (Lalande 21185, Struve 2398, L 1159-16, G 208-044, L 145-141, CI 20-1046, G 175-034A and L 205-128). Their positions are the Yale catalogue's own, moved from 1900 to 2000, good to several arc-seconds at best and off by more than two arc-minutes at worst (`positionErrorArcsec`). Draw them as marks with a margin of error, not as exact points, and use the other 65 where the position must be exact.

## The stars with planets

`exoplanetHosts({ maxLightYears, minPlanets })` returns the hosts, nearest first. `exoplanetHostByName(text)` finds one by its name, its Japanese name, the NASA Exoplanet Archive's name for it (`eps Eri`) or the name of one of its planets (`TRAPPIST-1 e`).

**How the hosts were chosen.** A host is included if its distance is known to 10% or better and it is one of these:

- a star within 50 light-years (`EXOPLANET_HOST_LIMIT_LY`; 75 hosts), from Proxima Centauri at 4.2 to a G dwarf at 49;
- a star with an IAU proper name beyond that (4 hosts: Errai, Helvetios, Titawin and Hamal);
- TRAPPIST-1, the star with seven Earth-sized planets, whose distance is typed from its discovery papers.

Each `ExoplanetHost` has `name`, `nameJa`, `designation` (with Greek letters, `ε Eri`, the same as in `/near-stars`), `archiveName` (the Archive's `eps Eri`), `aliases` (other spellings that find the host, such as `ヘルヴェティオス`), `constellation`, `rightAscension`, `declination`, `lightYears` with `lightYearsError`, `spectralType`, `magnitude`, `selection` (`near`, `named` or `typed`), `nearStarId` (the id of its system in `/near-stars` where it is within 20 light-years), `planetCount`, `planets` and `sources`. Each planet has `name`, `letter`, `periodDays`, `periodReference` (the paper the period is from), `discoveryYear` and `discoveryMethod`. There are 134 confirmed planets in all; a planet whose confirmation the literature disputes is left out.

**Where the values come from.** The planets come from the NASA Exoplanet Archive, and a page that shows them must show `EXOPLANET_ARCHIVE_ACKNOWLEDGEMENT`, the sentence the Archive asks for. The star's position, distance, spectral type and magnitude do **not** come from the Archive: its position and distance columns are taken from the TESS Input Catalog, which is built on Gaia, and from Hipparcos, whose licence is non-commercial. They come from the same two Yale tables and 2MASS as the near stars, with a source on each value. A host that is not in those tables, such as LHS 1140, is left out until a source this package may redistribute gives its distance. [NOTICE.md](../../NOTICE.md) quotes the licence sentence relied on for each source.
