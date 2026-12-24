// The kind tags that stars and deep-sky objects can be searched by: the vocabulary, how a record gets its tags, and matching typed text against them. Pure: no data tables, no DOM, no clock.
import { luminosityClass } from "./spectral.ts";

/**
 * The ID of a kind tag; once published it never changes.
 *
 * @example
 * ```ts
 * import { type HoshiTagId } from "@johnmorrisdotca/hoshi-stars";
 *
 * const id: HoshiTagId = "globular-cluster";
 * console.log(id);
 * ```
 */
export type HoshiTagId = "star" | "main-sequence-star" | "subgiant" | "giant" | "red-giant" | "supergiant" | "red-supergiant" | "white-dwarf" | "red-dwarf" | "deep-sky-object" | "cluster" | "open-cluster" | "globular-cluster" | "galaxy" | "nebula" | "emission-nebula" | "reflection-nebula" | "planetary-nebula" | "supernova-remnant";

/**
 * One kind: its name in English and Japanese, the Japanese reading, the broader kind it belongs to, and other words that match it.
 *
 * @example
 * ```ts
 * import { TAGS, type HoshiTag } from "@johnmorrisdotca/hoshi-stars";
 *
 * const kind: HoshiTag = TAGS.find((tag) => tag.id === "red-supergiant")!;
 * console.log(kind.en, kind.ja, kind.parent);
 * ```
 */
export interface HoshiTag {
  /** The ID. */
  readonly id: HoshiTagId;
  /** The name in English. */
  readonly en: string;
  /** The name in Japanese. */
  readonly ja: string;
  /** How the Japanese name is read, in kana. */
  readonly reading: string;
  /** The broader kind, which a record of this kind carries too. */
  readonly parent?: HoshiTagId;
  /** Other search words for the kind, by language. */
  readonly search: Readonly<Record<"en" | "ja", readonly string[]>>;
}

/**
 * Which kinds to keep: one ID, or a list (a record with any of them is kept).
 *
 * @example
 * ```ts
 * import { deepSky, type TagSelection } from "@johnmorrisdotca/hoshi-stars/deep-sky";
 *
 * const clusters: TagSelection = ["open-cluster", "globular-cluster"];
 * console.log(deepSky({ tag: clusters }).length);
 * ```
 */
export type TagSelection = HoshiTagId | readonly HoshiTagId[];

/**
 * Every kind, with broader kinds before narrower ones in each group.
 *
 * @example
 * ```ts
 * import { TAGS } from "@johnmorrisdotca/hoshi-stars";
 *
 * console.log(TAGS.map((tag) => `${tag.en}: ${tag.ja}`).join(", "));
 * ```
 */
export const TAGS: readonly HoshiTag[] = [
  { id: "star", en: "Star", ja: "恒星", reading: "こうせい", search: { en: ["stars"], ja: ["星", "ほし"] } },
  { id: "main-sequence-star", en: "Main-sequence star", ja: "主系列星", reading: "しゅけいれつせい", parent: "star", search: { en: ["main sequence stars", "main sequence"], ja: ["主系列"] } },
  { id: "subgiant", en: "Subgiant", ja: "準巨星", reading: "じゅんきょせい", parent: "star", search: { en: ["subgiants", "subgiant star", "subgiant stars"], ja: ["じゅんきょせい"] } },
  { id: "giant", en: "Giant star", ja: "巨星", reading: "きょせい", parent: "star", search: { en: ["giant stars", "giants", "giant"], ja: ["巨大な星"] } },
  { id: "red-giant", en: "Red giant", ja: "赤色巨星", reading: "せきしょくきょせい", parent: "giant", search: { en: ["red giants", "red giant star", "red giant stars"], ja: ["赤い巨星"] } },
  { id: "supergiant", en: "Supergiant", ja: "超巨星", reading: "ちょうきょせい", parent: "star", search: { en: ["supergiants", "supergiant star", "supergiant stars"], ja: ["ちょう巨星"] } },
  { id: "red-supergiant", en: "Red supergiant", ja: "赤色超巨星", reading: "せきしょくちょうきょせい", parent: "supergiant", search: { en: ["red supergiants", "red supergiant star", "red supergiant stars"], ja: ["赤い超巨星"] } },
  { id: "white-dwarf", en: "White dwarf", ja: "白色矮星", reading: "はくしょくわいせい", parent: "star", search: { en: ["white dwarfs", "white dwarf stars", "white dwarves"], ja: ["白色わい星"] } },
  { id: "red-dwarf", en: "Red dwarf", ja: "赤色矮星", reading: "せきしょくわいせい", parent: "main-sequence-star", search: { en: ["red dwarfs", "red dwarf stars", "red dwarves"], ja: ["赤色わい星"] } },
  { id: "deep-sky-object", en: "Deep-sky object", ja: "ディープスカイ天体", reading: "でぃーぷすかいてんたい", search: { en: ["deep-sky objects", "deep sky"], ja: ["ディープスカイ", "星雲星団"] } },
  { id: "cluster", en: "Star cluster", ja: "星団", reading: "せいだん", parent: "deep-sky-object", search: { en: ["star clusters", "clusters", "cluster"], ja: ["星の集まり"] } },
  { id: "open-cluster", en: "Open cluster", ja: "散開星団", reading: "さんかいせいだん", parent: "cluster", search: { en: ["open clusters", "open star cluster"], ja: ["散開"] } },
  { id: "globular-cluster", en: "Globular cluster", ja: "球状星団", reading: "きゅうじょうせいだん", parent: "cluster", search: { en: ["globular clusters", "globular star cluster", "globular"], ja: ["球状"] } },
  { id: "galaxy", en: "Galaxy", ja: "銀河", reading: "ぎんが", parent: "deep-sky-object", search: { en: ["galaxies"], ja: ["ギャラクシー"] } },
  { id: "nebula", en: "Nebula", ja: "星雲", reading: "せいうん", parent: "deep-sky-object", search: { en: ["nebulae", "nebulas"], ja: ["ネビュラ"] } },
  { id: "emission-nebula", en: "Emission nebula", ja: "輝線星雲", reading: "きせんせいうん", parent: "nebula", search: { en: ["emission nebulae", "H II region", "H II regions", "HII region"], ja: ["HII領域", "電離水素領域"] } },
  { id: "reflection-nebula", en: "Reflection nebula", ja: "反射星雲", reading: "はんしゃせいうん", parent: "nebula", search: { en: ["reflection nebulae"], ja: ["反射する星雲"] } },
  { id: "planetary-nebula", en: "Planetary nebula", ja: "惑星状星雲", reading: "わくせいじょうせいうん", parent: "nebula", search: { en: ["planetary nebulae"], ja: ["わくせい状星雲"] } },
  { id: "supernova-remnant", en: "Supernova remnant", ja: "超新星残骸", reading: "ちょうしんせいざんがい", parent: "nebula", search: { en: ["supernova remnants"], ja: ["超新星の残がい"] } },
];

