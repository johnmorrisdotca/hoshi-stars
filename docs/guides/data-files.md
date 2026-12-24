---
title: Data files
section: how-to
order: 30
description: Download the tables as CSV or Parquet and use them in other languages.
---

[日本語](ja/data-files.md)


Download `hoshi-stars-data-v<version>.zip`, or individual files, from a GitHub release. Each table comes as a UTF-8 CSV file, a Parquet file and a `<table>.schema.json`. `SHA256SUMS` has SHA-256 hashes, and `LICENCE-DATA.md` has the full credits and source terms. The package's code is MIT; the data keeps each source's own terms. The notices for the Yale GCTP and Roman's boundaries say that no licence is stated, which is not the same as permission. Read `LICENCE-DATA.md` before you redistribute anything.

| Table | Contents |
| --- | --- |
| `stars` | HR number, English and Japanese names, designation, constellation, J2000 coordinates, magnitude, colour index, spectral class, whole spectral type and luminosity class, proper motion, and parallax with its error and source. |
| `nearby-stars` | GCTP and other identifiers, names, J2000 coordinates and source, position error, parallax and error, distance and error, proper motion, magnitude, spectral type, luminosity class and quality flags. |
| `constellations` | IAU abbreviation, Latin name and genitive, English name, Japanese name and reading. |
| `constellation-facts` | Abbreviation, what the name means (English and Japanese), hemisphere, best month, origin, designer and year, how easy it is to find, asterisms and meteor showers. |
| `constellation-lines` | Constellation abbreviation, chain and position (both one-based), and HR number. Join successive positions in each chain. |
| `boundaries` | Roman table order, lower and upper right ascension in hours, lower declination in degrees and constellation abbreviation; frame B1875. |
| `messier`, `ngc-ic` | Catalogue identifiers and aliases, name, type, constellation, J2000 coordinates, visual magnitude and angular size. |
| `star-names` | HR number and English and Japanese names. |

In `stars`, `nearby-stars`, `messier` and `ngc-ic`, `tags` is a JSON array of sorted type IDs, including the broader types.

The zip also has the 88 constellation pictures as SVG, in `thumbnails/svg/light/` and `thumbnails/svg/dark/`, named by abbreviation ([pictures](constellation-pictures.md)).

The schema gives every column's type, unit, meaning and source. Positions are in degrees unless the schema says otherwise; proper motion is in milliarcseconds per year. CSV uses `\N` for a missing value, which is not the same as zero. The `aliases` and `otherIds` fields are JSON arrays encoded as strings. When you use distances, keep the nearby stars' uncertainties and flags with them.

The examples below in other languages are **untested**. Run them in the folder with the downloaded files.

Python with pandas:

```text
import pandas as pd
stars = pd.read_csv("stars.csv", na_values=[r"\N"])
nearby = pd.read_parquet("nearby-stars.parquet")
```

Python with polars:

```text
import polars as pl
stars = pl.read_csv("stars.csv", null_values=r"\N")
nearby = pl.read_parquet("nearby-stars.parquet")
```

R with arrow:

```text
library(arrow)
stars <- read_parquet("stars.parquet")
```

Rust with the Apache Arrow `parquet` crate and its `arrow` feature:

```text
use std::fs::File;
use parquet::arrow::arrow_reader::ParquetRecordBatchReaderBuilder;
let file = File::open("stars.parquet").unwrap();
let batches = ParquetRecordBatchReaderBuilder::try_new(file).unwrap().build().unwrap();
for batch in batches { println!("{}", batch.unwrap().num_rows()); }
```
