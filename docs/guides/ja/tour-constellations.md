---
title: 星座、境界、星座の文化
section: explanation
order: 30
description: 88星座、星座の絵、全天の地図、境界、線、星座の文化を説明します。
---

[English](../tour-constellations.md)

## 88の星座

星座は別のエントリーポイントで、gzip で約2 kB なので、明るい星のエントリーは小さいままです。各星座には、IAU の略号、ラテン語の名前と属格、英語の名前、日本語の名前とひらがなの読み（`おおいぬ座`、`おおいぬざ`）があります。

```ts
import { constellation, constellations, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";

const dog = constellation("CMa")!;            // or "Canis Major", "Great Dog", "おおいぬ座", in any case
console.log(dog.name, dog.genitive, dog.english, dog.japanese, dog.reading);   // Canis Major Canis Majoris Great Dog おおいぬ座 おおいぬざ
console.log(constellations().length);                                          // 88
console.log(starsIn("Ori").slice(0, 2).map((s) => s.name));                   // [ 'Rigel', 'Betelgeuse' ]
```

| 関数 | 返すもの |
|---|---|
| `constellations()` | 88星座すべて（ラテン語名のアルファベット順） |
| `constellation(text)` | 略号、ラテン語名、属格、英語名、日本語名、読みで指定した1つ。なければ `undefined` |
| `starsIn(text)` | その星座にある明るい星（明るい順。星座でない文字列は `RangeError`） |

## 星座の絵

88星座のそれぞれに、このパッケージの星、線、境界から描いた絵があります。明るい見た目と暗い見た目があり、まわりの星座はうすく描き、絵の中に文字はありません。パッケージには `thumbnails/svg/dark/Ori.svg` や `thumbnails/png/160/light/Ori.png` のようなファイルが入っていて（デモサイトには480と1200ピクセルの PNG もあります）、`@johnmorrisdotca/hoshi-stars/thumbnails` はどの星座も、ほかの図の組も、SVG 文字列として描きます。`@johnmorrisdotca/hoshi-stars/constellation-facts` は、一覧やギャラリーに必要な情報（意味、北天か南天か、見ごろの月、由来、見つけやすさ、星群、流星群）を加えます。[星座の絵と豆知識](constellation-pictures.md)をご覧ください。

絵のファイルは、インストールしたパッケージのうち約5 MB（SVG 2.9 MB、160ピクセルの PNG 2.3 MB）で、ディスク上にあるだけです。どのエントリーポイントも読み込まないので、リンクしない限りバンドルやページには入りません。`@johnmorrisdotca/hoshi-stars/thumbnails` は描くコードだけです。

```ts
import { allConstellationFacts } from "@johnmorrisdotca/hoshi-stars/constellation-facts";
import { constellationThumbnail } from "@johnmorrisdotca/hoshi-stars/thumbnails";

const svg = constellationThumbnail("Ori", { theme: "light", size: 160 });
console.log(svg.startsWith("<svg"), allConstellationFacts().filter((f) => f.meteorShowers.length > 0).length); // true 11
```

## 全天を1枚の地図に

`@johnmorrisdotca/hoshi-stars/all-sky` は、全天を横が縦の2倍の枠に収めます。図法はモルワイデ、ハンメル、正距円筒で、銀河座標（銀河の中心を真ん中にして、天の川を横に）か赤道座標を選べます。線は継ぎ目で切るので、両側で端まで届きます。デモの `whole-sky.html` は88星座すべてを英語と日本語の名前つきで描き、ファミリー共通の操作でズームし、星座をタップすると星図で開き、ページやポスターとして印刷できます。[全天を1枚の地図に](whole-sky.md)をご覧ください。

```ts
import { allSkyLine, allSkyProject } from "@johnmorrisdotca/hoshi-stars/all-sky";
import { boundaryOf } from "@johnmorrisdotca/hoshi-stars/boundaries";

const centre = allSkyProject({ rightAscension: 266.4168, declination: -29.0078 }, { width: 1000 });
console.log(Math.round(centre.x), Math.round(centre.y));                                  // 500 250
console.log(allSkyLine(boundaryOf("Aur").outlines[0]!, { width: 1000 }).length >= 1);     // true
```

