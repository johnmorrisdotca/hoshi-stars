import assert from "node:assert/strict";
import * as THREE from "three";
import { test } from "vitest";
import { deepStop } from "../src/flight-deep.ts";
import type { HoshiFlightElement } from "../src/flight-element.ts";
import { sharedFlightSky } from "../src/flight-shared.ts";
import { type FlightPoint, flightPointOf } from "../src/flight.ts";

test("the shared sky passes the observer and the picked galaxy to the flight", () => {
  const stage = Object.assign(new EventTarget(), {
    clientWidth: 800, clientHeight: 600,
    getBoundingClientRect: () => ({ left: 20, top: 10, width: 800, height: 600 }),
  }) as HTMLElement;
  const turns: FlightPoint[] = [];
  let blocked = false;
  let connected = false;
  const attributes = new Map<string, string>();
  const visits: string[] = [];
  const flight = {
    get isConnected() { return connected; },
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    goTo: (id: string) => visits.push(id),
  } as unknown as HoshiFlightElement;
  const layer = sharedFlightSky(THREE, stage, {
    foreground: (x, y) => blocked && x === 400 && y === 300,
    turn: (direction) => turns.push(direction),
    look: () => turns.at(-1),
    leave: () => flight,
  });
  const { x, y, z } = deepStop("M31")!.place.position;
  const tap = (time = 0, clientX = 420): void => {
    for (const type of ["pointerdown", "pointerup"]) {
      const event = Object.assign(new Event(type), { isPrimary: true, button: 0, pointerId: 1, clientX, clientY: 310 });
      Object.defineProperty(event, "timeStamp", { value: time });
      stage.dispatchEvent(event);
    }
  };
  try {
    layer.update({
      ms: 0, focusKm: [x, z, -y], sunKm: [0, 0, 0], unitKm: 1, pixelRatio: 1, positionsKm: new Map(),
      camera: { positionKm: [0, 0, 0], heightPx: 600, fovDeg: 60 },
    });
    let picks = 0;
    stage.addEventListener("hoshi-pick", () => { picks += 1; });
    blocked = true;
    tap();
    assert.equal(picks, 0);
    blocked = false;
    tap();
    assert.equal(picks, 1);
    assert.deepEqual(visits, []);
    connected = true;
    stage.addEventListener("hoshi-pick", (event) => {
      (event as CustomEvent).detail.place.position.x = 0;
      event.preventDefault();
    }, { once: true });
    tap();
    assert.deepEqual(visits, []);
    assert.equal(deepStop("M31")!.place.position.x, x);
    tap();
    assert.deepEqual(visits, ["M31"]);
    assert.equal(attributes.get("at"), "pc_0_0_0");
    assert.equal(attributes.get("fov"), "60");
    assert.ok(Math.abs(Number(attributes.get("ra")) - 10.6847) < 0.001);
    assert.ok(Math.abs(Number(attributes.get("dec")) - 41.2688) < 0.001);
    const redraw = () => layer.update({
      ms: 0, focusKm: [1, 0, 0], sunKm: [0, 0, 0], unitKm: 1, pixelRatio: 1, positionsKm: new Map(),
      camera: { positionKm: [0, 0, 0], heightPx: 600, fovDeg: 0.1 },
    });
    redraw();
    tap(500, 440);
    assert.equal(turns.length, 1);
    const first = turns[0]!;
    assert.ok(first.y < 0);
    assert.equal(attributes.get("at"), "pc_0_0_0");
    redraw();
    blocked = true;
    tap(550);
    blocked = false;
    tap(600);
    assert.equal(turns.length, 2);
    assert.ok(Math.hypot(turns[1]!.x - first.x, turns[1]!.y - first.y, turns[1]!.z - first.z) < 1e-8);
    assert.equal(attributes.get("at"), "pc_0_0_0");
    tap(700);
    const jumped = flightPointOf(attributes.get("at")!)!;
    assert.ok(Math.hypot(jumped.x - first.x, jumped.y - first.y, jumped.z - first.z) < 1e-8);
    assert.deepEqual(visits, ["M31"]);
  } finally {
    layer.dispose();
  }
  tap();
  assert.deepEqual(visits, ["M31"]);
});
