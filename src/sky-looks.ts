import { milkyWayBrightness } from "./milky-way.ts";
import { skyColours } from "./my-sky/background.ts";
import type { Direction, LocalFrame } from "./my-sky/frame.ts";
import { limitingMagnitude } from "./my-sky/report.ts";
import { centuriesSince2000, obliquity } from "./my-sky/sun.ts";

// Round estimates for the eye, with the same city, suburb and country limits as Tonight.
const limits = [7, 6.5, 6.25, 6, 5.5, 5, 4.5, 4, 3.5];

/**
 * Relative zodiacal light from a smooth dust cloud, with the Earth one au from
 * the Sun. The density follows Kelsall et al. (1998), ApJ 508, 44, table 2.
 * Use the ecliptic as the midplane and isotropic scattering for this drawing.
 *
 * @example
 * ```ts
 * const sun = { east: 1, north: 0, up: 0 };
 * const light = zodiacalGlow(sun, { east: 0, north: 0, up: 1 });
 * console.log(light(0, 1, 0) > light(0, 0, 1)); // true
 * ```
 */
export function zodiacalGlow(sun: Direction, pole: Direction) {
  return (east: number, north: number, up: number): number => {
    const cosine = east * sun.east + north * sun.north + up * sun.up;
    // At opposition the angular interval and its sine both vanish.
    const elongation = Math.min(Math.PI - 1e-6, Math.acos(Math.max(-1, Math.min(1, cosine))));
    // The inner glow is lost in the Sun's glare. Fade it in from 15 to 30 degrees.
    const glare = Math.min(1, (elongation * 180 / Math.PI - 15) / 15);
    if (glare <= 0) return 0;
    const latitude = Math.abs(east * pole.east + north * pole.north + up * pole.up);
    const sine = Math.sin(elongation);
    // Integrate density times sunlight along the ray. With scattering angle
    // theta, ds / r² = dtheta / sin(elongation). This resolves the near Sun.
    const step = (Math.PI - elongation) / 12;
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const offset = (i + 0.5) * step;
      const inverseRadius = Math.sin(elongation + offset) / sine;
      const height = latitude * Math.sin(offset) / sine;
      const profile = height < 0.189 ? height * height / (2 * 0.189) : height - 0.189 / 2;
      sum += inverseRadius ** 1.34 * Math.exp(-4.14 * profile ** 0.942);
    }
    return glare * Math.min(1, sum * step / (5 * sine));
  };
}

/**
 * The ecliptic's north pole in the sky of a place and moment.
 *
 * @example
 * ```ts
 * import { localFrame } from "./my-sky/frame.ts";
 * const frame = localFrame({ latitude: 0, longitude: 0 }, 0);
 * console.log(eclipticPole(frame, 0).north > 0);
 * ```
 */
export function eclipticPole(frame: LocalFrame, ms: number): Direction {
  return frame.fromDate(270, 90 - obliquity(centuriesSince2000(ms)), { east: 0, north: 0, up: 0 });
}

/**
 * The height in degrees of a low, continuous ridge around the observer.
 *
 * @example
 * ```ts
 * console.log(ridgeHeight(0) > 0);
 * ```
 */
export function ridgeHeight(azimuth: number): number {
  const a = azimuth * Math.PI / 180;
  return 2.5 + 1.1 * Math.sin(3 * a) + 0.7 * Math.cos(7 * a) + 0.3 * Math.sin(19 * a);
}

/**
 * The demo's star cutoff, Milky Way strength and sky colours. Zero switches off
 * the Bortle scale. Omit the Sun's altitude to leave the background alone.
 *
 * @example
 * ```ts
 * console.log(skyLook(8, -20).limit); // 4
 * ```
 */
export function skyLook(bortle: number, sun?: number) {
  const site = Number.isInteger(bortle) ? limits[bortle - 1] : undefined;
  const altitude = sun !== undefined && Number.isFinite(sun) ? sun : undefined;
  // My sky keeps faint dots for the brightest stars even by day.
  const daylight = altitude === undefined ? Infinity : Math.max(3, limitingMagnitude(altitude));
  const limit = Math.min(site ?? Infinity, daylight);
  const darkness = altitude === undefined ? 1 : Math.max(0, Math.min(1, (-altitude - 6) / 12));
  const milky = darkness * (site === undefined ? 1 : Math.max(0, (7 - bortle) / 6));
  if (altitude === undefined) return { limit, milky, colours: undefined };
  const colours = skyColours(altitude);
  const dusk = Math.max(0, 1 - Math.abs(altitude + 5) / 11);
  colours.zenith[0] += 24 * dusk;
  colours.horizon[0] += 42 * dusk;
  colours.horizon[1] += 12 * dusk;
  return { limit, milky, colours };
}

/**
 * The Milky Way in a local direction. The inverse of the frame's rotation
 * is its transpose, so three dot products take a ray back to J2000.
 *
 * @example
 * ```ts
 * import { localFrame } from "./my-sky/frame.ts";
 *
 * const glow = milkyGlow(localFrame({ latitude: 0, longitude: 0 }, 0));
 * console.log(glow(0, 0, 1));
 * ```
 */
export function milkyGlow(frame: LocalFrame) {
  const axis = (ra: number, dec: number) => frame.fromJ2000(ra, dec, { east: 0, north: 0, up: 0 });
  const x = axis(0, 0);
  const y = axis(90, 0);
  const z = axis(0, 90);
  const dot = (a: Direction, east: number, north: number, up: number) => a.east * east + a.north * north + a.up * up;
  const point = { rightAscension: 0, declination: 0 };
  return (east: number, north: number, up: number): number => {
    point.rightAscension = Math.atan2(dot(y, east, north, up), dot(x, east, north, up)) * 180 / Math.PI;
    point.declination = Math.asin(Math.max(-1, Math.min(1, dot(z, east, north, up)))) * 180 / Math.PI;
    return milkyWayBrightness(point);
  };
}