## どの星座か、そして境界

`@johnmorrisdotca/hoshi-stars/boundaries` は別のエントリーポイントです。`constellationAt` は、ある位置が88星座のどれに入るかを返し、`boundaryOf` と `boundaries` は描くための境界線を返します。境界は IAU のもの（Delporte 1930）で、N. G. Roman（1987）が B1875.0 の分点で表にしたもの（VizieR VI/42）です。位置は Meeus にある IAU 1976 の角度を使って、先に B1875.0 の歳差に直します。

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { boundaryOf, constellationAt } from "@johnmorrisdotca/hoshi-stars/boundaries";

console.log(constellationAt(starByName("Betelgeuse")!).name);                          // Orion
console.log(constellationAt({ rightAscension: 0, declination: 90 }).abbreviation);      // UMi
console.log(constellationAt({ rightAscension: 135, declination: 65 }, Date.UTC(1950, 0, 1)).abbreviation);   // a position of date: UMa
const outline = boundaryOf("Cru").outlines[0]!;    // closed, J2000 degrees, first point repeated as the last
console.log(outline.length, outline[0]);
```

| 関数 | 返すもの |
|---|---|
| `constellationAt(position, when?)` | J2000 の位置がある `Constellation`（`when` を指定するとその日付の位置）。入力が正しくないと `TypeError` か `RangeError` |
| `boundaryOf(text, { step? })` | 1つの星座の `outlines`：J2000 の度の `{ rightAscension, declination }` の閉じた輪（へび座は2つ） |
| `boundaries({ step? })` | 88星座すべて（`constellations()` の順） |

- 境界のどの辺も、B1875.0 の赤経か赤緯が一定の線に沿っていて、歳差の後は少し傾いた曲線になります。各辺は最大 `step` 度（既定は1、0.01〜90）の弧に分けるので、全天は既定で約9,700点です。点を直線で結び、点ごとに投影してください（0時をまたぐ輪は、生の角度では360付近から0付近に飛びます）。
- Roman 自身の8つの試験位置、カタログの項目に星座名がある明るい星2,736個すべて（全部一致）、IAU が載せている面積（うみへび座1302.8、みなみじゅうじ座68.4平方度。88星座の合計は全天の41,253）で確認しています。
- 境界から数秒角以内の点は、どちら側にもなることがあります。表は時間の100分の1秒までで、歳差は1930年のものではなく現代の式です。
- データは星座の表に加えて gzip で約7 kB で、10万回の検索は約40ミリ秒です。

デモの `birthday.html` は、`constellationAt` を使って、誕生日などの日に太陽が本当はどの星座にいたかを調べます。答え、太陽がその星座に入った日と出る日、黄道と太陽のまわりの星の図、その年に太陽の通り道が横切る13星座（へびつかい座を含みます）を示します。扱うのは実際の天文学だけです。その日付は伝統的な星占いの星座の日付ではなく、ページにもそう書いています。今日から1日ずつ動く状態で開きます。詳しい内容と試験方法は[誕生日の太陽](sun-on-a-birthday.md)にあります。

`quiz.html` の星座クイズでは、西洋・日本・中国の空から6択で星座を当てます。**ヒントつき**では、近くの図の名前が表示されます。緯度を入力すると、今月の夕方に見える空で練習できます。[クイズのガイド](constellation-quiz.md)を参照してください。

## 星座の線

`@johnmorrisdotca/hoshi-stars/lines` は別のエントリーポイントで、gzip で約2 kB なので、線を使わない星図の負担はありません。88星座のそれぞれに、線で結ぶ明るい星の組からなる図があります。図は星のデータから決めた独自のものです（`NOTICE.md`）。線で結ぶ星はすべてその星座の中にあるので、図が隣の星座にはみ出すことはありません。

```ts
import { figureOf, figures } from "@johnmorrisdotca/hoshi-stars/lines";

