---
title: シート、星図、名前の表示
section: how-to
order: 42
description: 印刷するシート、空を見上げる、ページの星図、名前と線、距離で見る空、絞り込みを説明します。
---

[English](../tour-charts.md)

## 印刷するシート

`@johnmorrisdotca/hoshi-stars/sheets` は、印刷する4種類のものを、ミリメートル単位の SVG 文字列で描きます。点つなぎの星座（`dotsSvg`。点の大きさは明るさで、つなぐ順に番号があり、3段階の難しさと答えのページがあります）、緯度に合う星座（`skyForLatitude`、`regionGuideSvg`）、緯度ごとの切り抜く星座早見盤（`starWheelDisc`、`starWheelPlate`、`starWheelPoster`）、月ごとの星空の地図（`skyMapSvg`）です。`DOT_LEVELS`、`WHEEL_LATITUDES`（20〜70）、`dotsSubtitle`（題に使う星座名の意味）、`whyFamous`（有名なものへの短い説明）もあります。英語と日本語、`kid`（大きな字と太い線）と `normal` の2つの型があり、依存はありません。[デモ](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)は、これを A4 か US レターの kazoku-ui の印刷レイアウト（ロゴと名前欄のある上部、出典、バージョン、QR コードのある下部）に入れ、国と地域を選べます。[できあがった PDF](https://johnmorrisdotca.github.io/hoshi-stars/pdf/) もサイトと一緒に作ります。詳しくは[ガイド](printable-sheets.md)をご覧ください。

Hoshi Stars は、空を絵やページとして描くだけです。注文、支払い、印刷所、刻印のコードはありません。

```ts
import { dotsSvg, skyForLatitude } from "@johnmorrisdotca/hoshi-stars/sheets";

const page = dotsSvg("Cru", { level: "easy", widthMm: 184.6, heightMm: 190, lang: "en" });
const sydney = skyForLatitude(-33.9);
console.log(page.includes("Join the dots from 1 to"), sydney.find((one) => one.constellation.abbreviation === "UMi")?.standing); // true never
```

## 空を見上げる

`<hoshi-my-sky>` は、ある場所と時刻に外に立つ人から見た空です。N、E、S、W の地平線、実際の位置の星と星座、実際の形の月と光っている割合と月の出・月の入り、出ている惑星、地平線の下の暗い地面があります。ドラッグで向きを変えて見上げられます。`time` がなければ現在の空です。計算は純粋でテスト済みで、別のエントリーポイントです。

```js
import { skyReport } from "@johnmorrisdotca/hoshi-stars/my-sky";

const report = skyReport({ latitude: 49.28, longitude: -123.12 }, new Date("2026-11-17T04:00:00Z"));
console.log(Math.round(report.moon.phase.illuminated * 100), report.moon.phase.name, report.planets.filter((p) => p.up).map((p) => p.id).join()); // 47 first-quarter saturn
```

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/my-sky/define/+esm"></script>
<hoshi-my-sky latitude="49.28" longitude="-123.12" style="height: 80vh"></hoshi-my-sky>
```

`target`（`planet:mars`、`moon`、`constellation:Ori`、星の ID、自分の点）を指定すると、そちらを向いて輪で囲み、出ているかどうかを伝えます。`marks` はページ側の点を描きます。属性、イベント、月・惑星・カメラの関数、ボタンから開く方法は[空を見上げる](my-sky.md)にあり、デモの [My sky ページ](https://johnmorrisdotca.github.io/hoshi-stars/my-sky.html)は、場所と時刻を選べるこの要素です。

## ページに星図を置く

デモの星図は要素です。`<hoshi-chart>` は、明るい星を7つの図法のどれかで描き、天の川、星座の線、名前、境界、ディープスカイ天体、ブラックホールを重ねます。言葉は英語か日本語、空は西洋、日本、中国から選べます。ドラッグで動かし、ピンチか Ctrl とホイールでズームし、タップすると何に当たったかを伝えます（`hoshi-pick`）。

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A sky chart from jsDelivr</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hoshi-stars/chart/define/+esm"></script>
  </head>
  <body>
    <hoshi-chart constellation="Ori" layers="milky lines names boundaries" style="max-width: 640px"></hoshi-chart>
    <p id="picked">Tap a star.</p>
    <script type="module">
      document.querySelector("hoshi-chart").addEventListener("hoshi-pick", (event) => {
        const { kind, id } = event.detail;
        document.getElementById("picked").textContent = kind === "none" ? "Nothing there." : `${kind} ${id}`;
      });
    </script>
  </body>
</html>
```

同じ絵を、DOM も時計も使わずに1つの SVG 文字列にもできます。サーバー、ビルド、印刷向けです。

```js
import { writeFileSync } from "node:fs";
import { chartSvg } from "@johnmorrisdotca/hoshi-stars/chart";
import { japanese } from "@johnmorrisdotca/hoshi-stars/cultures/japanese";

const svg = chartSvg({ width: 800, height: 500, ra: 56.9, dec: 24.1, zoom: 8, culture: japanese, lang: "ja", constellation: "subaru" });
writeFileSync(new URL("subaru.svg", import.meta.url), svg);
console.log("subaru.svg", svg.length > 10000, svg.includes('aria-label="星図"'));
// subaru.svg true true
```

`@johnmorrisdotca/hoshi-stars/chart`（`chartSvg`）は minify して gzip で 228.0 kB、`/chart/element` と `/chart/define` は 243.1 kB です。境界、図、天の川、ブラックホールを含む明るい星のカタログ（147.9 kB）で、NGC と IC、近くの星、暗い星は含みません。星図、My sky、飛行のカスタム要素は、このパッケージのただ1つの依存である、ファミリー共通の表示操作 `@johnmorrisdotca/kazoku-ui` を使います。属性、イベント、フレームワークは[自分のページに星図を置く](sky-chart.md)にあります。

日付のある自分の点（観測の記録、彗星の通り道）も置けます。期間の指定、点のグループを結ぶ線、どれを押したかを伝えるクリックがあります。[自分の点を星図に置く](sky-chart-markers.md)と、デモの[目印のページ](https://johnmorrisdotca.github.io/hoshi-stars/markers.html)をご覧ください。

ページ側で計算した月と惑星は、ただの `bodies` の一覧として置けます（それぞれの等級、月は満ち欠けつき、英語か日本語の名前、任意の黄道の線）。このパッケージは惑星のパッケージを読み込みません。[惑星と月を星図に置く](sky-chart-bodies.md)をご覧ください。

数値から自分で描く場合、星図は数行の SVG です。たとえば React では次のようになります（Vue、Svelte、Angular、Vite、webpack、CDN の `<script type="module">`、Node、TypeScript は[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります）。

```tsx
import { starColour, stars, type Star } from "@johnmorrisdotca/hoshi-stars";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const view = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };

function place(star: Star): { x: number; y: number } | undefined {
  const at = project("stereographic", star, view);
  return at && { x: 200 + at.x, y: 200 - at.y };
}

function orionSvg(): string {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Orion"><rect width="400" height="400" fill="#0b1020"/>`;
  for (const [a, b] of figureOf("Ori").segments) {
    const from = place(a);
    const to = place(b);
    if (from && to) svg += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#6f93e0"/>`;
  }
  for (const star of stars({ magnitude: 4 })) {
    const at = place(star);
    if (at) svg += `<circle cx="${at.x}" cy="${at.y}" r="${Math.max(1, 4.2 - star.magnitude * 0.7)}" fill="${starColour(star)}"/>`;
  }
  return svg + "</svg>";
}

export function Orion() {
  return <div dangerouslySetInnerHTML={{ __html: orionSvg() }} />;
}
```

スクリプトを使えないページでは、埋め込みページを iframe で表示します。デモの「Put it in your page」パネルが、いま見ている星図のアドレスを書き出します。

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hoshi Stars in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/hoshi-stars/embed.html?proj=stereographic&ra=84&dec=0&zoom=1.5&mag=5&layers=lines,names&c=Ori"
      title="A chart of the sky around Orion"
      width="480"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

## 星の名前とうすい星座の線

自分で描く空のために、`@johnmorrisdotca/hoshi-stars/sky-labels` は、いちばん明るい星のうち名前を付けるものを選び（個数か等級、英語かカタカナ、見えている範囲だけで、隠れていると指定した天体の裏は除きます）、88の星座の図をとてもうすい線で配置します。ポインターが当たった図（線か星）や触れた図は、はっきり表示し、名前を上に出します。名前は Microma JP（ラテン文字とかな）で、ラテン文字は小型大文字、細い輪と下にカタログの記号を付けます。`MicromaJP-Regular.woff2` は kazoku-ui の `loadBodyLabelFont`（1.9.0以降）で読み込んでください。フォントを自分で配信する場合は、SIL Open Font License 1.1 の通知を2つとも一緒に置いてください。[フォントの出典](../../../NOTICE.md)。

どちらも指定するまでオフです（`star-names="12"`、`star-names-magnitude="1.5"`、`constellation-lines="0.16"`）。見た目は設定で（`LabelStyle` か CSS のカスタムプロパティ `--hoshi-label-*`）、止まっている間は描き直さず、動いている間もメモリを新たに確保しません。埋め込みページは同じ属性をアドレスから読みます。すべての設定は[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります。

```js
import { createFigureLines, createStarNames, discCover, labelStyleVars, lineStrengthFromAttribute, starNamesFromAttributes } from "@johnmorrisdotca/hoshi-stars/sky-labels";

// Your own sky: this one looks at Orion, 8 pixels to the degree, in a view 1280 by 720.
const project = (ra, dec, out) => {
  const across = ((ra - 84 + 540) % 360) - 180;
  out.x = 640 - across * 8;
  out.y = 360 - dec * 8;
  return Math.abs(across) < 80;
};
const view = { width: 1280, height: 720 };

// The names. The settings come from the page's attributes, star-names="5" here, and a look is a setting too.
const names = createStarNames({ ...starNamesFromAttributes("5", null), style: { case: "upper" } });
names.update(project, view);
console.log(names.labels.map((label) => label.text).join(", "));

// A body in front of the sky hides the stars behind it: here a disc over Sirius, and the next star is named instead.
const sirius = names.labels[0];
names.update(project, view, discCover(sirius.x, sirius.y, 30));
console.log(names.labels.map((label) => label.text).join(", "));

// The lines, from constellation-lines="0.3": every figure at that strength, the one under the pointer at full strength.
const lines = createFigureLines({ strength: lineStrengthFromAttribute("0.3") });
lines.update(project, view);
const orion = lines.figures.find((figure) => figure.abbreviation === "Ori");
lines.point(lines.segments[orion.start * 4], lines.segments[orion.start * 4 + 1]);
const other = lines.figures.find((figure) => figure !== lines.picked);
console.log(lines.picked.abbreviation, lines.name.text, lines.opacityOf(lines.picked), lines.opacityOf(other));

// The look as CSS custom properties, to set on the element that holds the labels.
console.log(labelStyleVars({ size: 14, case: "upper" })["--hoshi-label-size"]);

// SIRIUS, RIGEL, PROCYON, BETELGEUSE, ALDEBARAN
// RIGEL, PROCYON, BETELGEUSE, ALDEBARAN, POLLUX
// Ori Orion 1 0.3
// 14
```

`createFigureLines({ culture: japanese })` は、88星座の代わりに星座の文化の図を配置します（日本の空の昴は「すばる」、中国の空の宿）。`update`、`point`、名前は同じです。例は[ガイド](sky-names-and-lines.md)にあります。

## 距離で見る空

`@johnmorrisdotca/hoshi-stars/distance` は、上限（10、50、100、500、1,000光年、またはすべて）までの星と銀河を、距離の帯に分けて返します。距離が不確かな星は、誤差が許す範囲を付けて分けておき、距離のない星は数えるだけで配置しません。デモは、これらの層を星図（**距離**を選ぶ行、帯ごとの色、数の凡例、アドレスの `dist=100`）と立体図（`constellation-3d.html?mode=distance`。地球が中心で、まわりの輪を1つずつ外へ広げます）に表示します。このモジュールを読み込んでも、データは増えません。ルールは[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります。

```js
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { galaxyDistance, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyInput, layersByDistance, nearbyInput, starInput, stepLimit } from "@johnmorrisdotca/hoshi-stars/distance";
import { nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";

// Everything that has a place on the sky: the bright stars, the nearby stars and the Messier objects, each with the distance its table gives (or none).
const everything = [...stars().map(starInput), ...nearbyStars().map(nearbyInput), ...messier().map((object) => deepSkyInput(object, galaxyDistance(object)))];

// Step the limit out, 10 light-years at a time to start with, and see the sky fill shell by shell.
let limit = 10;
for (let step = 0; step < 6; step += 1) {
  const layers = layersByDistance(everything, { limit });
  console.log(`${limit}: ${layers.things.length} things; bands ${layers.counts.join(" ")}; ${layers.uncertain} uncertain; ${layers.unknown} with no distance`);
  limit = stepLimit(limit, 1);
}

// A star whose distance is uncertain is in no band: it is kept apart, with the range its error allows.
const rigel = layersByDistance(everything, { limit: 700 }).things.find((thing) => thing.name === "Rigel");
console.log(rigel.uncertain, Math.round(rigel.low), Math.round(rigel.high));

// 10: 9 things; bands 9 0 0 0 0 0; 0 uncertain; 3084 with no distance
// 50: 899 things; bands 9 667 0 0 0 0; 223 uncertain; 3084 with no distance
// 100: 4140 things; bands 9 667 877 0 0 0; 2587 uncertain; 3084 with no distance
// 500: 7525 things; bands 9 667 877 330 0 0; 5642 uncertain; 3084 with no distance
// 1000: 7595 things; bands 9 667 877 330 10 0; 5702 uncertain; 3084 with no distance
// Infinity: 7699 things; bands 9 667 877 330 10 37; 5769 uncertain; 3084 with no distance
// true 593 1483
```

## 距離と明るさで星を絞り込む

このパッケージが描くどの空（`<hoshi-chart>`、`<hoshi-my-sky>`、`<hoshi-flight>`、`chartSvg`）でも、光年の距離の範囲（`distance-min`、`distance-max`）の中で、指定した実視等級（`magnitude-limit`）より暗くない星だけを残せます。`filter-bar` は2本のバーを表示します。距離を指定している間、距離の分からない星は隠れます。星座の線と名前は残ります。値は短い数字なので、サイトはアドレスに保存できます。バーが動くと要素は `hoshi-filter` を送ります。[自分のページに星図を置く](sky-chart.md)をご覧ください。

```html
<hoshi-chart constellation="Ori" distance-max="100" magnitude-limit="4.5" filter-bar></hoshi-chart>
```