let parents: Map<HoshiTagId, HoshiTagId | undefined> | undefined;
/** The kinds plus all their broader kinds, sorted and without duplicates. */
export function tagIds(...kinds: HoshiTagId[]): readonly HoshiTagId[] {
  parents ??= new Map(TAGS.map((tag) => [tag.id, tag.parent]));
  const all = new Set(kinds);
  for (const kind of all) {
    const parent = parents.get(kind);
    if (parent !== undefined) all.add(parent);
  }
  return Object.freeze([...all].sort());
}

const made = new Map<string, readonly HoshiTagId[]>();
/**
 * The kinds of a star, from the luminosity class in its spectral type. A type with no class, or no type at all, gives only `star`. "Red" means spectral class M.
 *
 * @param spectralType - The spectral type as the catalogue prints it (`M1-2Ia-Iab`), or `undefined`.
 * @returns The IDs, sorted, broader kinds included.
 *
 * @example
 * ```ts
 * import { starTags } from "@johnmorrisdotca/hoshi-stars";
 *
 * console.log(starTags("M1-2Ia-Iab").join(", ")); // red-supergiant, star, supergiant
 * ```
 */
export function starTags(spectralType: string | undefined): readonly HoshiTagId[] {
  const type = spectralType?.trim() ?? "";
  const found = made.get(type);
  if (found !== undefined) return found;
  const size = type === "" ? undefined : luminosityClass(type);
  const red = /^(sd|g|d|c)?M/.test(type);
  const kind: HoshiTagId =
    size === "D" ? "white-dwarf"
    : size === "V" ? (red ? "red-dwarf" : "main-sequence-star")
    : size === "IV" ? "subgiant"
    : size === "III" || size === "II" ? (red ? "red-giant" : "giant")
    : size === "I" || size === "Ia" || size === "Iab" || size === "Ib" ? (red ? "red-supergiant" : "supergiant")
    : "star";
  const tags = tagIds(kind);
  made.set(type, tags);
  return tags;
}

/** Whether a record's kinds match a selection; an empty selection matches every record. */
export function matchesTagSelection(tags: readonly HoshiTagId[], selection: TagSelection | undefined): boolean {
  if (selection === undefined) return true;
  return typeof selection === "string" ? tags.includes(selection) : selection.some((id) => tags.includes(id));
}

const words = (text: string): string[] => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}ー]+/gu) ?? [];

let terms: Map<string, HoshiTagId[]> | undefined;
/** A matcher for typed text: the text must consist of whole names or search words of the record's kinds, plus words from the record's names, with at least one kind. */
export function tagMatcher(query: string): (tags: readonly HoshiTagId[], names: () => readonly string[]) => boolean {
  if (terms === undefined) {
    terms = new Map();
    for (const tag of TAGS) {
      for (const term of [tag.id, tag.en, tag.ja, tag.reading, ...tag.search.en, ...tag.search.ja]) {
        const key = words(term).join("");
        const ids = terms.get(key) ?? [];
        ids.push(tag.id);
        terms.set(key, ids);
      }
    }
  }
  const typed = words(query);
  // most texts are names: with no kind in them, no record needs reading
  const possible = typed.some((_, from) => typed.some((__, to) => to >= from && terms!.has(typed.slice(from, to + 1).join(""))));
  return (tags, names) => {
    if (!possible) return false;
    let nameWords: Set<string> | undefined;
    const covers = (from: number, tagged: boolean): boolean => {
      if (from === typed.length) return tagged;
      for (let to = typed.length; to > from; to--) {
        if (terms!.get(typed.slice(from, to).join(""))?.some((id) => tags.includes(id)) === true && covers(to, true)) return true;
      }
      nameWords ??= new Set(names().flatMap(words));
      return nameWords.has(typed[from]!) && covers(from + 1, tagged);
    };
    return covers(0, false);
  };
}
