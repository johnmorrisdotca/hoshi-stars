---
title: Data and licences
section: explanation
order: 20
description: Where each part of the data comes from, what each licence allows an MIT package to redistribute, and what is deliberately left out.
---

[日本語](ja/data-and-licences.md)

The code is MIT. Data is included only if its licence allows an MIT package to redistribute it. `NOTICE.md` in the repository names every source, quotes the sentence relied on and gives the date it was read; this page is the short version.

| Part | Source | Terms |
|---|---|---|
| The 5,080 stars | The Yale Bright Star Catalogue (Hoffleit and Warren 1991), from NASA HEASARC | The catalogue calls itself public domain and asks for credit, which `NOTICE.md` gives. There is no formal licence text, so this is informal. |
| Star names | The IAU Working Group on Star Names | A list of facts. |
| The 88 constellations, in English and Japanese | The IAU list; the National Astronomical Observatory of Japan | Names are facts, typed from published lists. No Wikipedia text. |
| Constellation boundaries | N. G. Roman (1987) from E. Delporte (1930), VizieR VI/42 | No licence stated; kept with credit and removed on request. A list of facts (Delporte's 1930 boundaries, re-sorted by Roman). Read through VizieR: see below. |
| Constellation lines | Ours | Decided from the star data; no figure is copied from a book, atlas or program. |
| Sky cultures | Wikidata (CC0) for the Chinese asterisms; the Taiwan National Academy for Educational Research's astronomy terms for the Chinese names of the 88; a few pages on traditional Japanese star names | Facts (which star carries which name), read with credit; the lines are ours. Stellarium's sky-culture files (GPL, CC BY-SA) are not used. |
| Messier, NGC and IC objects | Wikidata (CC0), checked against NASA/IPAC NED | CC0; positions corrected from NED where they disagree. |
| The Milky Way's brightness | SAO star counts (NASA HEASARC), the IRAS 100 micron dust map and COBE DIRBE (NASA), and a bulge of our own figures | The SAO catalogue states no licence: used with credit and removed on request. The two infrared maps are NASA mission data (public domain). No picture of the sky is read or traced. |
| Projections, sidereal time, refraction | Snyder's *Map Projections* and Meeus's *Astronomical Algorithms* | Formulas; no book text or library code. |

## Read through the CDS VizieR service

The Yale General Catalogue of Trigonometric Stellar Parallaxes (CDS I/238A), Roman's boundary table (VI/42) and the Third Reference Catalogue of Bright Galaxies (VII/155) were read through VizieR, the catalogue service of the Centre de Données astronomiques de Strasbourg (CDS). The CDS said on 2026-11-12 that VizieR's redistribution terms are set catalogue by catalogue, that the original producers' terms come first, and that any reuse, software included, must cite both the service and the original authors. None of the three ReadMes assigns a licence (RC3's asks for an acknowledgement of the catalogue and its authors), and the values used are facts, so they are used with both credits. This package makes use of data from the VizieR catalogue access tool, CDS, Strasbourg, France (https://doi.org/10.26093/cds/vizier). The original description of the VizieR service was published in F. Ochsenbein, P. Bauer and J. Marcout (2000), "The VizieR database of astronomical catalogues", Astronomy and Astrophysics Supplement Series 143, 23 (https://doi.org/10.1051/aas:2000169). Nothing is taken from SIMBAD or from Aladin's HiPS tiles, which are share-alike (ODbL). The full wording is in `NOTICE.md`.

## Values from NED, and a switch to leave them out

Three kinds of value come from NASA/IPAC NED: the positions of 545 Messier, NGC and IC objects, the shapes of 2,799 galaxies, and the positions of 217 supermassive black holes (taken from the host galaxy). The three data build scripts, `scripts/make-deep-sky-data.py`, `scripts/make-deep-sky-shapes.py` and `scripts/make-black-hole-data.py`, each accept `--no-ned`. They then write data with no NED values, using the other source instead: Wikidata's positions, RC3's shapes alone, and Wikidata's positions for the black holes' host galaxies. The published data is not built this way. With the switch, 35 of the 545 positions are off by a degree or more (Wikidata's value is wrong), 2,799 galaxies lose their shape and are drawn with the dotted symbol, and 47 black holes whose host is not an NGC, IC or Messier object have no position and are left out (301 black holes become 254). `NOTICE.md` has the counts and the sources.

## Deliberately left out

- **ESA's Hipparcos, Tycho and Gaia** are CC BY-NC 3.0 IGO: non-commercial, a restriction an MIT package cannot pass on.
- **HYG, AT-HYG and OpenNGC** are CC BY-SA, which would put a share-alike condition on this package's data.
- **Stellarium's sky-culture files** are GPL, and **d3-celestial's data** has no stated licence. That is why the constellation figures here are our own.

Stars fainter than 6.0 are not in the main import; the [faint stars](faint-stars.md) are a separate one, from UCAC4.

## How the numbers are checked

Tests check each count and each well-known value: 15, 50, 174, 518, 1,630 and 5,080 stars to magnitudes 1 to 6; every bright star is in the constellation the catalogue names, according to the boundaries; the stars of every constellation line are in that constellation; and a Messier, NGC or IC position is NED's wherever Wikidata's was more than an arc-minute away. The package is not published if a test fails.
