---
title: 確かさ、外部のデータ、バージョン
section: explanation
order: 34
description: 星の値の確かさ、外部のデータ、ほかの言語向けのデータ、バージョン、制限、開発時の検査を説明します。
---

[English](../data-and-trust.md)

## 星の値の確かさ

`@johnmorrisdotca/hoshi-stars/accuracy` は、すべての明るい星と近くの星について、位置、等級、色、視差、固有運動がそれぞれどのカタログの値か、そのカタログが示す誤差（示さない場合は、印刷された最後の桁の大きさ。推測の誤差は使いません）、評価を返します。**A** は距離が5%未満で分かり位置が現代のもの、**B** は距離が20%以内、**C** はそれ以外です。データは読み込みません。`stars`、`nearbyStars`、`nearest` は `minGrade` を受け取り、宇宙の距離の検索は、答えごとに `range` を付け、2つの答えが `tied`（区別できない）かを示します。ルールと評価ごとの数は[ガイド](accuracy.md)にあります。

```ts
import { starByName, stars } from "@johnmorrisdotca/hoshi-stars";
import { starAccuracy } from "@johnmorrisdotca/hoshi-stars/accuracy";

const sirius = starAccuracy(starByName("Sirius")!);
console.log(sirius.grade, sirius.parallax.source, sirius.distance.quality);  // A GCTP good
console.log(starAccuracy(starByName("Rigel")!).grade);                       // C
console.log(stars({ minGrade: "A" }).length, stars().length);                 // 68 5080
```

`@johnmorrisdotca/hoshi-stars/catalogue` は、階層をまとめて1つの一覧にします。星は1回だけで、変わらない ID（シリウスは `hr-2491`、プロキシマ・ケンタウリは `gctp-3278`）、評価、距離の範囲があります。読み込むのは明るい星だけ（gzip で147 kB）で、近くの星（`/catalogue/nearby` の `nearbyLayer`。さらに246 kB）と、ページが読み込んだ暗い星（`/catalogue/faint` の `faintLayer(stars)`。さらに35 kB）は、`layers` で渡すレイヤーです。階層と評価ごとの主な数は次のとおりです。

| 階層 | 星の数 | 評価 A | 評価 B | 評価 C | 出典 | ライセンス |
| --- | --- | --- | --- | --- | --- | --- |
| 明るい星（メインの読み込み） | 5,080 | 68 | 452 | 4,560 | Yale Bright Star Catalogue、Yale の視差 | パブリックドメイン（慣例として、出典表示）。Yale の視差は出典表示 |
| 近くの星（`/nearby`） | 5,593 | 239 | 1,288 | 4,066 | Yale の視差、2MASS と UCAC4 の位置 | 出典表示（`NOTICE.md`） |
| 暗い星（`/faint`） | 2,461,864 | 0 | 0 | 2,461,864 | UCAC4、APASS の等級 | 無料、引用が必要（`NOTICE.md`） |
| **3つすべて（星は1回ずつ）** | **2,470,355** | **307** | **1,740** | **2,468,308** | | |

暗い星には視差がないので評価 C です。近くの星でもある暗い星2,182個は1回だけ数えます。よくある誤差、各レイヤーのコスト、星を1回だけ数える方法は[ガイド](accuracy.md)にあります。

```js
import { catalogueCounts, catalogueStar, catalogueStars } from "@johnmorrisdotca/hoshi-stars/catalogue";

console.log(`${catalogueStars().length} bright stars load with /catalogue`);

const { nearbyLayer } = await import("@johnmorrisdotca/hoshi-stars/catalogue/nearby");
const layers = ["bright", nearbyLayer];
for (const count of catalogueCounts({ layers })) console.log(`${count.layer}: ${count.stars} stars, A ${count.grades.A}, B ${count.grades.B}, C ${count.grades.C}`);

const proxima = catalogueStar("gctp-3278", { layers });
const [near, far] = proxima.distance.lightYearsRange;
console.log(`${proxima.id} ${proxima.name}: ${proxima.layer} tier, grade ${proxima.grade}, ${near.toFixed(2)} to ${far.toFixed(2)} light-years`);

const sure = catalogueStars({ layers, minGrade: "A", magnitude: 9 });
console.log(`${sure.length} grade A stars to magnitude 9, the faintest ${sure.at(-1).name ?? sure.at(-1).id}`);
```

