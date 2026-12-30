import assert from "node:assert/strict";
import { test } from "vitest";
import { direction, trailEnd } from "../demo/meteor-track.ts";
import { METEOR_SHOWERS, meteorRadiant, meteorRates } from "../src/meteors.ts";
import { moonGlare, sunAltitude } from "../src/tonight.ts";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const perseids = METEOR_SHOWERS.find((s) => s.code === "PER")!;
const peak = Date.UTC(2026, 7, 13, 10);
const day = 86_400_000;

test("the 2026 calendar and the daily motion from the selected MDC solutions", () => {
  // Shower, solution, solar longitude, RA, Dec, dRA and dDec, recorded 2026-11-11.
  const solutions = [
    [10, 8, 283.1, 229.6, 49.8, 0.86, -0.38],
    [6, 10, 32.3, 272.2, 33.4, 0.71, -0.32],
    [31, 11, 45.7, 338.8, -0.4, 0.75, 0.36],
    [5, 11, 127.6, 340.6, -16.2, 0.81, 0.21],
    [1, 13, 125.8, 304.8, -9.5, 0.61, 0.24],
    [7, 9, 140.1, 47.9, 57.9, 1.45, 0.2],
    [9, 7, 195.4, 262.8, 55.9, 0.27, 0.04],
    [8, 9, 209.5, 96.3, 15.7, 0.78, 0.03],
    [2, 10, 221.6, 51.8, 13.7, 0.7, 0.13],
    [17, 12, 227.3, 56.6, 22.3, 0.83, 0.2],
    [13, 14, 236.3, 154.4, 21.4, 0.63, -0.38],
    [4, 8, 261.6, 113, 32.4, 1.04, -0.16],
    [15, 9, 270.5, 218.5, 75.9, 2.43, -0.4],
  ];
  assert.equal(METEOR_SHOWERS.length, solutions.length);
  assert.equal(new Set(METEOR_SHOWERS.map((s) => s.code)).size, solutions.length);
  for (const [iau, solution, longitude, ra, dec, dra, dde] of solutions) {
    const shower = METEOR_SHOWERS.find((s) => s.mdc[0] === iau)!;
    assert.deepEqual(shower.mdc, [iau, solution]);
    assert.deepEqual(shower.drift, { rightAscension: dra, declination: dde });
    const days = shower.peakSolarLongitude - longitude;
    const east = (shower.radiant.rightAscension - ra - dra * days) * Math.cos((dec * Math.PI) / 180);
    const north = shower.radiant.declination - dec - dde * days;
    assert.ok(Math.hypot(east, north) < 2, shower.code);
    const [month, date] = shower.peak;
    const nearPeak = Date.UTC(2026, month - 1, date, shower.code === "DRA" ? 2 : 12);
    const rate = meteorRates(vancouver, nearPeak).find((r) => r.shower === shower)!;
    assert.ok(rate.zhr > 0.7 * shower.zhr && rate.zhr <= shower.zhr, shower.code);
  }
  assert.deepEqual(perseids.start, [7, 17]);
  assert.deepEqual(perseids.end, [8, 24]);
  assert.equal(perseids.zhr, 100);
  assert.equal(perseids.parent, "109P/Swift-Tuttle");
  assert.equal(METEOR_SHOWERS.find((s) => s.code === "SDA")!.parent, null);
});

