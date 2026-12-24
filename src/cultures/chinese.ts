// The traditional Chinese sky: the Three Enclosures and the Twenty-Eight Mansions as asterisms (星官) of Bright Star Catalogue stars, with their names in Traditional and Simplified characters and in pinyin (the 88 IAU constellations' Chinese names are in the Western culture).
// Its own entry point (`@johnmorrisdotca/hoshi-stars/cultures/chinese`). Pure: no DOM, no state beyond the parsed rows.
import { defineCulture, type Asterism } from "../culture.ts";
import { CHINESE_ROWS } from "../data/culture-chinese.ts";

// The five missing or ambiguous determinative stars, matched to the Bright Star Catalogue from Chiu's table 5 (see NOTICE.md).
const DETERMINATIVE_HR: Readonly<Record<string, number | undefined>> = {
  "di1-xiu4": 5531,   // 氐宿, α² Lib
  "dou3-xiu4": 7039,  // 斗宿, φ Sgr
  "niu2-xiu4": 7776,  // 牛宿, β Cap
  "zi1-xiu4": 1879,   // 觜宿, λ Ori
  "shen1-xiu4": 1948, // 參宿, 50 Ori
};

/** Each star's number, from the row's numbers in the order the stars first come in its chains (0 for a star with none). */
function numbersOf(chains: string, numbered: string): Record<number, number> {
  const order = [...new Set(chains.split(/[;-]/).map(Number))];
  const numbers = numbered.split(" ").map(Number);
  const out: Record<number, number> = {};
  order.forEach((hr, i) => {
    if (numbers[i]! > 0) out[hr] = numbers[i]!;
  });
  return out;
}

/**
 * The traditional Chinese sky as a culture: about 246 asterisms, the 28 mansions first. Each lists the stars of it that are in the Bright Star Catalogue, with each star's number in it (`numbers`: 角宿一 is 1); where the asterism has
 * more stars than we have (fainter than magnitude 6.0, or not named with a catalogue number in Wikidata: the data cannot tell which) `missing` says
 * at least how many, and the figure draws only the stars we have. The English name, `names.ja` (the Japanese label: Wikidata's on 38 asterisms, and on 23 more the Traditional name with the characters that have a standard Japanese form written in it, 參旗 as 参旗, or 騰蛇 for 螣蛇; a name with nothing to change has none; it waits for a native reader) and `partOf` (the enclosure or mansion) are Wikidata's, where it has them. The lines are our own joins of those stars, not the traditional drawing. Pass it to `constellations`, `constellation`, `starsIn`, `figures` or `figureOf`.
 *
 * @example
 * ```ts
 * import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
 * import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";
 *
 * const dipper = figureOf("北斗", chinese);
 * console.log(dipper.asterism.readings.zh, dipper.stars.map((s) => s.name));
 * console.log(chinese.find("華蓋")?.names.en, chinese.find("華蓋")?.partOf); // "Canopy of the Emperor", "purple-forbidden"
 * ```
 */
export const chinese = defineCulture("chinese", { en: "Traditional Chinese (Three Enclosures, Twenty-Eight Mansions)", ja: "中国の伝統 (三垣二十八宿)" }, (): Asterism[] =>
  CHINESE_ROWS.split("\n").map((row): Asterism => {
    const [id, hant, hans, pinyin, english, group, part, missing, chains, numbered, ja] = row.split("|") as [string, string, string, string, string, string, string, string, string, string, string | undefined];
    const determinativeHr = DETERMINATIVE_HR[id];
    return {
      id,
      name: hant,
      names: { "zh-Hant": hant, "zh-Hans": hans, ...(english === "" ? {} : { en: english }), ...(ja === undefined || ja === "" ? {} : { ja }) },
      readings: { zh: pinyin },
      aka: [],
      about: "",
      kind: group === "" ? "asterism" : "mansion",
      group: group === "" ? undefined : group,
      ...(part === "" ? {} : { partOf: part }),
      missing: Number(missing),
      chains: chains.split(";").map((chain) => chain.split("-").map(Number)),
      numbers: numbersOf(chains, numbered),
      ...(determinativeHr === undefined ? {} : { determinativeHr }),
    };
  }),
);