## 外部のデータ

パッケージは描くだけで、データは使う側が用意します。`@johnmorrisdotca/hoshi-stars/door` は、外部の星（とディープスカイ天体）を**ソース**として受け取ります。ソースは、ライセンスと出典を持つ小さなオブジェクトなので、ページはいつでも画面にあるのが誰のデータかを示せます。ソースがなければ、これまでと同じように、パッケージ自身の Yale と UCAC4 のデータから描きます。渡すソースは非営利のみや同一条件で共有でもかまいません。出典の行にはライセンスの横にそう表示され、パッケージがそれを同梱することはありません。

```js
import { creditLine, starSky } from "@johnmorrisdotca/hoshi-stars/door";

// A source of your own: here two stars in one tile, held in memory. A real one would fetch its tiles from a server, and says whose they are and under what licence.
const mine = {
  kind: "tiles",
  info: {
    id: "my-stars",
    name: { en: "My stars", ja: "私の星" },
    credit: { en: "My stars, A. Person (2026)", ja: "私の星（A. Person、2026年）" },
    licence: { name: "CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", nonCommercial: true },
    url: "https://example.org/my-stars",
    retrieved: "2026-11-10",
  },
  need: () => ["tile-0"],
  load: async () => {
    const column = (values) => Float64Array.from(values);
    return { id: { level: 0, band: 0, column: 0 }, count: 2, rightAscension: column([83.8, 83.9]), declination: column([-5.4, -5.3]), magnitude: column([9.1, 10.4]), colourIndex: column([0.6, NaN]) };
  },
  bytes: (tile) => tile.count * 32,
};

const sky = starSky({ sources: [mine] });
const orion = { rightAscension: 83.8, declination: -5.4, radius: 1 };
await sky.load(orion, 12);
const { stars } = sky.stars(orion, 12);
console.log(`${stars.length} stars, the brightest of magnitude ${stars[0].magnitude}`);
console.log(creditLine(sky.credits(), "en"));
console.log(creditLine(sky.credits(), "ja"));

sky.enable("my-stars", false);
console.log(`${sky.stars(orion, 12).stars.length} stars with the source off`);
```

