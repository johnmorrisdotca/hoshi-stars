---
title: 図法、自分の空、名前
section: explanation
order: 31
description: 図法、場所から見た空、名前、種類、出どころ、今夜見える星を説明します。
---

[English](../tour-sky.md)

## 地図の図法

`@johnmorrisdotca/hoshi-stars/projection` は、空の位置を平らな図の上の点に変え、逆もできます。依存のない純粋な計算で、読み込まないページには負担がありません。図法は `stereographic`、`orthographic`、`gnomonic`、`equidistant`、`equirectangular`、`mollweide`、`hammer`（ハンメル・アイトフ）です。

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { project, unproject } from "@johnmorrisdotca/hoshi-stars/projection";

const options = { centre: { rightAscension: 83.8, declination: -5.4 }, scale: 300 };   // Orion in the middle
const betelgeuse = project("stereographic", starPosition(starByName("Betelgeuse")!), options);
console.log(betelgeuse!.x.toFixed(1), betelgeuse!.y.toFixed(1));            // -26.3 67.4
console.log(unproject("stereographic", betelgeuse!, options)!.rightAscension.toFixed(1));   // 88.8
```

- `x` は右向き、`y` は上向きです。既定は空を見上げた向きで、北が上、東が左なので、`x` は赤経が小さくなる方向に増えます。東が右の地図の向きにするには `mirror: true` を渡します。
- 見えない側の点（`orthographic` と `gnomonic` の裏の半球、`stereographic` の対蹠点）には、`project` は `undefined` を返します。地図の外では `unproject` が `undefined` を返します。
- `scale` は描画の単位での空の半径です（既定は1）。`rotation` は図を反時計回りに度で回します。`equirectangular` で度を得るには `scale: 180 / Math.PI` を渡します。
- `mollweide` と `hammer` は全天の正積の楕円で、`scale` の 2 sqrt(2) 倍×sqrt(2) 倍です。中心が真ん中になるように回します。
- 同じ図法とオプションで多くの点を置くには、`projector(kind, options)` が投影を一度だけ用意して、1点の関数を返します。結果は `project` と同じです。星図は1フレームに1回使います。
- 100万回の投影は、ノートパソコンで50〜230ミリ秒です（モルワイデが最も遅いです）。式は J. P. Snyder『Map Projections: A Working Manual』（USGS Professional Paper 1395、1987年）によります。

## 自分の空と、ほかの惑星から見た空

`@johnmorrisdotca/hoshi-stars/sky` は、ある場所と時刻で、星が頭の上のどこにあるかを返します。地平線からの高度と方位角（北から東回りの度）です。依存のない純粋な計算で、読み込まないページには負担がありません。

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { horizontal, isAboveHorizon, localSiderealTime } from "@johnmorrisdotca/hoshi-stars/sky";

const vancouver = { latitude: 49.28, longitude: -123.12 };   // degrees north, degrees east
const now = new Date("2026-11-08T06:00:00Z");
console.log(horizontal(starPosition(starByName("Sirius")!), vancouver, now)); // { altitude: ..., azimuth: ... }
console.log(horizontal(starPosition(starByName("Polaris")!), vancouver, now).altitude); // 49.8: within a degree of your latitude
console.log(isAboveHorizon(starPosition(starByName("Sirius")!), vancouver, now));
console.log(localSiderealTime(now, vancouver.longitude));      // the right ascension on your meridian
```

- `horizontal(position, observer, when, options?)` は J2000 の位置（`starPosition(star)` のような、度の `{ rightAscension, declination }`）を受け取り、その日付に直し（`precess`、IAU 1976）、地方平均恒星時（`greenwichSiderealTime`、IAU 1982）から時角を求めて、`{ altitude, azimuth }` を返します。すでにその日付の位置（暦の惑星など）は `equinox: "date"` を指定します。
- 高度は幾何学的な値です。`refraction: true` は大気による光の曲がりを加えます（Saemundsson の式。地平線で約0.48度、高度45度で0.017度、天頂ではゼロ）。`pressureHpa`（既定1010）と `temperatureC`（既定10）も指定でき、-1度より下では適用しません。`isAboveHorizon` も同じオプションを受け取ります。
- 精度は約1分角です。UT の代わりに UTC を使い、章動、光行差、視差、星自身の固有運動（`starPosition(star, when)` で加えます）は含みません。`heightM` は確認しますが、恒星では何も変わりません。

### ほかの惑星から

ほかの惑星の空は、その惑星の自転軸のまわりを回ります。`horizontalFrom(position, spin, observer, when)` は、IAU の地図座標と回転要素の作業部会（WGCCRE）の形で自転軸と本初子午線を受け取るので、惑星のデータは使う側が持ちます（このパッケージは wakusei-planets を読み込みません）。

