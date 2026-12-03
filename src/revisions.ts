// Ids that were renamed, and the types of revisions.json. A constellation's id (its IAU abbreviation) is permanent: it is never removed, and never renamed so that it stops working.

/**
 * The constellations that were renamed, each old id (an IAU abbreviation) with the id it became. An old id keeps working: `constellation()`, `starsIn()` and `constellationThumbnail()`
 * find the new constellation by it, and the picture files are written under both. Empty until a constellation is renamed.
 *
 * @example
 * ```ts
 * import { RENAMED_IDS } from "@johnmorrisdotca/hoshi-stars/constellations";
 *
 * const saved = "an-id-you-stored";
 * console.log(RENAMED_IDS[saved] ?? saved); // the constellation's id now, however it was named when you stored it
 * ```
 */
export const RENAMED_IDS: Readonly<Record<string, string>> = {};

/**
 * One drawing of a constellation's pictures, as `revisions.json` lists it.
 *
 * @example
 * ```ts
 * import type { ConstellationRevision } from "@johnmorrisdotca/hoshi-stars/constellations";
 *
 * const first: ConstellationRevision = { revision: 1, version: "1.0.0", hash: "0123456789abcdef" };
 * console.log(first.version);
 * ```
 */
export interface ConstellationRevision {
  /** 1 for the first drawing, then 2, 3 and on. */
  revision: number;
  /** The package version this drawing first shipped in. */
  version: string;
  /** A fingerprint of the constellation's light and dark pictures (the first 16 hex digits of the SHA-256 of the two SVGs): it changes when a picture does, and for nothing else. */
  hash: string;
}

/**
 * The file `@johnmorrisdotca/hoshi-stars/revisions.json`: for every constellation, the revision it is at now, the version that revision first shipped in, and every revision it has had.
 * A release that redraws a constellation's pictures adds a revision, and the changelog names the constellation.
 *
 * @example
 * ```ts
 * import type { RevisionsFile } from "@johnmorrisdotca/hoshi-stars/constellations";
 *
 * const file: RevisionsFile = { version: "1.0.0", constellations: { Ori: { revision: 1, revisedIn: "0.10.0", history: [{ revision: 1, version: "0.10.0", hash: "0123456789abcdef" }] } } };
 * console.log(file.constellations.Ori.revision);
 * ```
 */
export interface RevisionsFile {
  /** The package version the file belongs to. */
  version: string;
  constellations: Record<string, { revision: number; revisedIn: string; history: ConstellationRevision[] }>;
}