`starSky` は、すべてのソースから空の一部のタイルを読み込みます。上限は全体で48 MB、ソースごとの同時読み込みは6件までで、止まっている間は何も送りません。`remove()`、`enable(id, false)`、`ownOnly(true)` は外部のソースをオフにし、読み込みを中止してタイルを解放します。`ucac4Source` はパッケージ自身の暗い星をソースにしたもの、`faintSky` はそのソース1つの `starSky`、`withObjects` は手持ちの記録からディープスカイ天体を追加し、`ownCredit` と `OWN_SOURCES` はパッケージ自身の出典を返し、`SkyPictureSource` はタイルに分けた空の画像の形です。形とルールは[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります。

## ほかの言語向けのデータ

リリースごとに、データを CSV と Parquet のファイルで添付します。スキーマ、チェックサム、表ごとに必要な出典の説明が付くので、Python、R、Rust はこのパッケージなしで読み込めます（[データファイル](data-files.md)）。自分のサーバーで問い合わせに答えるには[自分でサーバーを動かす](serve-it-yourself.md)をご覧ください。こちらでは何もホストしません。

## バージョン

1.0.0 からは[セマンティックバージョニング](https://semver.org/)に従います。

| バージョン | 変わる内容 |
| --- | --- |
| パッチ（1.0.**1**） | 絵を変えない修正。 |
| マイナー（1.**1**.0） | 新しい星、星座、天体、描き直した絵、新しいオプション。描き直した星座は必ず[変更履歴](../../../CHANGELOG.md)に名前を載せ、`revisions.json` の `revision` を上げます。 |
| メジャー（**2**.0.0） | ID やエクスポートの削除、API の互換性を壊す変更。 |

ID は約束です。星座の IAU の略号、星のカタログ番号、ディープスカイ天体の名前は削除せず、使えなくなるような名前の変更もしません。星座の名前を変えた場合も、古い略号で同じ星座が見つかり、`RENAMED_IDS`（`/constellations`）に載せます。

各星座には `revision`（1、2、3…）と、今の絵が最初に出たバージョン `revisedIn` があります。どちらも星座の記録に入っていて、`@johnmorrisdotca/hoshi-stars/revisions.json` が全履歴を持ちます。revision は星座の2枚の絵（明るいものと暗いもの。`thumbnails/svg/<look>/<abbreviation>.svg`）に対するものです。星の姿の絵と星座の文化の絵は数えません。

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn); // 1 0.10.0
```

ページの絵を今とまったく同じ見た目にしておきたい場合は、範囲指定や `@1` ではなく、正確なバージョンに固定してください（`"@johnmorrisdotca/hoshi-stars": "1.0.0"`、CDN のアドレスなら `hoshi-stars@1.0.0`）。古いバージョンは npm と CDN に残ります。パッケージの中に古い絵は残しません。

## 制限

Hoshi Stars は、学ぶ、教える、比べる、星図を描くためのものです。望遠鏡を向ける、航法、1分角より正確な位置が必要な作業のためのものではありません。各数値の限界は次のとおりです。

- **既定は明るい星だけです**。メインの読み込みには、Yale Bright Star Catalogue の実視6.0等までの5,080個が入っています。UCAC4 の12等までの暗い星は、タイルに分けた別の読み込みです。
- **位置**。`/sky` は星の高度と方位角を約1分角で返します。章動、光行差、視差は含まず、星自身の固有運動は指定したときだけ加えます（`starPosition(star, when)`）。
- **距離と大きさ**。距離は視差から求め、誤差が付きます。遠い星の多くでは、誤差が視差と同じくらいあります。星の大きさ、温度、光度は不確かさつきの推定です。標準誤差1つ分の範囲に、CHARA Array が分解した43個の星のうち33個の測定値が入るので、約4つに1つは外れます（どれかは[星の姿のガイド](star-profile.md)にあります）。
- **星座の文化**。中国の図の線は独自に結んだもので、伝統的な図ではありません。データにない星（6.0等より暗いか、Wikidata にカタログ番号がない星）がある図は足りないまま描き、`missing` が何個足りないかを示します。中国の星官は Wikidata から読んでいます。学んで比べるためのもので、どの伝統についての権威でもありません。
- **データの利用条件**。[NOTICE.md](../../../NOTICE.md) に各出典の条件があります。いくつかはライセンスを示していません。どれがそうか、所有者が2026-11-10に権利者へ条件の確認を依頼したこと、返事があるまで何を使うかも NOTICE.md にあります。

## 開発時の検査

`pnpm check` は Biome のリント、TypeScript の厳密な型検査、ビルド、Vitest のカバレッジ下限、配布パッケージを検査します。リントや型検査を個別に実行するには `pnpm lint` または `pnpm typecheck` を使います。単体テストは `pnpm test`、`coverage/` のカバレッジレポートは `pnpm test:coverage` で実行できます。

`pnpm test:demo` は Chromium と WebKit で Playwright を実行します。Chromium ではデスクトップとスマートフォンの幅で axe によるアクセシビリティ検査を行います。Linux x64 の Chromium では、オリオン座の星図と全天図の画像も比較します。その他の検査と基準画像の更新方法は[コントリビューターガイド](../../../CONTRIBUTING.md)を参照してください。
