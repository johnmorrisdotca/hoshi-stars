import type { SkyPoint } from "../sky.ts";

/**
 * One shower. Dates are UTC in 2026. The peak and drift use the J2000 equinox.
 *
 * @example
 * ```ts
 * import { METEOR_SHOWERS, type MeteorStream } from "@johnmorrisdotca/hoshi-stars/meteors";
 * const shower: MeteorStream = METEOR_SHOWERS[0]!;
 * console.log(shower.name, shower.peak);
 * ```
 */
export interface MeteorStream {
  readonly code: string;
  readonly name: string;
  readonly nameJa: string;
  readonly start: readonly [month: number, day: number];
  readonly peak: readonly [month: number, day: number];
  readonly end: readonly [month: number, day: number];
  /** Solar longitude at maximum, in degrees. */
  readonly peakSolarLongitude: number;
  /** Right ascension and declination at maximum, in degrees. */
  readonly radiant: Readonly<SkyPoint>;
  /** Change in each coordinate in degrees per day near maximum. */
  readonly drift: Readonly<SkyPoint>;
  /** Zenithal hourly rate at maximum, for a limiting magnitude of 6.5. */
  readonly zhr: number;
  /** Ratio of counts in successive magnitude bins. */
  readonly populationIndex: number;
  /** Parent designation, or null where the sources disagree. */
  readonly parent: string | null;
  /** IAU Meteor Data Center shower number and solution number for the drift. */
  readonly mdc: readonly [iauNo: number, adNo: number];
}

/**
 * The showers in the constellation list, with the two Taurid streams shown separately.
 * See NOTICE.md for the calendar, the radiant checks and the parent identifications.
 *
 * @example
 * ```ts
 * import { METEOR_SHOWERS } from "@johnmorrisdotca/hoshi-stars/meteors";
 * console.log(METEOR_SHOWERS.find((s) => s.code === "PER")?.parent); // 109P/Swift-Tuttle
 * ```
 */
export const METEOR_SHOWERS: readonly MeteorStream[] = [
  { code: "QUA", name: "Quadrantids", nameJa: "しぶんぎ座流星群", start: [12, 28], peak: [1, 3], end: [1, 12], peakSolarLongitude: 283.15, radiant: { rightAscension: 230, declination: 49 }, drift: { rightAscension: 0.86, declination: -0.38 }, zhr: 80, populationIndex: 2.1, parent: "2003 EH1", mdc: [10, 8] },
  { code: "LYR", name: "Lyrids", nameJa: "4月こと座流星群", start: [4, 14], peak: [4, 22], end: [4, 30], peakSolarLongitude: 32.32, radiant: { rightAscension: 271, declination: 34 }, drift: { rightAscension: 0.71, declination: -0.32 }, zhr: 18, populationIndex: 2.1, parent: "C/1861 G1 (Thatcher)", mdc: [6, 10] },
  { code: "ETA", name: "Eta Aquariids", nameJa: "みずがめ座η流星群", start: [4, 19], peak: [5, 6], end: [5, 28], peakSolarLongitude: 45.5, radiant: { rightAscension: 338, declination: -1 }, drift: { rightAscension: 0.75, declination: 0.36 }, zhr: 50, populationIndex: 2.4, parent: "1P/Halley", mdc: [31, 11] },
  { code: "SDA", name: "Southern Delta Aquariids", nameJa: "みずがめ座δ南流星群", start: [7, 12], peak: [7, 31], end: [8, 23], peakSolarLongitude: 128, radiant: { rightAscension: 340, declination: -16 }, drift: { rightAscension: 0.81, declination: 0.21 }, zhr: 25, populationIndex: 2.5, parent: null, mdc: [5, 11] },
  { code: "CAP", name: "Alpha Capricornids", nameJa: "やぎ座α流星群", start: [7, 3], peak: [7, 31], end: [8, 15], peakSolarLongitude: 128, radiant: { rightAscension: 307, declination: -10 }, drift: { rightAscension: 0.61, declination: 0.24 }, zhr: 5, populationIndex: 2.5, parent: "169P/NEAT", mdc: [1, 13] },
  { code: "PER", name: "Perseids", nameJa: "ペルセウス座流星群", start: [7, 17], peak: [8, 13], end: [8, 24], peakSolarLongitude: 140, radiant: { rightAscension: 48, declination: 58 }, drift: { rightAscension: 1.45, declination: 0.2 }, zhr: 100, populationIndex: 2.2, parent: "109P/Swift-Tuttle", mdc: [7, 9] },
  { code: "DRA", name: "Draconids", nameJa: "10月りゅう座流星群", start: [10, 6], peak: [10, 9], end: [10, 10], peakSolarLongitude: 195.4, radiant: { rightAscension: 262, declination: 54 }, drift: { rightAscension: 0.27, declination: 0.04 }, zhr: 5, populationIndex: 2.6, parent: "21P/Giacobini-Zinner", mdc: [9, 7] },
  { code: "ORI", name: "Orionids", nameJa: "オリオン座流星群", start: [10, 2], peak: [10, 21], end: [11, 7], peakSolarLongitude: 208, radiant: { rightAscension: 95, declination: 16 }, drift: { rightAscension: 0.78, declination: 0.03 }, zhr: 20, populationIndex: 2.5, parent: "1P/Halley", mdc: [8, 9] },
  { code: "STA", name: "Southern Taurids", nameJa: "おうし座南流星群", start: [9, 20], peak: [11, 5], end: [11, 20], peakSolarLongitude: 223, radiant: { rightAscension: 52, declination: 15 }, drift: { rightAscension: 0.7, declination: 0.13 }, zhr: 7, populationIndex: 2.3, parent: "2P/Encke", mdc: [2, 10] },
  { code: "NTA", name: "Northern Taurids", nameJa: "おうし座北流星群", start: [10, 20], peak: [11, 12], end: [12, 10], peakSolarLongitude: 230, radiant: { rightAscension: 58, declination: 22 }, drift: { rightAscension: 0.83, declination: 0.2 }, zhr: 5, populationIndex: 2.3, parent: "2P/Encke", mdc: [17, 12] },
  { code: "LEO", name: "Leonids", nameJa: "しし座流星群", start: [11, 6], peak: [11, 17], end: [11, 30], peakSolarLongitude: 235.27, radiant: { rightAscension: 152, declination: 22 }, drift: { rightAscension: 0.63, declination: -0.38 }, zhr: 15, populationIndex: 2.5, parent: "55P/Tempel-Tuttle", mdc: [13, 14] },
  { code: "GEM", name: "Geminids", nameJa: "ふたご座流星群", start: [12, 4], peak: [12, 14], end: [12, 20], peakSolarLongitude: 262.2, radiant: { rightAscension: 112, declination: 33 }, drift: { rightAscension: 1.04, declination: -0.16 }, zhr: 150, populationIndex: 2.6, parent: "3200 Phaethon", mdc: [4, 8] },
  { code: "URS", name: "Ursids", nameJa: "こぐま座流星群", start: [12, 17], peak: [12, 22], end: [12, 26], peakSolarLongitude: 270.7, radiant: { rightAscension: 217, declination: 76 }, drift: { rightAscension: 2.43, declination: -0.4 }, zhr: 10, populationIndex: 2.8, parent: "8P/Tuttle", mdc: [15, 9] },
];
