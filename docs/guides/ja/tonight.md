---
title: 今夜見える星
section: how-to
order: 14
description: "ある場所・ある時刻に見える星を、太陽・空の暗さ・大気の影響まで考えて調べます。visibleStars、薄明、大気路程、星ごとの見やすさ。"
---

[English](../tonight.md)

`@johnmorrisdotca/hoshi-stars/tonight` は「いま、ここから、何が見えるか」に答えます。[星図](sky-charts.md)の `horizontal`(高度と方位)を土台に、星が見えるかどうかを決める3つ(太陽、空そのものの明るさ、大気)を加えます。純粋な計算でDOMも時計も読まず(時刻は渡します)、独立したimportなので、使わないページが余計なものを読みこむことはありません。[デモのTonightページ](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html?lang=ja)は、この呼び出しに場所の選択をつけたものです。

```js
import { visibleStars } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const night = visibleStars({ observer: vancouver, when: new Date("2026-11-08T10:00:00Z"), sky: { limit: "suburb" } });
console.log(`${night.twilight}, limit ${night.limitingMagnitude}: ${night.stars.length} stars, the brightest ${night.stars[0].star.name}`);

const noon = visibleStars({ observer: vancouver, when: new Date("2026-11-08T20:00:00Z") });
console.log(`${noon.twilight}: ${noon.stars.length} stars`);

const polaris = night.stars.find((one) => one.star.name === "Polaris");
console.log(`Polaris ${polaris.altitude.toFixed(0)} degrees up, ${polaris.ease}`);
```

出力は次のとおりです。

```text
night, limit 5: 543 stars, the brightest Sirius
day: 0 stars
Polaris 50 degrees up, easy
```

## 呼び出しが決めること

次のすべてを満たす星がリストに入ります。

1. **地平線の上にあること**(`sky.minAltitude`、既定は0度)。
2. **空が十分に暗いこと。** 太陽の高度から薄明が決まります。`day`(昼)、`civil`(市民薄明、-6度まで)、`nautical`(航海薄明、-12度)、`astronomical`(天文薄明、-18度)、`night`(夜)。それぞれで見える最も暗い等級は、こちらで決めたおおまかな線です(昼は約-5、市民薄明の終わりで1.5、航海薄明の終わりで4.5、-15度ごろに場所そのものの限界)。測定値ではありません。
3. **場所の限界。** `sky.limit` は `"city"`(4)、`"suburb"`(5)、`"rural"`(6、既定)、`"dark"`(6.5)、または数値で、天頂で見える最も暗い星の等級です(こちらで決めたまるめた数値で、ボートル・スケールの8〜9、6〜7、4〜5、2〜3の各段階の限界に近い値です)。`sky.moonPenalty` は、月の明るさとして渡した等級ぶんだけ限界を下げます。
4. **大気。** 大気路程はカステンとヤングの式(1989年)で、天頂で1、高度30度で2、地平線で約38です。星は `0.2 x (大気路程 - 1)` 等級ぶん暗くなります(`sky.extinction`。空気の澄んだ低い場所で0.2、もやでは0.3〜0.4。天頂での1の分は、場所の限界にすでに含まれています)。高度3度の星は、頭上にあるときより約3等級暗くなります。

`stars`(明るい順)の各星は、`altitude`、`azimuth`(北から東まわり)、`airmass`、`apparentMagnitude`、そして `ease` をもちます。`"easy"`(限界より1等級以上明るい)、`"needs dark adaptation"`(限界から1等級以内。明かりなしで20分ほど目をならします)、`sky.all: true` のときは `"not tonight"` も入ります。

部品も公開しています。`sunPosition(when)`、`sunAltitude(observer, when)`、`twilightOf(altitude)`、`airmass(altitude)`、`nightOf(observer, when, options)`、`SKY_LIMITS` です。太陽は天文年鑑の低精度の式で、1950〜2050年に0.01度の精度です。

`moonGlare(observer, when)` は、`moonPenalty` を渡さないときに `visibleStars` が使う月のまぶしさ(等級)です。月が地平線の下なら 0、上なら照らされている割合の 2 倍です(こちらの見積もり)。`starsBelowHorizon({ observer, when, magnitude })` は地平線のすぐ下の星を返します。星図の円の外に薄く描くためのもので、どれも見えません。

## 時刻ではなく、夜を選ぶ

`nightOf(observer, when, { at, timeZone })` は、ある日付の夜のうちの1つの時刻を選びます。その日の夜は、その日の現地の正午から次の日の正午までで、日付は `timeZone`(IANAタイムゾーン名。省略すると端末のタイムゾーン)で読むので、サマータイムにも従います。`at: "darkest"`(初期値)なら、その24時間のうち太陽がいちばん低い時刻、つまり太陽時の真夜中を探して、1分きざみで返します。時計の0時ではありません(時計の0時は、1〜2時間ずれることがあります)。`at: "22:00"` なら、その日の夜の時計の22:00です(12:00より前の時刻は、その夜の明け方の時間になります)。返すのは `{ when, sunAltitude, twilight, dark }` です。太陽が-18度まで下がらない場所(白夜、高緯度の夏)でも、いちばん暗い時刻を返し、`dark` は false になります。

