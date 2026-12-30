---
title: 星図
section: how-to
order: 5
description: 7種類の図法で、星、星座の線、境界を平らな図に置き、図の上の点を空の位置に戻す方法です。
---

[English](../sky-charts.md)

パッケージが返すのは星図の数値と計算で、描くのはあなたです（SVG、キャンバス、印刷など）。[デモ](https://johnmorrisdotca.github.io/hoshi-stars/)がその一例で、ソースはリポジトリの`demo/demo.ts`と`src/chart/`にあります。

## 空の見え方

デモで「朝夕の空の色」を選んで「太陽の高度」を動かすと、夜から昼までの空の変化を見られます。光害の強さは、ボートル・スケールの1（暗い場所）から9（都心）で選びます。この値で、暗い星がどこまで見えるかの目安が決まり、天の川や黄道光も薄くなります。「天の川」をオンにすると、天の川の明るさを調整できます。

「地平線」と「黄道光」は、2026年11月12日0時（協定世界時）に赤道上の経度0度から見た空の例です。黄道光は、黄道に沿って、地平線の近くが広く、太陽から離れるほど薄くなる円すい形に描きます。見る方向を示すもので、明るさを表すものではありません。これらの設定はこのページだけで使います。

## 望遠鏡で観察するとき

デモの星図の下にある**夜間の赤い表示**を選ぶと、ページが暗くなり、赤い光で表示されます。**PNGで保存**または**SVGで保存**を選ぶと、今の色で星図を保存できます。写真が表示されているときは、写真と出典も一緒に保存します。

**用紙**で**A4**または**レター**を選び、**星図を印刷**を押します。白い紙に黒で、経緯線と名前を入れた星図を印刷します。写真と天の川は省きます。用紙の向きは星図に合わせて自動で決まります。

## 7種類の図法

`/projection`には、`stereographic`、`orthographic`、`gnomonic`、`equidistant`、`equirectangular`、`mollweide`、`hammer`があります。`project(kind, point, { centre, scale })`は空の点の図上の位置を返し、`unproject`はその逆です。

```js
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };
const betelgeuse = { rightAscension: 88.79, declination: 7.41 };
const at = project("stereographic", betelgeuse, options);
console.log(at.x < 0, at.y > 0);
console.log(unproject("stereographic", at, options).declination.toFixed(2));
// true true
// 7.41
```

星図は、空を見上げた姿です。北が上で、東が左なので、赤経が大きいほど`x`は小さくなります。`y`は図の上向きなので、画面に描くときは上下を逆にします（`200 - at.y`）。見えない側の点は`undefined`になります。`orthographic`と`gnomonic`の裏側の半球と、`stereographic`の対蹠点です。`mirror: true`にすると、東が右の地図の向きになり、`rotation`で図を回せます。

## SVGの星図

```js
import { starColour, stars } from "@johnmorrisdotca/hoshi-stars";
import { figureOf } from "@johnmorrisdotca/hoshi-stars/lines";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const view = { centre: { rightAscension: 84, declination: 0 }, scale: 150 };
const place = (star) => {
  const at = project("stereographic", star, view);
  return at && { x: 200 + at.x, y: 200 - at.y };
};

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
console.log((svg + "</svg>").length > 1000);
// true
```

これで全部です。[HTMLとCDN](html-and-cdn.md)、[バンドラー](bundlers.md)、[フレームワーク](frameworks.md)が、同じ絵をページに入れます。

## 天の川

`/milky-way`は、星の数と塵の地図から作った天の川の小さな明るさの地図です（数値は約11 kB）。いて座の方向の明るい中心部と、暗い塵の帯（グレート・リフト、石炭袋、はくちょう座の暗黒帯）が、暗い場所として入っています。`milkyWayBrightness(point)`は、空の点の明るさを0（暗い空）から1（中心部）で返します。`milkyWayBands(levels)`は、地図を明るさのレベルごとに空の点の帯に切り分けます。星の下に、やわらかい帯として塗ることができます。

```js
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";
import { project } from "@johnmorrisdotca/hoshi-stars/projection";

const core = milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 });
const pole = milkyWayBrightness({ rightAscension: 192.9, declination: 27.1 });
console.log(core > pole);

let paths = "";
for (const band of milkyWayBands([0.15, 0.35, 0.6])) {
  for (const strip of band.strips) {
    const edge = [...strip.upper, ...strip.lower.slice().reverse()].map((p) => project("hammer", p, { centre: { rightAscension: 0, declination: 0 }, scale: 100 }));
    if (edge.every(Boolean)) paths += `<path d="M${edge.map((p) => `${200 + p.x} ${150 - p.y}`).join("L")}Z" fill="#9fb0e6" fill-opacity=".2"/>`;
  }
}
console.log(paths.length > 1000);
// true
// true
```

1本の帯（strip）は、`upper`を順に、`lower`を逆順につないだ多角形です。レベルごとに低い不透明度で重ねて塗り、グループを少しぼかすと、やわらかい縁になります。`equirectangular`、`mollweide`、`hammer`の継ぎ目をまたぐ帯や、半球の裏側に届く帯は、自分で切る必要があります（`src/chart/milky-layer.ts`の`milkyWay`が例です）。デモの「天の川」ボタンでこの層を入れたり切ったりでき、`layers=milky`はアドレスにも埋め込みページにも使えます。初期設定では、帯は暗い背景に淡い色で描かれます。

格子は銀経1度×銀緯0.5度で32段階です。測定値ではなく、陰影をつけるための地図です。`toGalactic`と`fromGalactic`は、赤経・赤緯と銀経・銀緯を相互に変換します。データの出どころは[データとライセンス](data-and-licences.md)にあります。

### WebGLの空のためのテクスチャー

`milkyWayTexture(options)` は、この地図を空全体の絵として描きます。幅は高さの2倍で、WebGLの空の球やキャンバスに使えます。横は赤経 (左端が0)、縦は赤緯 (上端が+90) です。`frame: "galactic"` を渡すと、横が銀経、縦が銀緯になります。各ピクセルの色は、明るさからカラーランプで決まります。既定は `MILKY_WAY_NIGHT_RAMP` で、天の川のないところは透明、かすかな青い光、灰白色の帯、暖かい色の中心部と続き、明るいほど不透明になるので、暗い空にそのまま重ねられます。

```js
import { milkyWayTexture } from "@johnmorrisdotca/hoshi-stars/milky-way";

const { width, height, data } = milkyWayTexture({ width: 1024 });
console.log(width, height, data.length === width * height * 4);
// 1024 512 true
```

`data` は、上の行から順に、各ピクセルの赤・緑・青・不透明度で、`ImageData` やWebGLのテクスチャーがそのまま受け取れる形です (three.js なら `new DataTexture(data, width, height)` に、`flipY` を true、`colorSpace` を `SRGBColorSpace` にします)。球の内側から見ると、空は地図と左右が逆になるので、テクスチャーを横に反転してください (`wrapS = RepeatWrapping`、`repeat.x = -1`)。`width` は16から4096までの偶数で、既定は2048 (1ピクセルが約0.18度) です。描くには数百ミリ秒かかるので、一度描いたら取っておいてください。

テクスチャーは `detail` (0から2、既定は1。`milkyWayBrightness(point, { detail })` も同じものを受け取ります) で地図を読みます。格子をなめらかな曲線で読み、各値をまわり1〜2度の平均から遠ざけるので、グレートリフト、コールサック、はくちょう座の暗黒帯は細く暗く、その横の星雲は明るくなります。格子にあるものをくっきりさせるだけで、ノイズや独自の細部は加えません。暗黒帯が格子の0.5度より細かくなることはありません。

## 決めておくこと

- **広い星図。** `equirectangular`、`mollweide`、`hammer`の星図には、赤経が折り返す継ぎ目があります。反対側の2つの星を結ぶ線は、図全体を横切ってしまいます。両端が図の半分より離れた線は描かないでください。
- **拡大と縮尺。** `scale`は、空の半径をあなたの単位で表したものです。指の下の空が動くドラッグにするには、`unproject`でポインターの位置の空を聞き、新しい位置との差を使います（デモはそうしています）。デモの拡大は0.1〜8000で、1は図法そのままの大きさ（空全体、または半球）です。0.1では空全体が中央の小さな塊になり、これ以上小さくしても意味がないので下限にしています。上限はこれまで500（デスクトップ幅の図が約0.7度の幅で、ミザールとアルコル、角距離12分角がまだ2つの星に見える）でしたが、今は8000です。写真のある天体のうち最も小さい環状星雲（M57。パッケージの表では幅1分角）から決めました。図の1分角のピクセル数は、図の短いほうの辺 × 0.000073 × 拡大率なので、8000では、図の大きさによらず環状星雲が短いほうの辺の約58%を占め、図の幅は約3分角になります。写真は、その写真自身のピクセルより大きくは描きません。拡大の中心の空に写真があるときは、そこにある最も細かい写真の1ピクセルが図の1ピクセルになるところでデモは拡大を止め（`src/chart/view-math.ts`の`pictureZoomCap`）、縮小はそこから始まります。サーベイの写真（1ピクセルが1〜3秒角）は約300〜2,000で止まり（M91は約600〜1,000、M51は約2,000。図の大きさによります）、環状星雲のハッブルの写真（1ピクセルが0.16秒角）は約7,000〜8,000まで拡大できます。200あたりを超えると、暗い星はそれ以上増えません。UCAC4の星は12等までしかなく、どこまで暗い星を描くかの決まりも、そこで上限に達するからです。それ以上拡大しても、同じ星の小さな一部が見えるだけで、読み込むタイルも同じです。画面の外まで長く伸びる線にも注意してください。20度離れた2つの星を結ぶ線は、500倍では24,000ピクセル、8000倍では約380,000ピクセルの長さになります。端の点が遠いかどうかではなく、図を横切るかどうかで描くか決めます。
- **操作。** デモと埋め込みページは、ファミリー共通の表示コントローラー（`@johnmorrisdotca/kazoku-ui/view-controls`）を使っています。ドラッグで星空を回し、2本指のピンチ、またはCtrl（Mac ではCommand）キーを押しながらホイールで、ポインターを中心に拡大します。図にフォーカスがあるときは、`+`、`-`、矢印キー、`0`も使えます。開いた直後の大きさではホイールはページをスクロールし、拡大したあとは星空を動かします。
- **どの星を描くか。** `stars({ magnitude })`で、いちばん暗い星を決めます。図が小さいときは少なく、拡大したら多く描きます。デモのスライダーは2〜6です。
- **今夜の空。** `/sky`は、場所と時刻から高度と方位を返します（屈折の補正も選べます）。頭上の空の星図には`horizontal`、ほかの惑星には`horizontalFrom`を使います。
- **タップした星座。** タップを`unproject`して、`constellationAt`に聞きます。
