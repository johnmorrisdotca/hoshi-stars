---
title: 星の色と明るさ(ヘルツシュプルング・ラッセル図)
section: how-to
order: 15
description: "星を色と明るさ、または温度と光度で並べます。absoluteMagnitude、starProfile、デモの「星の一生」ページ。"
---

[English](../hr-diagram.md)

ヘルツシュプルング・ラッセル図は、星を「どれだけ高温か」(横軸、高温が左)と「本当はどれだけ明るいか」(縦軸)で並べた図です。多くの星は主系列という帯にならび、太陽のような星は一生の大半をそこで過ごします。巨星と超巨星は帯の上、白色矮星は下にあります。[デモの「星の一生」ページ](https://johnmorrisdotca.github.io/hoshi-stars/life.html?lang=ja)は、確かさの等級がAまたはBの星(5,080個のうち約500個。距離が信頼できるもの、[確かさ](accuracy.md)を参照)をこの図にし、同じ図で2通りの軸を選べます。

- **色と明るさ**: 横軸はカタログのB-V色指数、縦軸は**絶対等級**(10パーセクから見たときの明るさ。小さいほど明るい)です。`absoluteMagnitude(star)` が、等級と年周視差から求めます。
- **温度と光度**: 横軸は温度(ケルビン)、縦軸は光度(太陽を1とする)で、[`starProfile`](star-profile.md)(スペクトル型の温度尺度とボロメトリック補正)から、不確かさつきで求めます。

```js
import { absoluteMagnitude, starByName } from "@johnmorrisdotca/hoshi-stars";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

for (const name of ["Sirius", "Aldebaran", "Betelgeuse"]) {
  const star = starByName(name);
  const profile = starProfile(star);
  console.log(`${name}: B-V ${star.colourIndex}, absolute magnitude ${absoluteMagnitude(star).toFixed(1)}, ${Math.round(profile.temperature.value / 100) * 100} K, ${Math.round(profile.luminosity.value)} suns`);
}
```

出力は次のとおりです。

```text
Sirius: B-V 0, absolute magnitude 1.4, 9500 K, 24 suns
Aldebaran: B-V 1.54, absolute magnitude -0.7, 3900 K, 403 suns
Betelgeuse: B-V 1.85, absolute magnitude -5.6, 3700 K, 52266 suns
```

## 数値のもと

`absoluteMagnitude` は `V + 5 + 5 log10(年周視差(秒角))` です。年周視差のない星は値が `undefined` になり、推測せず図から外します。距離はこのパッケージ自身のもの(エール大学の年周視差カタログ、輝星カタログの年周視差、または論文の距離。`NOTICE.md` を参照)で、ヒッパルコスやガイアの値は使いません。どちらの図も、星間塵による減光は補正していないため、遠い星はやや暗く、やや赤く描かれます。輝星カタログ自身の年周視差は1ミリ秒角単位で、それが2.5ミリ秒角未満の星は(丸めだけで20%を超えるため)図から外します。

## ページでできること

- **点をクリック(または Enter)すると星を選べます。** カードに、型・色・明るさ・温度・光度・等級・距離が出て、星空の地図でその星を開くリンクがあります。Tab で図に入り、矢印キーで高温から低温の順に点をたどれます。「名前で星を探す」でも選べます。
- **星**の欄では、最初にAとBの星を表示します。Aだけ、AとBのうち名前のある星だけ、または全5,080個を選べます。全体の表示には距離が不確かな星も含みます。軸に必要な値がなく、描けない星の数も出ます。
- **太陽**はひし形で描きます。カタログの星ではないので、太陽自身の数値による目安の点です。
- **アドレス**に、軸(`axes=physical`)、絞り込み(`show=a`、`show=named`、`show=all`)、選んだ星(`star=2491`、太陽は `star=sun`)が残り、リンクで同じ表示を開けます。

## ふたつの一生

金色の実線は、太陽のような星が若いおうし座T型星から白色矮星になるまでを示します。青い破線は、重い星が赤色超巨星になるまでを示します。その後は中性子星かブラックホールを選べます。線は各段階の目安を結んだものです。惑星状星雲の点は中心の熱い星を示します。温度と光度の図では、太陽を1とした半径の2乗に、温度を5,772 Kで割った値の4乗をかけて光度を求めます。

再生すると、輪が線をたどり、星の色や大きさ、内部の層が変わります。画面では各段階を同じ時間で見せ、説明におおよその期間を示します。動きを減らす設定では「前へ」「次へ」で1段階ずつ見られます。再生中は大きさの差を縮めています。赤色巨星の絵では、太陽の約44倍の直径を持つアルデバランの横に、同じ縮尺で太陽を小さな点として描きます。

カタログの星を選ぶとカードが開き、リンクから星空の地図へ進めます。ほかの例は直接地図で開きます。おうし座T星は近くの星の表から選びました。シリウスBの輪は、データに位置が1つだけあるシリウスの星系を示します。M1は超新星の残骸で、かにパルサーの位置も示します。
