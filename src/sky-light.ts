import { moonHorizontal, moonPhase } from "./my-sky/moon.ts";
import { horizontal, type Observer } from "./sky.ts";
import { J2000_MS, moment, type When } from "./when.ts";

const DAY = 86_400_000;
const RAD = Math.PI / 180;

/**
 * The darkness of a site, as a preset or a limiting magnitude (the faintest star visible at the zenith in the dark).
 *
 * @example
 * ```ts
 * import type { SkyLimit } from "@johnmorrisdotca/hoshi-stars/tonight";
 *
 * const limit: SkyLimit = "suburb"; // or a number, such as 5.2
 * console.log(limit);
 * ```
 */
export type SkyLimit = "city" | "suburb" | "rural" | "dark" | number;

/**
 * The naked-eye limiting magnitude of each preset, at the zenith with the Sun well down: our own round figures, each close to the naked-eye limits of the Bortle classes it represents: a city centre (classes 8 to 9), a suburb (6 to 7), a country site (4 to 5) and a dark site (2 to 3).
 *
 * @example
 * ```ts
 * import { SKY_LIMITS } from "@johnmorrisdotca/hoshi-stars/tonight";
 *
 * console.log(SKY_LIMITS.city, SKY_LIMITS.dark); // 4 6.5
 * ```
 */
export const SKY_LIMITS: Readonly<Record<"city" | "suburb" | "rural" | "dark", number>> = { city: 4, suburb: 5, rural: 6, dark: 6.5 };

/**
 * The site's limiting magnitude before twilight and moonlight.
 *
 * @example
 * ```ts
 * console.log(siteLimit("suburb")); // 5
 * ```
 */
export function siteLimit(value: SkyLimit = "rural"): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new RangeError(`sky.limit must be a finite number, got ${value}`);
    return value;
  }
  const limit = SKY_LIMITS[value];
  if (typeof limit !== "number") throw new RangeError(`sky.limit must be "city", "suburb", "rural", "dark" or a number, got ${String(value)}`);
  return limit;
}

/**
 * The Sun's right ascension and declination of date, in degrees, from the Almanac's low-precision formula (0.01 degree from 1950 to 2050). No clock is read: the moment is passed in.
 *
 * @param when - The moment, a `Date` or milliseconds since 1970.
 * @returns `{ rightAscension, declination }` of the equinox of the date, in degrees.
 * @throws TypeError or RangeError for a moment that is not valid.
 *
 * @example
 * ```ts
 * import { sunPosition } from "@johnmorrisdotca/hoshi-stars/tonight";
 *
 * // the June solstice: the Sun is as far north as it gets, 23.4 degrees
 * console.log(sunPosition(Date.UTC(2026, 5, 21, 8, 24)).declination.toFixed(1)); // 23.4
 * ```
 */
export function sunPosition(when: When): { rightAscension: number; declination: number } {
  const n = (moment(when) - J2000_MS) / DAY;
  const mean = 280.46 + 0.9856474 * n;
  const anomaly = (357.528 + 0.9856003 * n) * RAD;
  const longitude = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const obliquity = (23.439 - 0.0000004 * n) * RAD;
  const rightAscension = Math.atan2(Math.cos(obliquity) * Math.sin(longitude), Math.cos(longitude)) / RAD;
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(longitude)) / RAD;
  return { rightAscension: ((rightAscension % 360) + 360) % 360, declination };
}

/**
 * The Sun's altitude over a place at a moment, in degrees (geometric: the centre of the disc, no refraction).
 *
 * @param observer - Latitude north and longitude east in degrees.
 * @param when - The moment, a `Date` or milliseconds since 1970.
 * @returns Degrees above the horizon, negative when the Sun is down.
 * @throws TypeError or RangeError, as `horizontal` does.
 *
 * @example
 * ```ts
 * import { sunAltitude } from "@johnmorrisdotca/hoshi-stars/tonight";
 *
 * // midnight in Vancouver in November: the Sun is far below the horizon
 * console.log(sunAltitude({ latitude: 49.28, longitude: -123.12 }, Date.UTC(2026, 10, 8, 8)) < -18);
 * ```
 */
export function sunAltitude(observer: Observer, when: When): number {
  return horizontal(sunPosition(when), observer, when, { equinox: "date" }).altitude;
}

/**
 * The Moon's glare in magnitudes, used when the caller does not pass one. Position and phase are `moonHorizontal` and `moonPhase`: the Astronomical Almanac's low-precision lunar series (section D) and Meeus, Astronomical Algorithms, 2nd ed., chapter 48, equation 48.3. The curve is our own estimate: 0 when the Moon is down, otherwise twice the lit fraction of the disc.
 *
 * @param observer - The place: latitude and longitude in degrees.
 * @param when - The moment: a Date, or milliseconds since 1970 (UTC).
 * @returns How many magnitudes the Moon takes off the limiting magnitude, from 0 (below the horizon) to 2 (full and up).
 *
 * @example
 * ```ts
 * import { moonGlare } from "@johnmorrisdotca/hoshi-stars/tonight";
 *
 * const glare = moonGlare({ latitude: 49.28, longitude: -123.12 }, Date.UTC(2026, 10, 8, 10));
 * console.log(glare >= 0 && glare <= 2); // true
 * ```
 */
export function moonGlare(observer: Observer, when: When): number {
  if (moonHorizontal(observer, when).altitude <= 0) return 0;
  return 2 * moonPhase(when).illuminated;
}

/** The faintest magnitude seen, by the Sun's altitude: our own rough approximation of what an observer sees (Venus by day, the brightest stars in civil twilight, the stars of the Big Dipper in nautical, everything in astronomical). Beyond the last point the sky is dark and the site's own limit applies. */
const TWILIGHT_LIMITS: readonly (readonly [number, number])[] = [[-0.833, -5], [-6, 1.5], [-12, 4.5], [-18, 7]];

/**
 * The limit imposed by twilight, rising to 7 at -18 degrees.
 *
 * @example
 * ```ts
 * console.log(twilightLimit(-12)); // 4.5
 * ```
 */
export function twilightLimit(sun: number): number {
  if (sun > -0.833) return -5.5;
  for (let i = 1; i < TWILIGHT_LIMITS.length; i += 1) {
    const [a, ma] = TWILIGHT_LIMITS[i - 1]!;
    const [b, mb] = TWILIGHT_LIMITS[i]!;
    if (sun >= b) return ma + ((mb - ma) * (sun - a)) / (b - a);
  }
  return 7;
}
