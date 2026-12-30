import { METEOR_SHOWERS, type MeteorStream } from "./data/meteor-showers.ts";
import { centuriesSince2000, sunPlace, wrap360 } from "./my-sky/sun.ts";
import { type Horizontal, horizontal, type Observer, type SkyPoint } from "./sky.ts";
import { moonGlare, type SkyLimit, siteLimit, sunAltitude, twilightLimit } from "./sky-light.ts";
import { moment, type When } from "./when.ts";

export { METEOR_SHOWERS, type MeteorStream };

const RAD = Math.PI / 180;
const HALF_DAY = 43_200_000;

/**
 * An active shower at a place. Its radiant may be below the horizon.
 *
 * @example
 * ```ts
 * import { meteorRates, type MeteorRate } from "@johnmorrisdotca/hoshi-stars/meteors";
 * const rates: MeteorRate[] = meteorRates({ latitude: 49.28, longitude: -123.12 }, Date.UTC(2026, 7, 13, 10));
 * console.log(rates[0]?.shower.name);
 * ```
 */
export interface MeteorRate extends Horizontal {
  shower: MeteorStream;
  /** The drifting radiant in J2000 degrees. */
  radiant: SkyPoint;
  /** Zenithal hourly rate at this point in the shower. */
  zhr: number;
  /** Estimated meteors per hour across the whole visible sky. */
  perHour: number;
}

function solarLongitude(ms: number): number {
  // The calendar uses the equinox of 2000, which moves by about 1.397 degrees per century.
  return wrap360(sunPlace(ms).eclipticLongitude - 1.397 * centuriesSince2000(ms));
}

function offset(longitude: number, shower: MeteorStream): number {
  return wrap360(longitude - shower.peakSolarLongitude + 180) - 180;
}

function activity(shower: MeteorStream, ms: number): { radiant: SkyPoint; zhr: number } | null {
  const delta = offset(solarLongitude(ms), shower);
  // Use the same stretch of Earth's orbit each year, including the last full UTC day.
  const [month, day] = delta < 0 ? shower.start : shower.end;
  const edge = offset(solarLongitude(Date.UTC(2026, month - 1, day + (delta < 0 ? 0 : 1))), shower);
  if (delta < 0 ? delta < edge : delta >= edge) return null;
  const fraction = delta / edge;
  // The drift is per day. Earth's speed along its orbit varies through the year.
  const days = delta / wrap360(solarLongitude(ms + HALF_DAY) - solarLongitude(ms - HALF_DAY));
  const radiant = {
    rightAscension: wrap360(shower.radiant.rightAscension + days * shower.drift.rightAscension),
    declination: shower.radiant.declination + days * shower.drift.declination,
  };
  return { radiant, zhr: shower.zhr * (1 - fraction) ** 2 };
}

/**
 * The apparent source of a shower at a moment, in J2000 degrees, or null outside its season.
 * The daily drift is a local approximation. The season follows the Sun's longitude.
 *
 * @param shower - The shower whose radiant to follow.
 * @param when - A date or milliseconds since 1970 UTC.
 * @returns The radiant in J2000 degrees, or null outside the season.
 *
 * @example
 * ```ts
 * import { METEOR_SHOWERS, meteorRadiant } from "@johnmorrisdotca/hoshi-stars/meteors";
 * const perseids = METEOR_SHOWERS.find((s) => s.code === "PER")!;
 * console.log(meteorRadiant(perseids, Date.UTC(2026, 7, 13))?.declination);
 * ```
 */
export function meteorRadiant(shower: MeteorStream, when: When): SkyPoint | null {
  return activity(shower, moment(when))?.radiant ?? null;
}

/**
 * Estimated hourly counts for the active showers, strongest first. The site limit is the
 * faintest magnitude visible on a moonless night. It defaults to rural (6). Twilight and
 * moonlight reduce it as in /tonight. Each count scales with the sine of the radiant's
 * altitude and the shower's population index. It is zero by day or below the horizon.
 * The falloff from maximum is illustrative. No sporadic meteors or outbursts are included.
 *
 * @param observer - Latitude north and longitude east in degrees.
 * @param when - A date or milliseconds since 1970 UTC.
 * @param limit - The site's limiting magnitude or a preset. Defaults to rural.
 * @returns Active showers in order of estimated hourly count, including zero counts.
 *
 * @example
 * ```ts
 * import { meteorRates } from "@johnmorrisdotca/hoshi-stars/meteors";
 * const rates = meteorRates({ latitude: 49.28, longitude: -123.12 }, Date.UTC(2026, 7, 13, 10), "dark");
 * console.log(rates.map((r) => [r.shower.name, r.perHour.toFixed(1)]));
 * ```
 */
export function meteorRates(observer: Observer, when: When, limit: SkyLimit = "rural"): MeteorRate[] {
  const ms = moment(when);
  const sun = sunAltitude(observer, ms);
  const magnitude = Math.min(6.5, siteLimit(limit), twilightLimit(sun)) - moonGlare(observer, ms);
  const rates: MeteorRate[] = [];
  for (const shower of METEOR_SHOWERS) {
    const active = activity(shower, ms);
    if (active === null) continue;
    const view = horizontal(active.radiant, observer, ms);
    const height = sun > -0.833 ? 0 : Math.max(0, Math.sin(view.altitude * RAD));
    const perHour = active.zhr * height * shower.populationIndex ** (magnitude - 6.5);
    rates.push({ shower, ...active, ...view, perHour });
  }
  return rates.sort((a, b) => b.perHour - a.perHour);
}
