---
title: 星の世界へ
section: explanation
order: 33
description: 近くの星、ほかの星から見た空、飛行、立体の星座、暗い星、惑星のある近くの星を説明します。
---

[English](../tour-space.md)

## 近くの星

`@johnmorrisdotca/hoshi-stars/nearby` は、Yale の視差カタログのうち明るい星に入らない5,593個を加えます。プロキシマ・ケンタウリ、バーナード星、ウォルフ359などで、それぞれ距離とその誤差があります。別のエントリーポイント（gzip で約240 kB）なので、明るい星の読み込みは増えません。

```ts
import { stars } from "@johnmorrisdotca/hoshi-stars";
import { nearbyStarByName, nearbyStars } from "@johnmorrisdotca/hoshi-stars/nearby";
import { nearest } from "@johnmorrisdotca/hoshi-stars/nearest";

const barnard = nearbyStarByName("Barnard's Star")!;
console.log(`${barnard.lightYears!.toFixed(2)} ${barnard.lightYearsError!.toFixed(2)}`);        // 5.98 0.01
const close = nearest({ x: 0, y: 0, z: 0 }, { by: "space", among: [...stars(), ...nearbyStars()], count: 1 });
console.log(`${(close[0]!.thing as { name?: string }).name} ${close[0]!.distance.toFixed(2)}`); // Proxima Centauri 4.24
```

距離がよい（誤差5%未満）星は332個、まずまず（5〜20%）は1,195個、おおまか（20%超）は3,569個で、497個は視差が0以下で距離がありません。位置は4,371個が 2MASS、133個が UCAC4（暗い星のタイルで見つけたもの）で、残りの1,089個は Yale カタログ自身の値で、粗いという印が付きます。詳しくは[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)をご覧ください。

## ほかの星から見た空

`@johnmorrisdotca/hoshi-stars/sky-from` は、距離のある星すべてを、ほかの星や宇宙の任意の点から見える位置に移し、新しい赤経、赤緯、距離、実視等級（`m' = M + 5 log10(d' / 10 pc)`）を返します。太陽も星の1つです。アルファ・ケンタウリから見ると、カシオペヤ座の0.45等の星です。近い星は大きく動き、遠い星はほとんど動きません。方向は地球の軸のままなので、星図と図法は地球と同じように使えます。視差のない明るい星2,517個は移せないので除き（`skipped` が数えます）、視点の星も除きます。`/sky-from/nearby` は、近くの星を加える別のエントリーポイントです。

```ts
import { skyFrom } from "@johnmorrisdotca/hoshi-stars/sky-from";

const sky = skyFrom("Rigil Kentaurus");
const sun = sky.find((star) => star.id === "sun")!;
console.log(`${(sun.rightAscension / 15).toFixed(2)} h ${sun.declination.toFixed(1)} ${sun.magnitude.toFixed(2)}`); // 2.66 h 60.8 0.45
console.log(sky.length, sky.skipped);                                                                        // 2562 2518
```

| 関数 | 返すもの |
|---|---|
| `skyFrom(viewpoint, { magnitude?, among? })` | `SeenSky`：明るい順の `SeenStar`（`rightAscension`、`declination`、`lightYears`、`parsecs`、`magnitude`、`absoluteMagnitude`、`colourIndex`、`star`）と `skipped`。視点は、星、名前、パーセクの点 `{ x, y, z }` |
| `skyFromWithNearby(viewpoint, { magnitude? })`（`/sky-from/nearby`） | 明るい星と近くの星に対して同じもの |

