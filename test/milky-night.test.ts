import assert from "node:assert/strict";
import { test } from "vitest";
import { clock, inView, noon, planNight, skyAt, zoneOffset } from "../demo/milky-night.ts";
import { flatSky, lights } from "../demo/milky-picture.ts";
import { horizontal } from "../src/sky.ts";
import { moonGlare, sunAltitude } from "../src/tonight.ts";

const tokyo = { latitude: 35.68, longitude: 139.69 };
const start = noon("2026-06-15", 9)!;
const core = { rightAscension: 266.405, declination: -28.936 };

test("noon and the clock use the chosen offset across midnight and the date line", () => {
  assert.equal(start, Date.UTC(2026, 5, 15, 3));
  assert.equal(noon("2026-01-01", 14), Date.UTC(2025, 11, 31, 22));
  assert.equal(noon("2026-01-01", -3.5), Date.UTC(2026, 0, 1, 15, 30));
  assert.equal(noon("2026-02-29", 0), undefined);
  assert.equal(clock(1439.8), "00:00");
  assert.equal(clock(1441), "00:01");
});

test("a preset's offset follows summer time on the chosen date", () => {
  assert.equal(zoneOffset("Australia/Sydney", "2026-12-15"), 11);
  assert.equal(zoneOffset("Australia/Sydney", "2026-06-15"), 10);
  assert.equal(zoneOffset("Atlantic/Reykjavik", "2026-06-15"), 0);
  assert.equal(zoneOffset("Asia/Tokyo", "1850-01-01"), 9.25);
  assert.equal(zoneOffset("Australia/Sydney", "2026-02-29"), undefined);
});

test("the ends of the bands match the horizon and the end of astronomical twilight", () => {
  const plan = planNight(tokyo, start);
  assert.equal(plan.up.length, 1);
  assert.equal(plan.dark.length, 1);
  const at = (minute: number) => start + minute * 60_000;
  for (const m of [plan.up[0]!.start, plan.up[0]!.end]) {
    assert.ok(Math.abs(horizontal(core, tokyo, at(m)).altitude) < 0.01);
  }
  for (const m of [plan.dark[0]!.start, plan.dark[0]!.end]) {
    assert.ok(Math.abs(sunAltitude(tokyo, at(m)) + 18) < 0.01);
  }
  assert.ok(plan.visible);
  const sky = skyAt(tokyo, start, plan.best);
  assert.ok(sky.centre.altitude > 25 && sky.centre.altitude < 26);
  assert.ok(Math.abs(sky.centre.azimuth - 180) < 1);
  assert.ok(sky.sun < -18);
  assert.equal(sky.glare, 0);
  assert.ok(plan.best > 700 && plan.best < 720);
});

test("the first noon can be the highest moonless view in darkness", () => {
  const observer = { latitude: 0, longitude: -176.94 };
  const first = noon("2026-06-15", 0)!;
  const sky = skyAt(observer, first, 0);
  assert.ok(sky.sun < -18 && sky.moon.altitude < 0);
  assert.ok(sky.centre.altitude > skyAt(observer, first, 1).centre.altitude);
  assert.equal(planNight(observer, first).best, 0);
});

test("a full Moon lights the sky only while it is up", () => {
  const full = noon("2026-06-29", 9)!;
  const midnight = skyAt(tokyo, full, 720);
  assert.ok(midnight.lit > 0.98);
  assert.ok(midnight.moon.altitude > 0);
  assert.equal(midnight.glare, moonGlare(tokyo, full + 720 * 60_000) / 2);
  const day = skyAt(tokyo, full, 0);
  assert.ok(day.lit > 0.98);
  assert.equal(day.glare, 0);
  assert.doesNotMatch(lights(day), /<circle /);
  assert.doesNotMatch(flatSky(day), /<path /);
});

test("when the Moon sets after the core peaks, the planner waits for moonless darkness", () => {
  const evening = noon("2026-07-22", 9)!;
  const plan = planNight(tokyo, evening);
  const peak = skyAt(tokyo, evening, 568);
  const chosen = skyAt(tokyo, evening, plan.best);
  assert.ok(peak.moon.altitude > 0 && peak.sun < -18);
  assert.ok(chosen.centre.altitude > 0 && chosen.centre.altitude < peak.centre.altitude);
  assert.ok(chosen.sun < -18 && chosen.moon.altitude <= 0);
  assert.ok(skyAt(tokyo, evening, plan.best - 1).moon.altitude > 0);
});

test("the polar days, a core that never sets and the winter Sun near the core", () => {
  const north = planNight({ latitude: 80, longitude: 0 }, start);
  assert.deepEqual(north.up, []);
  assert.deepEqual(north.dark, []);
  assert.equal(north.visible, false);
  const south = planNight({ latitude: -80, longitude: 0 }, start);
  assert.deepEqual(south.up, [{ start: 0, end: 1440 }]);
  assert.equal(south.visible, true);
  const winter = planNight(tokyo, noon("2026-12-21", 9)!);
  assert.ok(winter.dark.length > 0 && winter.up.length > 0);
  assert.equal(winter.visible, false);
});

test("the panorama wraps north, with east to the right, and the flat view draws the band and stars", () => {
  assert.deepEqual(inView(350, { altitude: 20, azimuth: 10 }), { x: 110, y: 70 });
  assert.deepEqual(inView(10, { altitude: 0, azimuth: 350 }), { x: 70, y: 90 });
  const sky = skyAt(tokyo, start, 720);
  assert.equal(inView(sky.heading, sky.centre).x, 90);
  assert.match(flatSky(sky), /<path d="M/);
  assert.match(lights(sky), /<circle /);
});
