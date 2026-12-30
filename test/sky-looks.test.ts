import assert from "node:assert/strict";
import { test } from "vitest";
import { fromGalactic, milkyWayBrightness } from "../src/milky-way.ts";
import { paintSky } from "../src/my-sky/background.ts";
import { localFrame, paintBackground, skyColours } from "../src/my-sky/index.ts";
import { milkyGlow, skyLook } from "../src/sky-looks.ts";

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
});
