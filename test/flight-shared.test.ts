import assert from "node:assert/strict";
import type { SceneCamera, SceneCameraState } from "@johnmorrisdotca/kazoku-ui/scene";
import * as THREE from "three";
import { test } from "vitest";
import { deepStop } from "../src/flight-deep.ts";
import type { HoshiFlightElement } from "../src/flight-element.ts";
import { sharedFlightSky } from "../src/flight-shared.ts";
import { flightPointOf } from "../src/flight.ts";

test("the shared sky passes the observer and the picked galaxy to the flight", () => {
  const stage = Object.assign(new EventTarget(), {
    clientWidth: 800, clientHeight: 600,
    getBoundingClientRect: () => ({ left: 20, top: 10, width: 800, height: 600 }),
  }) as HTMLElement;
  const turns: Partial<SceneCameraState>[] = [];
  const camera = { set: (change: Partial<SceneCameraState>) => turns.push(change) } as unknown as SceneCamera;
  const attributes = new Map<string, string>();
  const visits: string[] = [];
  const flight = {
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    goTo: (id: string) => visits.push(id),
  } as unknown as HoshiFlightElement;
  const layer = sharedFlightSky(THREE, stage, () => camera, () => flight);
  const { x, y, z } = deepStop("M31")!.place.position;
  const tap = (time = 0): void => {
    for (const type of ["pointerdown", "pointerup"]) {
      const event = Object.assign(new Event(type), { isPrimary: true, button: 0, pointerId: 1, clientX: 420, clientY: 310 });
      Object.defineProperty(event, "timeStamp", { value: time });
      stage.dispatchEvent(event);
    }
  };
  try {
    layer.update({
      ms: 0, focusKm: [x, z, -y], sunKm: [0, 0, 0], unitKm: 1, pixelRatio: 1, positionsKm: new Map(),
      camera: { positionKm: [0, 0, 0], heightPx: 600, fovDeg: 60 },
    });
    stage.addEventListener("hoshi-pick", (event) => event.preventDefault(), { once: true });
    tap();
    assert.deepEqual(visits, []);
    tap();
    assert.deepEqual(visits, ["M31"]);
    assert.equal(attributes.get("at"), "pc_0_0_0");
    assert.equal(attributes.get("fov"), "60");
    assert.ok(Math.abs(Number(attributes.get("ra")) - 10.6847) < 0.001);
    assert.ok(Math.abs(Number(attributes.get("dec")) - 41.2688) < 0.001);
    layer.update({
      ms: 0, focusKm: [1, 0, 0], sunKm: [0, 0, 0], unitKm: 1, pixelRatio: 1, positionsKm: new Map(),
      camera: { positionKm: [0, 0, 0], heightPx: 600, fovDeg: 0.1 },
    });
    tap(500);
    assert.equal(turns.length, 1);
    assert.ok(Math.abs(turns[0]!.yaw! + 90) < 1e-8);
    assert.equal(attributes.get("at"), "pc_0_0_0");
    tap(600);
    const jumped = flightPointOf(attributes.get("at")!)!;
    assert.ok(Math.hypot(jumped.x - 1, jumped.y, jumped.z) < 1e-8);
    assert.deepEqual(visits, ["M31"]);
  } finally {
    layer.dispose();
  }
  tap();
  assert.deepEqual(visits, ["M31"]);
});
