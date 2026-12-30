import assert from "node:assert/strict";
import { test } from "vitest";
import { fromGalactic, milkyWayBrightness } from "../src/milky-way.ts";
import { paintSky } from "../src/my-sky/background.ts";
import { localFrame, paintBackground, skyColours } from "../src/my-sky/index.ts";
import { sunPlace } from "../src/my-sky/sun.ts";
import { eclipticPole, milkyGlow, ridgeHeight, skyLook, zodiacalGlow } from "../src/sky-looks.ts";

test("off leaves the sky alone, and each Bortle class hides more stars", () => {
  const off = { limit: Infinity, milky: 1, colours: undefined };
  for (const n of [0, -1, 1.5, 10, NaN]) assert.deepEqual(skyLook(n), off);
  assert.deepEqual(skyLook(0, NaN), off);
  assert.deepEqual(skyLook(1), { ...off, limit: 7 });
  for (let n = 2; n <= 9; n++) {
    const dark = skyLook(n - 1);
    const bright = skyLook(n);
    assert.ok(bright.limit < dark.limit);
    assert.ok(bright.milky <= dark.milky);
    if (n < 7) assert.ok(bright.milky > 0);
    else assert.equal(bright.milky, 0);
  }
  assert.equal(skyLook(9).limit, 3.5);
});

test("the Sun warms the horizon at dusk and washes out the Milky Way", () => {
  const day = skyLook(0, 12);
  const dusk = skyLook(0, -5);
  const night = skyLook(0, -18);
  assert.deepEqual(day.colours, skyColours(12));
  assert.deepEqual(night.colours, skyColours(-18));
  assert.ok(dusk.colours!.horizon[0] > skyColours(-5).horizon[0]);
  assert.ok(day.colours!.zenith[2] > dusk.colours!.zenith[2]);
  assert.ok(dusk.colours!.zenith[2] > night.colours!.zenith[2]);
  assert.equal(day.milky, 0);
  assert.equal(skyLook(4, -12).milky, 0.25);
  assert.equal(night.milky, 1);
  assert.equal(skyLook(9, -18).limit, 3.5);
  assert.equal(skyLook(1, -10).limit, 3);
});

test("the glow follows the Milky Way as the local sky turns", () => {
  for (const latitude of [49, -34]) {
    const frame = localFrame({ latitude, longitude: 23 }, Date.UTC(2026, 11, 29));
    const glow = milkyGlow(frame);
    for (const point of [fromGalactic({ longitude: 32, latitude: 0 }), fromGalactic({ longitude: 17, latitude: 90 })]) {
      const ray = frame.fromJ2000(point.rightAscension, point.declination, { east: 0, north: 0, up: 0 });
      assert.ok(Math.abs(glow(ray.east, ray.north, ray.up) - milkyWayBrightness(point)) < 1e-6);
    }
  }
});

test("the glow lights the sky above the horizon and leaves the ground alone", () => {
  const camera = { heading: 180, pitch: 0, fov: 90, width: 1, height: 2 };
  const sun = { altitude: -20, direction: { east: 0, north: 0, up: -1 } };
  const plain = new Uint8ClampedArray(8);
  const lit = new Uint8ClampedArray(8);
  paintBackground(plain, 1, 2, 1, camera, sun);
  paintSky(lit, 1, 2, 1, camera, sun, undefined, () => 1);
  assert.ok(lit[2]! > plain[2]!);
  assert.deepEqual(lit.slice(4), plain.slice(4));
  paintSky(lit, 1, 2, 1, camera, sun, undefined, undefined, () => 1);
  assert.ok(lit[0]! - plain[0]! > lit[2]! - plain[2]!);
  assert.deepEqual(lit.slice(4), plain.slice(4));
});

test("zodiacal light is a cone along the ecliptic, wide towards the Sun", () => {
  const glow = zodiacalGlow({ east: 1, north: 0, up: 0 }, { east: 0, north: 0, up: 1 });
  const ray = (degrees: number, latitude = 0) => {
    const angle = degrees * Math.PI / 180;
    const off = latitude * Math.PI / 180;
    return glow(Math.cos(off) * Math.cos(angle), Math.cos(off) * Math.sin(angle), Math.sin(off));
  };
  assert.ok(ray(30) > ray(45) && ray(45) > ray(90) && ray(90) > ray(150));
  assert.ok(ray(45, 10) < ray(45));
  assert.equal(ray(45, 10), ray(45, -10));
  // Ten degrees off the ecliptic keeps more of the light near the Sun than far from it.
  assert.ok(ray(30, 10) / ray(30) > ray(90, 10) / ray(90));
});

test("the Sun lies in the local ecliptic in both hemispheres", () => {
  for (const latitude of [49, -34]) {
    for (const month of [0, 6]) {
      const ms = Date.UTC(2026, month, 15);
      const frame = localFrame({ latitude, longitude: 23 }, ms);
      const pole = eclipticPole(frame, ms);
      const sun = sunPlace(ms);
      const ray = frame.fromDate(sun.rightAscension, sun.declination, { east: 0, north: 0, up: 0 });
      assert.ok(Math.abs(ray.east * pole.east + ray.north * pole.north + ray.up * pole.up) < 1e-6);
    }
  }
});

test("the ridge wraps around the observer and stays low", () => {
  for (let az = 0; az < 360; az += 5) {
    const height = ridgeHeight(az);
    assert.ok(height > 0 && height < 5);
    assert.ok(Math.abs(height - ridgeHeight(az + 360)) < 1e-10);
  }
  assert.notEqual(ridgeHeight(0), ridgeHeight(90));
});
