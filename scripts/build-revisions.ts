// Counts each constellation's revision from the fingerprint of its two pictures, keeps scripts/revisions.json, and writes src/data/revisions.ts.
// Run it with `pnpm revisions`. At a release, after the version is bumped and the CHANGELOG's Unreleased is moved, `pnpm revisions --release`
// stamps the revisions marked `next` with package.json's version.
import { readFileSync, writeFileSync } from "node:fs";

import { constellations, RENAMED_IDS } from "../src/constellations.ts";
import { constellationThumbnail } from "../src/thumbnails.ts";
import { SVG_SIZE } from "./thumbnail-files.ts";
import { currentOf, hashOf, readLedger, updateLedger, writeLedger } from "./revisions.mjs";

const release = process.argv.includes("--release");
const version = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;
const ids = constellations().map((c) => c.abbreviation);
const hashes = Object.fromEntries(ids.map((id) => [id, hashOf(`${constellationThumbnail(id, { theme: "light", size: SVG_SIZE })}\n${constellationThumbnail(id, { theme: "dark", size: SVG_SIZE })}`)]));
const ledger = updateLedger(readLedger(), hashes, { renamed: { ...RENAMED_IDS }, release, version });
writeLedger(ledger);

const rows = ids.map((id) => `${id}|${currentOf(ledger[id]).revision}|${currentOf(ledger[id]).revisedIn}`);
writeFileSync("src/data/revisions.ts", `// Made by scripts/build-revisions.ts (pnpm revisions) from scripts/revisions.json. Do not edit by hand.
// One row a constellation: IAU abbreviation | revision | the package version that revision first shipped in.
export const REVISION_ROWS = \`${rows.join("\n")}\`;\n`);
console.log(`${ids.length} constellations: ${Object.values(ledger).filter((entries) => entries.some((one) => one.version === "next")).length} waiting for a release`);