const orion = figureOf("Ori");               // or "Orion", "Hunter", "オリオン座"
console.log(orion.stars.length, orion.segments.length);
for (const [a, b] of orion.segments) console.log(a.name ?? a.designation, "to", b.name ?? b.designation);
console.log(figures().length);               // 88
```

| 関数 | 返すもの |
|---|---|
| `figures()` | 88の図すべて（`constellations()` の順） |
| `figureOf(text)` | `constellation` が受け付けるどの名前でも、1つの図：`constellation`、使う星の `stars`、描く `segments`（星の組）（星座でない文字列は `RangeError`） |

- 各星を `/projection` で投影し、組ごとに線を引きます。横に広い図法（正距円筒、モルワイデ、ハンメル）では、両端が図の半分より離れる線は飛ばしてください。端をまたいでいます。
- 図にしても意味がない場合は、星1つで線のない図もあり得ます。このバージョンでは、すべての星座に線があります。

## 星座の文化

同じ星を、別の図と名前で見ます。`constellations`、`constellation`、`starsIn`、`figures`、`figureOf` は追加の引数で文化を受け取り、省略すると、これまでどおり IAU の88星座を返します。文化ごとにエントリーポイントがあります。`/cultures/western`（88星座のラテン語、英語、日本語、中国語の簡体字と繁体字、ピンインの名前と、北斗七星や夏の大三角などの星群17個）、`/cultures/japanese`（日本語名の88星座と、昴、北斗七星、鼓星、織姫と彦星などの伝統的な名前と図18個。読みつき）、`/cultures/chinese`（三垣二十八宿。繁体字と簡体字の名前とピンインがある星官246個）です。

```ts
import { constellation, starsIn } from "@johnmorrisdotca/hoshi-stars/constellations";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { chinese } from "@johnmorrisdotca/hoshi-stars/cultures/chinese";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

console.log(constellation("北斗", chinese)!.readings.zh, starsIn("beidou", chinese).length);   // běi dǒu 7
console.log(figureOf("すばる", japanese).asterism.names.en, figureOf("羽林軍", chinese).asterism.missing); // Subaru 32
```

| 名前 | 返すもの |
|---|---|
| `western`、`japanese`、`chinese` | `Culture`：`id`、`names`、`asterisms()`、`find(text)` |
| `Asterism` | 1つの図：`id`、`name`、`names`（`NameLanguage` ごと：`la`、`en`、`ja`、`zh-Hans`、`zh-Hant`）、`readings`（`ja` はひらがな、`zh` はピンイン）、`aka`、`about`、`kind`（`AsterismKind`：`constellation`、`asterism`、`mansion`）、`group`、`partOf`（中国の星官が属する垣や宿。Wikidata にある場合）、`missing`、HR 番号の `chains`、中国の空では `numbers`（星官の中の星の番号：角宿は `{ 5056: 1, 5107: 2 }`） |
| `CultureFigure`（`/lines`） | `stars` と `segments` を持つ `Asterism`：カタログにある図の星だけ |
| `defineCulture(id, names, make)`（`/culture`） | 独自の文化 |

中国の星官で、データにない星（6.0等より暗いか、Wikidata にカタログ番号がない星）がある場合は、持っている星だけを描き、`missing` が少なくとも何個足りないかを示します。中国の図の線は独自に結んだもので、伝統的な図ではありません。中国の星官は Wikidata（CC0）から読んだもので、Stellarium の星座文化ファイル（GPL、CC BY-SA）は使っていません（`NOTICE.md`）。デモには **Sky culture** の選択があり、アドレスに `culture=chinese` として残ります。図を選ぶとカードが出ます。学ぶ人向けに、中国の空の日本語ページは、「ふりがな」の切り替えかアドレスの `readings=on` で、三垣、二十八宿、星官、宿の名前にかなの読みを付けます。詳しくは[星座の文化](https://johnmorrisdotca.github.io/hoshi-stars/docs/)をご覧ください。

ドキュメント：https://johnmorrisdotca.github.io/hoshi-stars/docs/ 。どのガイドにも日本語のページがあります。埋め込みページは https://johnmorrisdotca.github.io/hoshi-stars/embed.html です。
