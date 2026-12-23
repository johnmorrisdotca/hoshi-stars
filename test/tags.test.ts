import assert from "node:assert/strict";
import { test } from "vitest";
import { catalogueCounts, catalogueStars } from "../src/catalogue.ts";
import { nearbyLayer } from "../src/catalogue-nearby.ts";
import { deepSky as ngcIc } from "../src/deep-sky-ngc-ic.ts";
import { deepSky, deepSkyObject, messier } from "../src/deep-sky.ts";
import { findName, nameRows, searchNames } from "../src/names.ts";
import { searchNames as searchNamed } from "../src/names-named.ts";
import { searchNgcIc } from "../src/names-ngc-ic.ts";
import { starTags, TAGS, type HoshiTag } from "../src/tags.ts";

test("every kind has both names, a reading, search words and a parent that exists, with no loop", () => {
  const byId = new Map<string, HoshiTag>(TAGS.map((tag) => [tag.id, tag]));
  assert.equal(byId.size, TAGS.length);
  for (const tag of TAGS) {
    assert.match(tag.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.match(tag.reading, /^[\p{Script=Hiragana}ー]+$/u, tag.id);
    for (const lang of ["en", "ja"] as const) {
      assert.ok(tag[lang].trim(), `${tag.id}: no ${lang} name`);
      assert.ok(tag.search[lang].length > 0 && tag.search[lang].every((word) => word.trim()), `${tag.id}: no ${lang} search word`);
    }
    const seen = new Set([tag.id]);
    for (let parent = tag.parent; parent !== undefined; parent = byId.get(parent)?.parent) {
      assert.ok(byId.has(parent) && !seen.has(parent), `${tag.id}: ${parent}`);
      seen.add(parent);
    }
  }
});

test("every record has a kind, sorted with its broader kinds, and every kind is used", () => {
  const byId = new Map<string, HoshiTag>(TAGS.map((tag) => [tag.id, tag]));
  const used = new Set<string>();
  for (const record of [...nameRows(), ...ngcIc(), ...catalogueStars({ layers: ["bright", nearbyLayer] })]) {
    const tags = record.tags ?? [];
    assert.ok(tags.length > 0, record.id);
    assert.deepEqual(tags, [...new Set(tags)].sort(), record.id);
    for (const id of tags) {
      const parent = byId.get(id)!.parent;
      if (parent !== undefined) assert.ok(tags.includes(parent), `${record.id}: ${id}`);
      used.add(id);
    }
  }
  assert.deepEqual([...used].sort(), [...byId.keys()].sort());
});

test("a star's kind follows the luminosity class of its spectral type", () => {
  assert.deepEqual(starTags("M1-2Ia-Iab"), ["red-supergiant", "star", "supergiant"]);
  assert.deepEqual(starTags("B8Ia"), ["star", "supergiant"]);
  assert.deepEqual(starTags("K1.5IIIFe-0.5"), ["giant", "star"]);
  assert.deepEqual(starTags("M5.5eV"), ["main-sequence-star", "red-dwarf", "star"]);
  assert.deepEqual(starTags("A1Vm"), ["main-sequence-star", "star"]);
  assert.deepEqual(starTags("F5IV-V"), ["star", "subgiant"]);
  assert.deepEqual(starTags("DA2"), ["star", "white-dwarf"]);
  assert.deepEqual(starTags("Am"), ["star"]);
  assert.deepEqual(starTags(undefined), ["star"]);
});

test("nebulae carry the kinds Wikidata states", () => {
  assert.deepEqual(deepSkyObject("M42")!.tags, ["deep-sky-object", "emission-nebula", "nebula", "reflection-nebula"]);
  assert.deepEqual(deepSkyObject("M57")!.tags, ["deep-sky-object", "nebula", "planetary-nebula"]);
  assert.deepEqual(deepSky({ tag: "reflection-nebula" }).map((o) => o.id), ["M42", "M43", "M78"]);
  assert.equal(deepSky({ tag: ["open-cluster", "globular-cluster"] }).length, deepSky({ tag: "cluster" }).length);
  assert.equal(deepSky({ tag: "globular-cluster" }).length, deepSky({ type: "globular cluster" }).length);
});

test("a search finds a kind by its names in both languages, after the names that match", () => {
  for (const query of ["Planetary nebula", "planetary-nebula", "惑星状星雲", "わくせいじょうせいうん"]) {
    assert.deepEqual(searchNames(query).map((row) => row.id).sort(), ["m27", "m57", "m76", "m97"], query);
  }
  const globular = searchNames("球状星団", { limit: 40 });
  assert.equal(globular.length, messier().filter((o) => o.type === "globular cluster").length);
  assert.ok(searchNames("red supergiant").some((row) => row.id === "betelgeuse"));
  assert.ok(searchNames("赤色超巨星").some((row) => row.id === "antares"));
  assert.ok(searchNamed("red supergiant").some((row) => row.id === "betelgeuse"));
  assert.ok(searchNgcIc("emission nebulae").every((row) => row.tags.includes("emission-nebula")));
  assert.equal(searchNames("Orion nebula")[0]?.id, "m42");
  assert.ok(searchNames("orion nebulae").every((row) => row.constellation === "Ori" && row.tags.includes("nebula")));
  assert.equal(searchNames("Betelgeuse")[0]?.id, "betelgeuse");
  assert.equal(findName("red supergiant"), undefined);
  assert.deepEqual(searchNames("zorpazoid"), []);
});

test("a tag narrows a search and the lists, and an empty search with one lists it", () => {
  assert.deepEqual(searchNames("", { tag: "reflection-nebula" }).map((row) => row.id).sort(), ["m42", "m43", "m78"]);
  assert.deepEqual(searchNames("orion", { tag: "galaxy" }), []);
  assert.deepEqual(searchNames(""), []);
  assert.ok(nameRows({ kinds: ["star"], tag: "supergiant" }).every((row) => row.tags.includes("supergiant")));
  assert.ok(catalogueStars({ layers: [nearbyLayer], tag: "white-dwarf" }).length > 0);
});

test("the catalogue counts its stars by kind", () => {
  const [bright] = catalogueCounts();
  assert.equal(bright!.tags.star, bright!.stars);
  assert.equal(bright!.tags["red-supergiant"], catalogueStars({ tag: "red-supergiant" }).length);
});
