// The Chinese sky's hour circles through the mansions' determinative stars, drawn only with the mansions layer.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chart, mansionMeridians } from "../src/chart/chart.ts";
import { defineCulture } from "../src/culture.ts";
import { chinese } from "../src/cultures/chinese.ts";
import { japanese } from "../src/cultures/japanese.ts";
import { starByHr } from "../src/stars.ts";

const draw = (layers: string[], culture = chinese) =>
  chart({ projection: "stereographic", ra: 225, dec: -12, zoom: 3, width: 800, height: 500, magnitude: 5, layers: new Set(layers as never[]), lang: "en", culture }).svg;

test("draws all 28 meridians using the five published identifications and the 23 unique first stars", () => {
  const meridians = mansionMeridians(chinese);
  assert.equal(meridians.length, 28);
  assert.equal(new Set(meridians.map((m) => m.id)).size, 28);
  const expected = new Map([["di1-xiu4", 5531], ["dou3-xiu4", 7039], ["niu2-xiu4", 7776], ["zi1-xiu4", 1879], ["shen1-xiu4", 1948]]);
  for (const m of meridians) {
    const hr = expected.get(m.id);
    const mansion = chinese.find(m.id)!;
    if (hr === undefined) assert.equal(mansion.numbers?.[m.hr], 1);
    else assert.equal(m.hr, hr);
    assert.equal(m.rightAscension, starByHr(m.hr)!.rightAscension);
  }
  assert.equal(meridians.find((m) => m.id === "jiao3-xiu4")?.hr, 5056);
  assert.deepEqual(mansionMeridians(japanese), []);
});

test("a caller's mansion with two first stars needs an explicit determinative star", () => {
  const { determinativeHr, ...dipper } = chinese.find("斗宿")!;
  assert.equal(determinativeHr, 7039);
  assert.deepEqual(Object.entries(dipper.numbers!).filter(([, n]) => n === 1), [["6812", 1], ["7039", 1]]);
  const custom = defineCulture("custom", { en: "Custom", ja: "独自" }, () => [dipper]);
  assert.deepEqual(mansionMeridians(custom), []);
});

test("the circles are drawn dashed with the mansions layer in the Chinese sky, and not otherwise", () => {
  const on = draw(["mansions"]);
  const path = on.match(/<path d="([^"]+)" fill="none" stroke="#a8875a" stroke-width="1" stroke-dasharray="5 4" data-layer="mansions"\/>/);
  assert.ok(path !== null, "a dashed path of the mansions");
  // Around Libra and Scorpius, including the new meridian for 氐宿.
  assert.ok((path[1]!.match(/M/g) ?? []).length >= 5);
  assert.doesNotMatch(draw([]), /data-layer="mansions"/);
  assert.doesNotMatch(draw(["mansions"], japanese), /data-layer="mansions"/);
});
