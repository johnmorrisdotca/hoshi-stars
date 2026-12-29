import assert from "node:assert/strict";
import { createAssetCache } from "@johnmorrisdotca/kazoku-ui/renderer";
import * as THREE from "three";
import { test } from "vitest";
import { cloud } from "../src/flight-cloud.ts";
import { deepStop } from "../src/flight-deep.ts";
import { BALL_WITHIN, flightItem, type FlightFrame, type FlightMarkPlace, type FlightScene } from "../src/flight-scene.ts";
import { starByName } from "../src/index.ts";
import { portraitLook } from "../src/portrait.ts";
import { starProfile } from "../src/profile.ts";
import { skyFrom } from "../src/sky-from.ts";
import { starLook } from "../src/star-body.ts";

test("the flight scene projects marks, fades the star point into its body and disposes geometry", async () => {
  const sirius = starByName("Sirius")!;
  const profile = starProfile(sirius);
  const look = starLook(profile, portraitLook(profile));
  assert.ok(look);
  assert.equal(look.squash, 1);
  assert.equal(look.pole, look.equator);
  assert.equal(starLook(profile, undefined), undefined);
  assert.equal(starLook({ ...profile, temperature: undefined }, "sun-like"), undefined);

  const view = { x: 1, y: 0, z: 0 };
  const sky = skyFrom(view, { among: [sirius] });
  const frame: FlightFrame = {
    stamp: 0,
    sky,
    look: view,
    fieldOfView: 60,
    body: undefined,
    marks: [
      { id: "ahead", direction: view },
      { id: "behind", direction: { x: -1, y: 0, z: 0 } },
      { id: "side", direction: { x: 1, y: 1, z: 0 } },
    ],
  };
  const elapsed: number[] = [];
  const marks: FlightMarkPlace[][] = [];
  const assets = createAssetCache().scope();
  const item = flightItem({
    capacity: 1,
    advance(seconds) {
      elapsed.push(seconds);
      return frame.body !== undefined;
    },
    frame: () => frame,
    onMarks: (placed) => { marks.push(placed); },
  });
  const flight = await item.build({ three: THREE, width: 800, height: 600, assets }) as FlightScene;
  assert.ok(flight.update && flight.resize && flight.dispose);
  try {
    assert.equal(flight.points, 1);
    assert.equal(flight.ball, undefined);
    assert.ok(flight.scene instanceof THREE.Scene);
    const points = flight.scene.children[0];
    assert.ok(points instanceof THREE.Points);
    const colours = points.geometry.getAttribute("aColour")!;
    const brightness = colours.getW(0);
    assert.ok(brightness > 0);
    assert.deepEqual(marks[0]![0], { id: "ahead", x: 400, y: 300, shown: true });
    assert.deepEqual(marks[0]!.map(({ id, shown }) => [id, shown]), [["ahead", true], ["behind", false], ["side", false]]);

    assert.equal(flight.update(0.5, 0), false);
    assert.deepEqual(elapsed, [0.1], "a resumed frame must not jump");
    assert.equal(marks.length, 1, "an unchanged frame does not place marks again");

    const near = { id: sky[0]!.id, look, seed: sirius.hr, offset: [BALL_WITHIN + 1, 0, 0] as [number, number, number] };
    frame.body = near;
    frame.stamp += 1;
    assert.equal(flight.update(0.02, 0), true);
    assert.equal(flight.ball, undefined);
    assert.equal(colours.getW(0), brightness);

    near.offset = [5, 0, 0];
    frame.stamp += 1;
    flight.update(0.02, 0);
    assert.equal(flight.ball, near.id);
    assert.equal(flight.pick(440, 300).id, near.id);
    assert.equal(colours.getW(0), 0);
    const body = flight.scene.children[1];
    assert.ok(body instanceof THREE.Group);
    assert.deepEqual(body.position.toArray(), [5, 0, 0]);
    const mesh = body.children[0];
    assert.ok(mesh instanceof THREE.Mesh);

    near.offset = [50, 0, 0];
    frame.stamp += 1;
    flight.update(0.02, 0);
    assert.equal(flight.scene.children[1], body, "moving a nearby body reuses its geometry");
    assert.ok(colours.getW(0) > 0 && colours.getW(0) < brightness);
    assert.deepEqual(body.position.toArray(), [50, 0, 0]);

    let disposed = false;
    mesh.geometry.addEventListener("dispose", () => { disposed = true; });
    frame.body = undefined;
    frame.stamp += 1;
    assert.equal(flight.update(0.02, 0), false);
    assert.equal(flight.ball, undefined);
    assert.equal(flight.scene.children.length, 1);
    assert.equal(colours.getW(0), brightness);
    assert.equal(disposed, true);

    flight.resize(1200, 600);
    assert.deepEqual(marks.at(-1)![0], { id: "ahead", x: 600, y: 300, shown: true });
    assert.equal(marks.at(-1)![2]!.shown, true, "a wider landscape view brings the side mark into view");
  } finally {
    flight.dispose();
    assets.release();
  }
});

