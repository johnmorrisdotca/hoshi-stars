import { ruby } from "@johnmorrisdotca/kazoku-ui/ruby";

/** The constellation table pairs a kana stem with 座 (ざ); other names use their recorded whole reading. */
export function nameRuby(name: string, reading: string): string {
  const parts = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+座$/u.test(name) && reading.endsWith("ざ")
    ? [{ char: name.slice(0, -1), reading: reading.slice(0, -1) }, { char: "座", reading: "ざ" }]
    : undefined;
  return ruby(name, reading, parts);
}