```js
import { nightOf } from "@johnmorrisdotca/hoshi-stars/tonight";

const vancouver = { latitude: 49.28, longitude: -123.12 };
const zone = { timeZone: "America/Vancouver" };
// the night of 8 March, the day the clocks go forward: solar midnight is 01:23 daylight time, 08:23 UTC
const march = nightOf(vancouver, new Date("2026-03-08T20:00:00Z"), zone);
console.log(new Date(march.when).toISOString(), march.dark); // 2026-03-09T08:23:00.000Z true
// midsummer: the Sun only gets to -17.3 degrees, so the sky is never fully dark
const june = nightOf(vancouver, new Date("2026-06-21T20:00:00Z"), zone);
console.log(june.twilight, june.dark); // astronomical false
// 22:00 by the clock on the evening of 8 March, 05:00 UTC the next day
console.log(new Date(nightOf(vancouver, new Date("2026-03-08T20:00:00Z"), { ...zone, at: "22:00" }).when).toISOString()); // 2026-03-09T05:00:00.000Z
```

「今夜見える星」のページで「その時刻」を選ぶと、選んだ時刻の空を描きます。昼は星の位置を薄い点で示し、見える星の一覧には何も表示されません。「その夜」は昼なら `nightOf` で太陽がいちばん低くなる時刻を求めます。日が沈んだあと、その夜に空が暗くなるなら、選んだ時刻のままです。一晩中暗くならないときは、いちばん暗い時刻の空を描き、そのことを知らせます。夜明け前は前日の夜として扱います。「星だけ見る」は選んだ時刻の空を太陽の光なしで描きます。`<hoshi-my-sky>` でも `daylight` で同じ3つの空を選べます。どちらも描いた時刻を端末のタイムゾーンで表示します。`<hoshi-my-sky>` では `timezone` で変更できます。

## 季節の明るい星

`brightestOfSeason(season, observer)` は、季節の真ん中の月の15日、その場所の地方平均太陽時21時に、高度30度以上にある星を、明るい順に返します。冬は1月15日、春は4月15日、夏は7月15日、秋は10月15日です。南半球でも同じ月を使います。`count` を省くと6つです。雲や街の明かりは考えに入れていません。惑星は入りません。`SEASONS` は4つの季節の名前を、`["winter", "spring", "summer", "autumn"]` の順に並べたものです。メニューやループに使えます。

## 確かめた例

北極星は北半球の中緯度ではどの夜も見え、南の遠くからは見えません(赤道では地平線上にあり、大気で消えます)。シリウスは北緯73度より北では昇らず、昼間はどの緯度でもリストに入りません。どちらもパッケージのテストにあります。

## 流星群

「今夜見える星」か「空を見上げる」で「流星群」を選びます。丸印は放射点（流星がそこから飛び出してくるように見える点）です。数は、空全体で1時間に見える流星数の目安です。「流星の動きを再生」を押すと、まず例が1本すぐに流れ、その後は見積もった間隔で流れます。流星の動きはイメージで、予報ではありません。「空を見上げる」では、流星がいちばん多い流星群の放射点が地平線より上にあると、視点がそちらを向きます。1時間に1個未満の流星群は表示しません。

```ts
import { METEOR_SHOWERS, meteorRadiant, meteorRates, type MeteorRate, type MeteorStream } from "@johnmorrisdotca/hoshi-stars/meteors";

const place = { latitude: 49.28, longitude: -123.12 };
const when = Date.UTC(2026, 7, 13, 10);
const shower: MeteorStream = METEOR_SHOWERS.find((s) => s.code === "PER")!;
console.log(shower.parent, meteorRadiant(shower, when));
const rates: MeteorRate[] = meteorRates(place, when, "dark");
for (const rate of rates) console.log(rate.shower.name, rate.perHour.toFixed(1));
```

13の流星群について、[国際流星機構の2026年版流星カレンダー](https://www.imo.net/files/meteor-shower/cal2026.pdf)と[国際天文学連合の流星データセンター](https://www.ta3.sk/IAUC22DB/MDC2022/)のデータを使います。[出典](../../../NOTICE.md)もご覧ください。日付は2026年の協定世界時です。他の年は地球が軌道上の同じ区間を通る時期に合わせます。`meteorRadiant` は、日々の移動を反映した放射点の座標を、J2000の値（度）で返します。活動期間外は `null` です。

天頂出現数（ZHR）は、放射点が天頂にあり、6.5等の星まで見える空を想定した、1時間あたりの流星数です。活動期間の端に向かう数の減り方は、極大から端までの軌道上の区間のうち、まだ残っている割合を2乗して見積もります。さらに、放射点の高度の正弦と、光度比の「限界等級 − 6.5」乗を掛けます。観測地の空の明るさは、指定がなければ「いなか」（6等まで見える空）です。薄明と月明かりの影響は、星の場合と同じです。

活動期間中の流星群は、昼間や放射点が地平線の下にあるときも、0個として結果に含まれます。散在流星や突発的な出現増加は含みません。実際の数は大きく変わることがあり、特に10月りゅう座流星群としし座流星群は変動が大きいです。

## 限界

限界はおおまかな近似で、「オリオン座は見えるか」には向きますが、ぎりぎりの暗い星には向きません。月は `moonPenalty` を省くとこちらで求めます。位置は The Astronomical Almanac の低精度の式(D節)、位相角は Meeus『Astronomical Algorithms』第2版第48章の式48.3です。まぶしさの曲線はこちらの見積もりで、地平線の下では 0、上では照らされている割合の 2 倍です(三日月でおよそ 0.5、満月で空にあるときは 2)。自分の値にするときは `moonPenalty` を渡してください。カタログは6.0等までなので、暗い場所でもリストにある星より多くは見えません([暗い星](faint-stars.md)はもっと深くまで届きます)。惑星はリストに入りません。
