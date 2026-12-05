// Every constellation has a revision, counted by `pnpm revisions` from the fingerprint of its two pictures: it moves when a picture does, and for nothing else.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { constellation, constellations, RENAMED_IDS, type RevisionsFile } from "../src/constellations.ts";
import { constellationThumbnail } from "../src/thumbnails.ts";
import { SVG_SIZE } from "../scripts/thumbnail-files.ts";
import { LEDGER, NEXT, currentOf, hashOf, readLedger, shippedText, updateLedger } from "../scripts/revisions.mjs";

const entry = (revision: number, version: string, hash: string) => ({ revision, version, hash });
const drawn = (id: string): string => hashOf(`${constellationThumbnail(id, { theme: "light", size: SVG_SIZE })}\n${constellationThumbnail(id, { theme: "dark", size: SVG_SIZE })}`);

describe("the revision ledger, as it is updated", () => {
  const released = { Ori: [entry(1, "1.0.0", "aaaa")], Leo: [entry(1, "1.0.0", "bbbb"), entry(2, "1.2.0", "cccc")] };

  test("leaves every constellation as it was when no picture changed", () => {
    assert.deepEqual(updateLedger(released, { Ori: "aaaa", Leo: "cccc" }), released);
  });

  test("takes a new constellation in at revision 1, marked next until a release stamps it", () => {
    const next = updateLedger(released, { Ori: "aaaa", Leo: "cccc", Cas: "dddd" });
    assert.deepEqual(next.Cas, [entry(1, NEXT, "dddd")]);
    assert.deepEqual(updateLedger(next, { Ori: "aaaa", Leo: "cccc", Cas: "dddd" }, { release: true, version: "1.1.0" }).Cas, [entry(1, "1.1.0", "dddd")]);
  });

  test("gives a constellation whose pictures changed its next revision, and no other", () => {
    const next = updateLedger(released, { Ori: "eeee", Leo: "cccc" });
    assert.deepEqual(next.Ori, [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "eeee")]);
    assert.deepEqual(next.Leo, released.Leo);
    assert.deepEqual(currentOf(next.Ori), { revision: 2, revisedIn: NEXT });
  });

  test("keeps one revision for a drawing changed twice before a release, and none for one changed back", () => {
    const once = updateLedger(released, { Ori: "eeee", Leo: "cccc" });
    const twice = updateLedger(once, { Ori: "ffff", Leo: "cccc" });
    assert.deepEqual(twice.Ori, [entry(1, "1.0.0", "aaaa"), entry(2, NEXT, "ffff")]);
    assert.deepEqual(updateLedger(twice, { Ori: "aaaa", Leo: "cccc" }).Ori, released.Ori);
  });

  test("stamps the revisions marked next with the release's version, and no others", () => {
    const changed = updateLedger(released, { Ori: "eeee", Leo: "cccc" });
    const stamped = updateLedger(changed, { Ori: "eeee", Leo: "cccc" }, { release: true, version: "1.1.0" });
    assert.deepEqual(stamped.Ori, [entry(1, "1.0.0", "aaaa"), entry(2, "1.1.0", "eeee")]);
    assert.deepEqual(stamped.Leo, released.Leo);
  });

  test("does not change the ledger it was given", () => {
    const before = structuredClone(released);
    updateLedger(released, { Ori: "eeee", Leo: "zzzz", Cas: "dddd" }, { release: true, version: "1.1.0" });
    assert.deepEqual(released, before);
  });

  test("refuses a released id that is neither a constellation nor renamed: an id is never removed", () => {
    assert.throws(() => updateLedger(released, { Ori: "aaaa" }), /Leo/);
    assert.deepEqual(updateLedger(released, { Ori: "aaaa", Lyn: "cccc" }, { renamed: { Leo: "Lyn" } }).Lyn, released.Leo);
  });

  test("refuses a rename that would discard either constellation's history", () => {
    assert.throws(() => updateLedger(released, { Ori: "aaaa" }, { renamed: { Leo: "Ori" } }), /Leo to Ori.*already has a revision history/);
  });

  test("ships each id's current revision, the version it first shipped in, and its history", () => {
    const file = JSON.parse(shippedText(released, "1.2.0")) as RevisionsFile;
    assert.equal(file.version, "1.2.0");
    assert.deepEqual(file.constellations.Leo, { revision: 2, revisedIn: "1.2.0", history: released.Leo });
    assert.deepEqual(Object.keys(file.constellations), ["Leo", "Ori"]);
  });

  test("fingerprints the text alone, the same each time", () => {
    assert.equal(hashOf("<svg/>"), hashOf("<svg/>"));
    assert.notEqual(hashOf("<svg/>"), hashOf("<svg />"));
    assert.match(hashOf("<svg/>"), /^[0-9a-f]{16}$/);
  });
});

describe("the revision ledger, as it stands", () => {
  const ledger = readLedger();
  const ids = constellations().map((c) => c.abbreviation);

  test("holds every constellation, at the fingerprint of the pictures it has now (if not: pnpm revisions)", () => {
    for (const id of ids) {
      assert.ok(ledger[id], `${id} is not in ${LEDGER}: run pnpm revisions`);
      assert.equal(ledger[id].at(-1)?.hash, drawn(id), `${id} is drawn differently from its last revision: run pnpm revisions`);
    }
  });

  test("holds no id that is not a constellation: ids are never removed or renamed away", () => {
    for (const id of Object.keys(ledger)) assert.ok(ids.includes(id), `${id} is in ${LEDGER} but is not a constellation`);
    for (const [old, now] of Object.entries(RENAMED_IDS)) {
      assert.ok(!ids.includes(old), `${old} is renamed, so it is no constellation`);
      assert.equal(constellation(old)?.abbreviation, now, `${old} does not give ${now}`);
    }
  });

  test("numbers each constellation's revisions 1, 2, 3 in order, with only the latest marked next", () => {
    for (const [id, entries] of Object.entries(ledger) as [string, { revision: number; version: string }[]][]) {
      assert.deepEqual(entries.map((one) => one.revision), entries.map((_, at) => at + 1), id);
      for (const one of entries.slice(0, -1)) assert.notEqual(one.version, NEXT, `${id}: only the latest revision can be marked ${NEXT}`);
    }
  });

  test("is on the records, each constellation's revision and the version it first shipped in", () => {
    for (const c of constellations()) assert.deepEqual({ revision: c.revision, revisedIn: c.revisedIn }, currentOf(ledger[c.abbreviation]), c.abbreviation);
  });

  test("has no revision marked next once the changelog's Unreleased is empty (a release: run pnpm revisions --release)", () => {
    const log = readFileSync("CHANGELOG.md", "utf8").replace(/\r\n/g, "\n");
    const unreleased = log.split(/^## \[Unreleased\]\n/m)[1]?.split(/^## \[/m)[0]?.trim() ?? "";
    const waiting = Object.entries(ledger).filter(([, entries]) => (entries as { version: string }[]).some((one) => one.version === NEXT)).map(([id]) => id);
    if (unreleased === "") assert.deepEqual(waiting, [], "a release has revisions not yet stamped with its version: run pnpm revisions --release");
  });
});

describe("the shipped revisions.json", () => {
  test("is exported by package.json", () => {
    assert.equal((JSON.parse(readFileSync("package.json", "utf8")) as { exports: Record<string, string> }).exports["./revisions.json"], "./dist/revisions.json");
  });
});
