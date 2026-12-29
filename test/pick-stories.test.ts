import assert from "node:assert/strict";
import { test } from "vitest";
import { pickStories } from "../demo/pick-stories.ts";
import { constellations } from "../src/constellations.ts";
import { STAR_NAMES } from "../src/data/stars.ts";

test("every constellation and named star has a culture and a story in both languages", () => {
  const picks = [
    ...constellations().map((c) => [c.abbreviation, "constellation"] as const),
    ...Object.values(STAR_NAMES).map((name) => [name, "star"] as const),
  ];
  for (const [key, kind] of picks) {
    const en = pickStories(key, "en", kind);
    const ja = pickStories(key, "ja", kind);
    assert.ok(en.length > 0, key);
    assert.equal(ja.length, en.length, key);
    for (const story of en) {
      assert.match(story.culture, /[A-Za-z]/, key);
      assert.match(story.text, /[A-Za-z]/, key);
    }
    for (const story of ja) {
      assert.match(story.culture, /[ぁ-んァ-ン一-鿿]/u, key);
      assert.match(story.text, /[ぁ-んァ-ン一-鿿]/u, key);
    }
  }
});

test("Men the star has riders and Men the constellation has Table Mountain", () => {
  for (const lang of ["en", "ja"] as const) {
    const [star] = pickStories("Men", lang, "star");
    const [mensa] = pickStories("Men", lang, "constellation");
    assert.equal(star!.culture, lang === "en" ? "Chinese" : "中国");
    assert.match(star!.text, lang === "en" ? /riders on horseback/ : /馬に乗った人たち/);
    assert.equal(mensa!.culture, lang === "en" ? "French" : "フランス");
    assert.match(mensa!.text, lang === "en" ? /Table Mountain/ : /テーブル山/);
  }
});

test("Vega has separate accounts of the weaver and Polaris has a Hawaiian name", () => {
  assert.deepEqual(pickStories("Vega", "en", "star").map((story) => story.culture), ["Arabic", "Chinese", "Japanese"]);
  assert.deepEqual(pickStories("Vega", "ja", "star").map((story) => story.culture), ["アラビア語", "中国", "日本"]);
  assert.match(pickStories("Polaris", "en", "star")[1]!.text, /Hōkūpaʻa/);
  assert.deepEqual(pickStories("HR 1788", "en", "star"), []);
  assert.deepEqual(pickStories("constructor", "ja", "constellation"), []);
});