test("the Quadrantids cross New Year and the Perseids drift through their season", () => {
  const quadrantids = METEOR_SHOWERS.find((s) => s.code === "QUA")!;
  assert.equal(meteorRadiant(quadrantids, Date.UTC(2026, 11, 26)), null);
  assert.ok(meteorRadiant(quadrantids, Date.UTC(2026, 11, 31)));
  assert.ok(meteorRadiant(quadrantids, Date.UTC(2027, 0, 3)));
  assert.equal(meteorRadiant(quadrantids, Date.UTC(2027, 0, 14)), null);
  const start = Date.UTC(2026, 6, 17);
  assert.equal(meteorRadiant(perseids, start - 1), null);
  const first = meteorRates(vancouver, start).find((r) => r.shower === perseids)!;
  assert.ok(meteorRadiant(perseids, start));
  assert.equal(first.zhr, 0);
  assert.equal(first.perHour, 0);
  assert.ok(meteorRadiant(perseids, Date.UTC(2026, 7, 24, 23)));
  const end = Date.UTC(2026, 7, 25);
  assert.equal(meteorRadiant(perseids, end), null);
  assert.ok(!meteorRates(vancouver, end).some((r) => r.shower === perseids));
  const a = meteorRadiant(perseids, new Date(peak))!;
  const b = meteorRadiant(perseids, peak + day)!;
  assert.ok(Math.abs(a.rightAscension - 48) < 1);
  assert.ok(Math.abs(b.rightAscension - a.rightAscension - 1.45) < 0.01);
  assert.ok(Math.abs(b.declination - a.declination - 0.2) < 0.01);
  const early = meteorRates(vancouver, peak - 7 * day).find((r) => r.shower === perseids)!;
  assert.ok(early.zhr < 70);
  assert.deepEqual(meteorRates(vancouver, Date.UTC(2026, 2, 1)), []);
});

test("the whole sky's count falls with light, with a low radiant and to zero by day", () => {
  const dark = meteorRates(vancouver, peak, "dark");
  assert.equal(dark[0]!.shower, perseids);
  assert.ok(dark.every((rate, i) => i === 0 || rate.perHour <= dark[i - 1]!.perHour));
  const rate = dark[0]!;
  assert.ok(rate.zhr > 90);
  assert.ok(sunAltitude(vancouver, peak) < -18);
  assert.equal(moonGlare(vancouver, peak), 0);
  assert.ok(Math.abs(rate.perHour - rate.zhr * Math.sin((rate.altitude * Math.PI) / 180)) < 1e-6);
  const rural = meteorRates(vancouver, peak)[0]!;
  const city = meteorRates(vancouver, peak, "city")[0]!;
  assert.ok(Math.abs(rural.perHour / city.perHour - 2.2 ** 2) < 1e-6);
  assert.equal(meteorRates(vancouver, peak, 6)[0]!.perHour, rural.perHour);
  const dawn = Date.UTC(2026, 7, 13, 12);
  assert.ok(sunAltitude(vancouver, dawn) > -12 && sunAltitude(vancouver, dawn) < -6);
  const twilight = meteorRates(vancouver, dawn, "dark")[0]!;
  assert.ok(twilight.perHour > 0 && twilight.perHour < city.perHour);
  const noon = meteorRates(vancouver, Date.UTC(2026, 7, 13, 20));
  assert.ok(noon.length > 0 && noon.every((r) => r.perHour === 0));
  const south = meteorRates({ latitude: -90, longitude: 0 }, peak).find((r) => r.shower === perseids)!;
  assert.ok(south.altitude < 0);
  assert.equal(south.perHour, 0);
  assert.throws(() => meteorRates(vancouver, peak, NaN), RangeError);
  assert.throws(() => meteorRadiant(perseids, new Date(NaN)), RangeError);
});

test("a nearly full Moon above Vancouver dims the Northern Taurids", () => {
  const when = Date.UTC(2026, 10, 24, 8);
  const glare = moonGlare(vancouver, when);
  assert.ok(glare > 1.9);
  assert.ok(sunAltitude(vancouver, when) < -18);
  const rate = meteorRates(vancouver, when, "dark").find((r) => r.shower.code === "NTA")!;
  const clear = rate.zhr * Math.sin((rate.altitude * Math.PI) / 180);
  assert.ok(clear > 0);
  assert.ok(Math.abs(rate.perHour / clear - rate.shower.populationIndex ** -glare) < 1e-6);
});

test("a trail follows a great circle away from its radiant and stops at the horizon", () => {
  const radiant = direction({ altitude: 90, azimuth: 0 });
  const start = direction({ altitude: 40, azimuth: 90 });
  const end = trailEnd(radiant, start, 10)!;
  assert.ok(Math.abs(end.up - 0.5) < 1e-6);
  assert.ok(Math.abs(end.east - Math.sqrt(3) / 2) < 1e-6);
  assert.ok(Math.abs(end.north) < 1e-6);
  assert.equal(trailEnd(radiant, radiant, 10), null);
  assert.equal(trailEnd(radiant, start, 45), null);
});
