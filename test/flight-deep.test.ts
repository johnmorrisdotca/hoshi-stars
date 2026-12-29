import assert from "node:assert/strict";
import { test } from "vitest";
import { cloud, placeCloud } from "../src/flight-cloud.ts";
import { deepStop, flightDeep } from "../src/flight-deep.ts";
import type { FlightPoint } from "../src/flight.ts";

const dot = (a: FlightPoint, b: FlightPoint): number => a.x * b.x + a.y * b.y + a.z * b.z;

test("the flight covers every Messier galaxy, cluster and nebula", () => {
  assert.equal(flightDeep.length, 107);
  for (const id of ["M24", "M40", "M73"]) assert.equal(deepStop(id), undefined);
});

test("Andromeda has the measured diameter, position angle and apparent axis ratio", () => {
  const m31 = deepStop("M31")!;
  const { x, y, z } = m31.place.position;
  const distance = Math.hypot(x, y, z);
  const away = { x: x / distance, y: y / distance, z: z / distance };
  const north = { x: -x * z / distance / Math.hypot(x, y), y: -y * z / distance / Math.hypot(x, y), z: Math.hypot(x, y) / distance };
  assert.equal(m31.form, "spiral");
  assert.ok(Math.abs(distance - 820000) < 0.001);
  assert.ok(Math.abs(m31.radius - distance * Math.tan(190.5 * Math.PI / 21600)) < 0.001);
  assert.ok(Math.abs(dot(m31.major, north) - Math.cos(35 * Math.PI / 180)) < 1e-10);
  assert.ok(Math.abs(dot(m31.normal, away) - 61.7 / 190.5) < 1e-10);
  assert.ok(Math.abs(dot(m31.major, m31.minor)) < 1e-10);
  assert.equal(deepStop("M32")?.form, "elliptical");
  assert.equal(deepStop("M102")?.form, "lenticular");
});

test("the drawings keep their depth and the cluster stars stay in place", () => {
  const orion = deepStop("M42")!;
  const hercules = deepStop("M13")!;
  const pleiades = deepStop("M45")!;
  assert.equal(orion.form, "cloud");
  assert.equal(deepStop("M57")?.form, "shell");
  assert.equal(hercules.form, "globular");
  assert.equal(pleiades.form, "open");
  assert.equal(pleiades.place.distanceOf, "hr-1165");
  const mist = cloud(orion);
  placeCloud(mist, { x: 0, y: 0, z: 0 });
  assert.ok(Math.abs(mist.distance - 500) < 1e-8);
  placeCloud(mist, orion.place.position);
  assert.equal(mist.distance, 0);
  const inner = (item: typeof hercules): number => {
    const { samples } = cloud(item);
    let count = 0;
    for (let i = 0; i < samples.length; i += 4) {
      if (Math.hypot(samples[i]!, samples[i + 1]!, samples[i + 2]!) < item.radius / 2) count += 1;
    }
    return count;
  };
  const stars = cloud(hercules);
  assert.deepEqual(stars.samples, cloud(hercules).samples);
  assert.ok(stars.samples[2] !== stars.samples[6]);
  assert.ok(inner(hercules) > inner(pleiades));
});