```ts
import { starByName, starPosition } from "@johnmorrisdotca/hoshi-stars";
import { horizontalFrom } from "@johnmorrisdotca/hoshi-stars/sky";

// Mars, IAU 2015 values at J2000: pole right ascension and declination, and W = w0 + rate * days since J2000
const mars = { pole: { rightAscension: 317.269202, declination: 54.432516 }, primeMeridian: { w0: 176.049863, rate: 350.891982443297 } };
const deneb = starPosition(starByName("Deneb")!);
console.log(horizontalFrom(deneb, mars, { latitude: 90, longitude: 0 }, new Date()).altitude.toFixed(1)); // 79.8
```

- **どの惑星からでも、星は同じに見えます**。いちばん近いプロキシマ・ケンタウリでも、冥王星から見たずれは約40秒角（視差0.77秒角×最大49天文単位）で、ふつうの星はもっと小さいので、J2000 の位置は太陽系のどこでも使えます。変わるのは自転軸と回り方だけです。
- `rate` は1日あたりの度で、負の値もあります（金星と天王星は逆向きに回ります）。自転軸のゆっくりした変化と IAU の表の周期項は適用しないので、必要なら日付に合った自転軸を渡してください。時刻はほかと同じく UTC で、内部で地球時に直します（1972年以降はうるう秒、それより前はデルタT）。火星では0.28度の回転の差になります。2017年より後に発表されたうるう秒は、`src/time-scale.ts` の表に行が追加されるまで反映されません。緯度は、球とみなした惑星の赤道からの角度です。
- 地球と同じ回転を渡すと、J2000 以降の歳差を除いて地球の空になります（自転軸は赤緯90、赤経270、`w0` 280.46061837、`rate` 360.98564736629）。
- 10万回の `horizontal` の変換は、ノートパソコンで約26ミリ秒です。式は J. Meeus『Astronomical Algorithms』第2版の12、13、16、21章によります。

## 検索ボックス用の名前の一覧

`@johnmorrisdotca/hoshi-stars/names` は、明るい星とメシエ天体ごとに1行を持ちます。英語と日本語の名前、符号（バイエル符号は `α`、`alpha`、`Alp`、ほかに `HR`、`M`、`NGC`）、アドレスに使える ID、向ける位置です。`findName`、`nameRowById`、`searchNames` で調べます。NGC と IC の天体は `/names/ngc-ic` の分割ファイルです。行の内容と分かっている不足は[ガイド](names.md)にあります。

## 種類で探す

名前の索引の各行、星雲・星団・銀河の各天体、カタログの各恒星には `tags` があります。その種類と、より広い種類が入ります。`TAGS` に英語と日本語の名前の一覧があります。名前の検索は種類の名前でも探せて、文字が合う名前のあとに並びます。`tag` を指定すると、一つの種類、または複数の種類のどれかに絞れます。恒星の種類はスペクトル型の光度階級から決まるので、光度階級がない恒星は `star` だけになります。手元の恒星の種類は `starTags(spectralType)` でわかります。

```ts
import { deepSky } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { searchNames } from "@johnmorrisdotca/hoshi-stars/names";
import { starTags } from "@johnmorrisdotca/hoshi-stars";

console.log(starTags("M1-2Ia-Iab").join());                                // red-supergiant,star,supergiant
console.log(searchNames("planetary nebula").length);                        // 4
console.log(deepSky({ tag: "reflection-nebula" }).map((o) => o.id).join()); // M42,M43,M78
console.log(searchNames("赤色超巨星", { limit: 1 })[0]!.tags.join());       // red-supergiant,star,supergiant
```

## 出どころ

`@johnmorrisdotca/hoshi-stars/provenance` は、メシエ天体を誰がいつ見つけたか、IAU が星の名前を承認した日と名前の元の言語、各カタログの出どころを、読み取った出典つきで返します。`objectDiscovery` と `starNameFacts` で調べます。NGC と IC の天体は `/provenance/ngc-ic` の分割ファイルです。項目と、Wikidata で空欄になっているものは[ガイド](provenance.md)にあります。

## 今夜見える星

`@johnmorrisdotca/hoshi-stars/tonight` は、ある場所と時刻に見える星を一覧にします。地平線より上で、太陽が十分に低く、大気で暗くなった後もその場所の限界より明るい星です。[今夜のページ](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html)は、この呼び出しに場所の選択を付けたものです。DOM を使わない純粋な計算で、時刻は引数で渡します。

```ts
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const sky = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(sky.twilight, sky.stars[0]!.star.name); // night Sirius
```

`sky` には `limit`（`"city"`、`"suburb"`、`"rural"`、`"dark"` か等級）、`minAltitude`、`extinction`、`moonPenalty`、`all` を指定できます。各星には `altitude`、`azimuth`、`airmass`（Kasten と Young）、`apparentMagnitude`、`ease`（`"easy"`、`"needs dark adaptation"`、`"not tonight"`）があります。`sunPosition`、`sunAltitude`、`twilightOf`、`airmass` も使えます。ルールと限界は[ガイド](tonight.md)にあります。
