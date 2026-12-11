import assert from "node:assert/strict";
import { createAssetCache } from "@johnmorrisdotca/kazoku-ui/renderer";
import * as THREE from "three";
import { test } from "vitest";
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