test("a pick uses the nearest visible centre, then brightness, in CSS pixels", () => {
  const eye = { x: 0, y: 0, z: 0 };
  const sky = skyFrom(eye, { among: [starByName("Sirius")!] });
  const star = { ...sky[0]!, rightAscension: 0, declination: 0 };
  sky.splice(0, 1,
    { ...star, id: "dim", magnitude: 3 },
    { ...star, id: "bright", magnitude: 1 },
    { ...star, id: "behind", magnitude: -1, rightAscension: 180 },
  );
  const frame: FlightFrame = { stamp: 0, sky, look: { x: 1, y: 0, z: 0 }, fieldOfView: 60, body: undefined, marks: [] };
  const assets = createAssetCache().scope();
  const scene = flightItem({ capacity: 3, advance: () => false, frame: () => frame, onMarks: () => undefined })
    .build({ three: THREE, width: 800, height: 600, assets });
  try {
    assert.equal(scene.pick(400, 300).id, "bright");
    assert.equal(scene.pick(407, 300).id, undefined);
    sky[0]!.rightAscension = 0.45;
    frame.stamp += 1;
    scene.update?.(0, 0);
    scene.resize?.(1200, 600);
    assert.equal(scene.pick(604, 300).id, "dim");
    assert.ok(scene.pick(604, 300).direction.y > 0);
    assert.equal(scene.pick(600, 300).id, "bright");
  } finally {
    scene.dispose?.();
    assets.release();
  }
});

test("approaching M31 resolves its light into points and keeps the galaxy pickable", () => {
  const eye = { x: 0, y: 0, z: 0 };
  const m31 = deepStop("M31")!;
  const { x, y, z } = m31.place.position;
  const distance = Math.hypot(x, y, z);
  const look = { x: x / distance, y: y / distance, z: z / distance };
  const frame: FlightFrame = { stamp: 0, sky: skyFrom(eye, { among: [] }), eye, look, fieldOfView: 60, body: undefined, marks: [] };
  const assets = createAssetCache().scope();
  const scene = flightItem({ capacity: 1, advance: () => false, frame: () => frame, onMarks: () => undefined })
    .build({ three: THREE, width: 800, height: 600, assets });
  try {
    const light = scene.scene.children[1];
    assert.ok(light instanceof THREE.Points);
    const far = light.geometry.drawRange.count;
    assert.equal(scene.pick(400, 300).id, "M31");
    const scale = 1 - 3 * m31.radius / distance;
    frame.eye = { x: x * scale, y: y * scale, z: z * scale };
    frame.stamp += 1;
    scene.update?.(0, 0);
    assert.ok(light.geometry.drawRange.count > far);
    assert.equal(scene.pick(400, 300).id, "M31");
  } finally {
    scene.dispose?.();
    assets.release();
  }
});

test("inside M42 the first wisp is visible and pickable without a centre", () => {
  const orion = deepStop("M42")!;
  const { samples } = cloud(orion);
  const eye = orion.place.position;
  const look = new THREE.Vector3().fromArray(samples).normalize();
  const frame: FlightFrame = { stamp: 0, sky: skyFrom(eye, { among: [] }), eye, look, fieldOfView: 1, body: undefined, marks: [] };
  const assets = createAssetCache().scope();
  const scene = flightItem({ capacity: 1, advance: () => false, frame: () => frame, onMarks: () => undefined })
    .build({ three: THREE, width: 800, height: 600, assets });
  try {
    assert.equal(scene.pick(400, 300).id, "M42");
  } finally {
    scene.dispose?.();
    assets.release();
  }
});

test("the body of a measured fast rotator follows its profile's shape and colours", () => {
  const profile = starProfile(starByName("Altair")!);
  const shape = profile.shape;
  const look = starLook(profile, portraitLook(profile));
  assert.ok(shape && look);
  assert.ok(look.squash < 1);
  assert.equal(look.squash, shape.polarRadius / shape.equatorialRadius);
  assert.equal(look.inclination, shape.inclinationDegrees);
  assert.equal(look.positionAngle, shape.positionAngleDegrees);
  assert.ok(look.equatorDim < 1);
  assert.notEqual(look.equator, look.pole);
  assert.equal(look.cells, undefined);
});