デモには **View from** の選択（地球の空、アルファ・ケンタウリ、シリウスなど、または選んだ星）があり、星図、星座の線、近くの欄をそこから描き直し、アドレスに `from=HR5459` として残します。`scripts/check-sky-from.py` は、結果を astropy と手動で照合します。詳しくは[ほかの星から見た空](https://johnmorrisdotca.github.io/hoshi-stars/docs/)をご覧ください。

## 星の間を飛ぶ

`@johnmorrisdotca/hoshi-stars/flight` は、飛ぶカメラの計算です。太陽を原点にしたパーセクの位置（`skyFrom` が受け取る点なので、今いる所の空は `skyFrom(state.position)` です）、向き、光速の倍数の速さを扱います。`/flight/places` は、星、近くの星、メシエの銀河を、距離がどこまで分かっているかを添えて、行き先にします。どちらも何も描きません。

```ts
import { flightReadout, flightSpeedFor, flightStart, flyToward } from "@johnmorrisdotca/hoshi-stars/flight";
import { flightAddress, flightPlaceById } from "@johnmorrisdotca/hoshi-stars/flight/places";

const vega = flightPlaceById("hr-7001")!;
let flight = { ...flightStart(), speed: flightSpeedFor(vega.lightYears / 3.2616, 4) };
let seconds = 0;
for (;;) {
  const leg = flyToward(flight, vega.position, 1 / 30, { stopAt: 1e-6, easeSeconds: 0.25 });
  flight = leg.state;
  seconds += 1 / 30;
  if (leg.arrived) break;
}
console.log(flight.speed, seconds.toFixed(1), flightReadout(flight.position).lightYears.toFixed(1)); // 1000000000 6.0 25.1
console.log(flightAddress("HR-7001")?.at);                                                           // hr-7001
```

| 関数 | 返すもの |
|---|---|
| `flightStart()` | 太陽にある `FlightState`：`position`、`heading`、`speed` |
| `flyStep(state, seconds)` | 向いている方向に進んだ後の状態 |
| `flyToward(state, target, seconds, { stopAt?, easeSeconds? })` | `FlightLeg`：行き先を向いて進んだ `state`、`arrived`、`remaining`、`moved`。止まる点は通り過ぎず、`easeSeconds` を指定すると減速して着きます |
| `FLIGHT_SPEEDS`、`stepFlightSpeed(speed, 1 or -1)`、`flightSpeedFor(parsecs, seconds)` | 1 c から10兆 c まで10倍刻みの目盛り、1段階の変更、指定の時間で距離を進む最も遅い目盛り |
| `LIGHT_SPEED`、`flightTime(parsecs, speed)` | 1 c で毎秒進むパーセク、1区間にかかる秒数 |
| `flightReadout(position)` | 太陽からの距離（`parsecs`、`lightYears`、`astronomicalUnits`、`kilometres`）、`lightSeconds`、ふさわしい `scale` |
| `flightPoint(rightAscension, declination, lightYears)` | 方向と距離で決まる場所 |
| `fromCamera(place, camera, unit?)` | カメラから見た場所。先に64ビットの数で引き算します（原点を動かす方式） |
| `flightPointText(position)`、`flightPointOf(text)` | 点をアドレス用の `pc_<x>_<y>_<z>` にする、とその逆 |
| `flightPlace(thing)`、`flightPlaceById(id)`、`flightPlaces()`（`/flight/places`） | 星、近くの星、メシエの銀河から `FlightPlace`（`id`、`name`、`kind`、`position`、`lightYears`、`lightYearsError`、`certainty`）。ID（`sun`、`hr-7001`、`gctp-3278`、`M31`）で指定。近い順の短い一覧 |
| `flightAddress(text)`（`/flight/places`） | アドレスから読んだカメラの場所：場所の ID か点と、書き戻す唯一の形 `at` |

デモの[飛行のページ](https://johnmorrisdotca.github.io/hoshi-stars/flight.html)は、これらを使って太陽からベガへ飛んで戻ります。空はカメラの位置から描き直し、遠くからは太陽も星になり、近くの明るい星は球になります。位置はパーセクの64ビットの数なので、太陽の近くではメートル、アンドロメダ銀河では数千キロメートルの細かさです。飛行画面ではメシエの星団や星雲までのおおよその距離も使います。プレアデス星団にはアルキオネの距離を使います。

飛ぶ画面は要素です。`<hoshi-flight at="sun"></hoshi-flight>`（`/flight/element`、定義は `/flight/define`）には、`goTo(id)`、`lookAt(id)`、`status`、`moving`、`arrived`、太陽の停止点の `home`（距離は `sun-stop` で指定）を伝える `hoshi-flight` イベントがあります。パッケージの任意の peer 依存の three.js で描き（`npm install three`）、デモの `embed-flight.html` は iframe に入れたものです。属性、イベント、フレームワークは[自分のページで星の間を飛ぶ](flight.md)にあります。

## 立体の星座

`@johnmorrisdotca/hoshi-stars/constellation-3d` は、星座の図の星を、位置と視差から空間に置きます。それぞれ視差の誤差が許す範囲と、地球からの視線が付きます。地球から見ると、どの星も距離に関係なく星図と同じ位置にあり、横に回すと距離が並んで見えます。Yale カタログの視差は地上の望遠鏡で測ったおおまかな値なので、星ごとに品質があります（誤差5%未満は `good`、20%までは `fair`、それより大きいと `rough`、なければ `none`）。推測の距離には置きません。視差がなければ視線の線だけになり、誤差の幅が距離より大きければ中央の点のない範囲になります。88の図の593個の星のうち、距離がよいのは25個、まずまずは108個、おおまかは370個、ないのは90個です。`distanceQualityTable()` で、今どの星座を回して見る価値があるかが分かります。

```js
import { constellationIn3D } from "@johnmorrisdotca/hoshi-stars/constellation-3d";

const orion = constellationIn3D("Ori");
// Alnilam has no parallax, so it has no distance: it is the one with none
console.log(orion.counts); // { good: 0, fair: 1, rough: 6, none: 1 }
```

デモにはページがあります（`constellation-3d.html`。各星座のページの「See it in 3D」からも開けます）。星座を選び、地球からの姿を見て、ドラッグするか **Turn 90°** を押すと、各星が光年の距離に誤差の棒つきで並びます。**View from** で別の星からも見られます。kazoku-ui の共有レンダラーで描き（WebGL コンテキストは1つで、動くときだけ、毎秒30フレームまで）、埋め込みページ `embed-3d.html` と、ページの作り方ごとのコードがあります。WebGL のないページは、同じ数値から横から見た図を SVG で描けます。詳しくは[立体の星座](constellation-in-3d.md)をご覧ください。

## 暗い星

`@johnmorrisdotca/hoshi-stars/faint` は、UCAC4（米国海軍天文台の CCD 天体写真儀のカタログ）から、12等までの2,461,864個の星を加えます。数千個ずつの空のタイルで、ページは表示する部分だけを読み込み、メインの読み込みには何も足しません。UCAC4 自身が測った行だけで、Hipparcos や Tycho から写した行は入れていません。等級は、あれば APASS の V、なければ UCAC4 の値（V と R の間）で、色は APASS の B-V です。明るい側の227,998個の等級には、APASS DR10のVを使っています。この層は6〜8.5等の星が少なく（6.5〜8等は7,838個）、赤緯およそ+20度より北では、8.5〜9.5等の星の等級が0.4等ほど暗すぎます。すき間を埋めるデータは作ってあり、まだ取り込んでいません（ガイドを参照）。タイルはデモの Pages サイトにあり（gzip で合計12.6 MB。npm パッケージには入りません）、`faintSky()` が読み込みます。

```js
import { faintTilePath, faintTilesFor } from "@johnmorrisdotca/hoshi-stars/faint";

console.log(faintTilesFor({ rightAscension: 83.8, declination: -5.4, radius: 1 }, 9).map(faintTilePath).join(" ")); // L0/8-8.bin
```

デモの地図には **Faint stars** レイヤーがあります。オリオン座にズームすると星が増え、地図の下に `Stars to magnitude 9.5 here` と表示されます。数、タイルの形式、入れていないものは[ガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります（ライセンスの文は `NOTICE.md`）。

## 近くの星と、その惑星

`@johnmorrisdotca/hoshi-stars/near-stars` は、20光年以内の73の恒星系（アルファ・ケンタウリとプロキシマ、バーナード星、ウォルフ359、シリウスなど）で、分かる場合は英語と日本語の名前、位置（J2000）、誤差つきの距離、伴星、すべての値の出典があります。`@johnmorrisdotca/hoshi-stars/exoplanet-hosts` は、惑星が確認された恒星80個（50光年以内のもの、それより遠い IAU 命名のもの、TRAPPIST-1）で、各惑星の名前と公転周期があります。惑星は NASA Exoplanet Archive のデータで、恒星の位置と距離は Yale の表と 2MASS のもので、Archive の Gaia や Hipparcos の値は使いません。惑星を表示するページには `EXOPLANET_ARCHIVE_ACKNOWLEDGEMENT` を表示します。範囲は `NEAR_STAR_LIMIT_LY`（20）と `EXOPLANET_HOST_LIMIT_LY`（50）です。項目とルールは[ガイド](near-stars.md)にあります。

```ts
import { exoplanetHostByName } from "@johnmorrisdotca/hoshi-stars/exoplanet-hosts";
import { nearStarByName } from "@johnmorrisdotca/hoshi-stars/near-stars";

const sirius = nearStarByName("Sirius")!;
console.log(sirius.nameJa, sirius.lightYears.toFixed(1), sirius.members.map((m) => m.name));  // シリウス 8.5 [ 'Sirius', 'Sirius B' ]
console.log(exoplanetHostByName("Proxima Cen")!.planets.map((p) => p.name));                  // [ 'Proxima Cen b', 'Proxima Cen d' ]
```
