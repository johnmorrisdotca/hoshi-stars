// The Japanese names of the black holes that have one in use, by black-hole id, each with its reading in hiragana: typed by hand from the Astronomical Society of Japan's 天文学辞典 (astro-dic.jp) and the National Astronomical Observatory of Japan's news pages (a name is not copyrightable; the sources and the dates read are in NOTICE.md).
// A black hole with no entry has no Japanese name in use that we can source.

/** The Japanese name and reading of each black hole that has one, by black-hole id. */
export const BLACK_HOLE_NAMES_JA: Readonly<Record<string, readonly [name: string, reading: string]>> = {
  "cygnus-x-1": ["はくちょう座X-1", "はくちょうざえっくす1"],
  "sagittarius-a": ["いて座A*", "いてざえーすたー"],
};
