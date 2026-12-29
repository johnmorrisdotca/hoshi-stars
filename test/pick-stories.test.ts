import assert from "node:assert/strict";
import { test } from "vitest";
import { pickStories } from "../demo/pick-stories.ts";
import { constellations } from "../src/constellations.ts";
import { STAR_NAMES } from "../src/data/stars.ts";

test("every constellation and named star has a culture and a story in both languages", () => {
  const keys = [...constellations().map((c) => c.abbreviation), ...Object.values(STAR_NAMES)];
  for (const key of keys) {
    const en = pickStories(key, "en");
    const ja = pickStories(key, "ja");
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

test("Vega has separate accounts of the weaver and Polaris has a Hawaiian name", () => {
  assert.deepEqual(pickStories("Vega", "en").map((story) => story.culture), ["Arabic", "Chinese", "Japanese"]);
  assert.deepEqual(pickStories("Vega", "ja").map((story) => story.culture), ["アラビア語", "中国", "日本"]);
  assert.match(pickStories("Polaris", "en")[1]!.text, /Hōkūpaʻa/);
  assert.deepEqual(pickStories("HR 1788", "en"), []);
  assert.deepEqual(pickStories("constructor", "ja"), []);
});
