// The drawing of My sky, into a context that only writes down what it is asked: the sky looks, the low ridge, the labels and the planets.
import assert from "node:assert/strict";
import { afterAll, beforeAll, test, vi } from "vitest";
import { drawScene, placeStars, type Scene } from "../src/my-sky/draw.ts";
import { localFrame } from "../src/my-sky/frame.ts";
import { skyReport } from "../src/my-sky/report.ts";
import { createFigureLines, createStarNames } from "../src/sky-labels.ts";

function recorder(log: string[]): CanvasRenderingContext2D {
  const state: Record<string | symbol, unknown> = { lineCap: "butt", lineJoin: "miter" };
  const made = {
    measureText: (text: string) => ({ width: text.length * 6 }),
    createImageData: (width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    createLinearGradient: () => ({ addColorStop: () => undefined }),
  } as Record<string | symbol, unknown>;
  return new Proxy(state, {
    get: (target, key) => (key in made ? made[key] : key in target ? target[key] : (...args: unknown[]) => log.push(`${String(key)} ${target.lineCap} ${args.filter((a) => typeof a === "number").join(" ")}`)),
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

beforeAll(() => {
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => recorder([]) }) });
});
afterAll(() => {
  vi.unstubAllGlobals();
});

const observer = { latitude: 49.28, longitude: -123.12 };
const night = Date.parse("2026-11-17T04:00:00Z");

function scene(when: number, more: Partial<Scene> = {}, camera: Partial<Scene["camera"]> = {}): Scene {
  const frame = localFrame(observer, when);
  return {
    camera: { heading: 180, pitch: 25, fov: 100, width: 900, height: 600, ...camera },
    lang: "en",
    frame,
    report: { ...skyReport(observer, when), target: null },
    stars: placeStars(frame),
    lines: createFigureLines({ strength: 0.32, reach: 18 }),
    lineStrength: 0.32,
    names: createStarNames({ count: 12 }),
    daylight: false,
    picked: undefined,
    when,
    ...more,
  } as Scene;
}

const draw = (of: Scene, log: string[] = []) => ({ bodies: drawScene(recorder(log), of), log });

test("the same sky is drawn the same way the second time", () => {
  const of = scene(night);
  const calls: string[] = [];
  const ctx = recorder(calls);
  drawScene(ctx, of);
  const first = calls.length;
  drawScene(ctx, of);
  const caps = (from: number, to?: number) => calls.slice(from, to).filter((call) => call.startsWith("stroke ")).map((call) => call.split(" ")[1]);
  assert.deepEqual(caps(first), caps(0, first));
  assert.ok(draw(scene(night, { lines: null })).log.length > 0);
});

test("every sky look and the low ridge draw at night, at dusk and by day", () => {
  const looks = { bortle: 4, twilight: true, milky: 1, zodiacal: true, horizon: true, twinkle: 1234 };
  for (const when of [night, Date.parse("2026-11-17T01:00:00Z"), Date.parse("2026-11-17T20:00:00Z"), Date.parse("2026-03-20T03:30:00Z")]) {
    for (const heading of [0, 90, 180, 270]) {
      assert.ok(draw(scene(when, looks, { heading })).log.length > 0);
      assert.ok(draw(scene(when, { ...looks, bortle: 0, twinkle: undefined, horizon: false }, { heading, pitch: 80 })).log.length > 0);
    }
  }
});

test("a city sky draws fewer stars than a dark one, and Off draws the same as no setting", () => {
  const arcs = (more: Partial<Scene>) => draw(scene(night, more)).log.filter((call) => call.startsWith("arc ")).length;
  assert.ok(arcs({ bortle: 9 }) < arcs({ bortle: 1 }));
  assert.equal(arcs({ bortle: 0, milky: 0 }), arcs({}));
});

test("the low ridge hides what stands behind it, and names leave their places for a layer", () => {
  const taken: NonNullable<Scene["taken"]> = [];
  const open = draw(scene(night, { taken }));
  const ridged = draw(scene(night, { horizon: true }));
  assert.ok(ridged.bodies.length <= open.bodies.length);
  assert.ok(taken.length > 0);
});

test("a target, its lines, daylight stars and Japanese names are drawn", () => {
  const target = { label: "Vega", belowLabel: "Vega (below)", altitude: 20, azimuth: 180, up: true };
  assert.ok(draw(scene(night, { target, lang: "ja", daylight: true, picked: "moon" })).bodies.length > 0);
  assert.ok(draw(scene(night, { target: { ...target, altitude: -10, up: false } })).log.length > 0);
});
