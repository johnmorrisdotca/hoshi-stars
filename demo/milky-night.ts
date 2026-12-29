import { fromGalactic } from "../src/milky-way.ts";
import { altitudeAzimuth, localFrame } from "../src/my-sky/frame.ts";
import { moonHorizontal, moonPhase } from "../src/my-sky/moon.ts";
import { horizontal, type Observer } from "../src/sky.ts";
import { sunAltitude } from "../src/tonight.ts";
import { parseMoment } from "./planisphere-core.ts";

const core = fromGalactic({ longitude: 0, latitude: 0 });
const minute = 60_000;
export const noon = (date: string, offset: number): number | undefined => {
  const wall = parseMoment(date, "12:00");
  return wall === undefined ? undefined : wall - offset * 60 * minute;
};

/** Hours from UTC in a time zone on the evening of a date, summer time included, to the quarter hour the offset field steps by. */
export function zoneOffset(zone: string, date: string): number | undefined {
  const time = noon(date, 0);
  if (time === undefined) return;
  const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" }).formatToParts(time).find((part) => part.type === "timeZoneName")!.value;
  const [, sign, hours, minutes] = /([+-])(\d\d):(\d\d)/.exec(name) ?? [];
  return sign ? (sign === "-" ? -1 : 1) * (Math.round((Number(hours) + Number(minutes) / 60) * 4) / 4) : 0;
}

export function clock(minutes: number): string {
  const m = Math.round(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

type Span = { start: number; end: number };

// The ends of the bands are crossings, so a rise between two clock ticks stays in the right place.
function spans(height: (m: number) => number): Span[] {
  const result: Span[] = [];
  let start = height(0) > 0 ? 0 : undefined;
  for (let m = 5; m <= 1440; m += 5) {
    if ((height(m) > 0) === (start !== undefined)) continue;
    let low = m - 5;
    let high = m;
    while (high - low > 1 / 60) {
      const mid = (low + high) / 2;
      if ((height(mid) > 0) === (start !== undefined)) low = mid;
      else high = mid;
    }
    const crossing = (low + high) / 2;
    if (start === undefined) start = crossing;
    else {
      result.push({ start, end: crossing });
      start = undefined;
    }
  }
  if (start !== undefined) result.push({ start, end: 1440 });
  return result;
}

export function planNight(observer: Observer, start: number) {
  const at = (m: number) => start + m * minute;
  const altitude = (m: number) => horizontal(core, observer, at(m)).altitude;
  const sunAltitudeAt = (m: number) => sunAltitude(observer, at(m));
  const moonAltitudeAt = (m: number) => moonHorizontal(observer, at(m)).altitude;
  const up = spans(altitude);
  const dark = spans((m) => -18 - sunAltitudeAt(m));
  const moon = spans(moonAltitudeAt);
  let best = 0;
  let priority = -1;
  let highest = -Infinity;
  for (let m = 0; m <= 1440; m++) {
    const height = altitude(m);
    const sun = sunAltitudeAt(m);
    const night = sun < -18;
    const visible = height > 0 && night;
    const moonless = visible && moonAltitudeAt(m) <= 0;
    const rank = moonless ? 3 : visible ? 2 : night ? 1 : 0;
    const value = rank === 0 ? -sun : height;
    // a sidereal day is four minutes short of this one, so the first noon and its repeat stand equally high: the earlier one is kept
    if (rank > priority || (rank === priority && value > highest + 1e-4)) {
      best = m;
      priority = rank;
      highest = value;
    }
  }
  return { up, dark, moon, best, visible: priority >= 2 };
}

export function skyAt(observer: Observer, start: number, minutes: number) {
  const when = start + minutes * minute;
  const frame = localFrame(observer, when);
  const centre = altitudeAzimuth(frame.fromJ2000(core.rightAscension, core.declination, { east: 0, north: 0, up: 0 }));
  const moon = moonHorizontal(observer, when);
  const lit = moonPhase(when).illuminated;
  const sun = sunAltitude(observer, when);
  const exposure = Math.max(0, Math.min(1, (-sun - 6) / 12));
  const glare = moon.altitude > 0 ? lit : 0;
  const heading = centre.altitude > 0 ? centre.azimuth : observer.latitude < 0 ? 0 : 180;
  return { frame, centre, moon, lit, glare, sun, exposure, heading };
}

export type Sky = ReturnType<typeof skyAt>;

// The panorama runs from 90 degrees left to 90 right, with the horizon at the bottom.
export function inView(heading: number, point: { altitude: number; azimuth: number }) {
  const across = ((point.azimuth - heading + 540) % 360) - 180;
  return { x: 90 + across, y: 90 - point.altitude };
}
