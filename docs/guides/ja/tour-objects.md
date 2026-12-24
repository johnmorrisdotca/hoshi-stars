---
title: 天体、星の大きさ、近くのもの
section: explanation
order: 32
description: ディープスカイ天体、ブラックホール、写真、天の川、星の大きさと温度、近くにあるものを説明します。
---

[English](../tour-objects.md)

## ディープスカイ天体

エントリーポイントは2つで、ページが払うのは使う分だけです。`@johnmorrisdotca/hoshi-stars/deep-sky` はメシエ天体110個（gzip で約6 kB）、`@johnmorrisdotca/hoshi-stars/deep-sky/ngc-ic` は NGC と IC の天体を加えて全11,898個（gzip で約220 kB）です。関数はどちらも同じです。データは Wikidata（CC0）を2026-11-08に読み、NASA/IPAC の NED と照合しました。数値は [NOTICE.md](../../../NOTICE.md) にあります。

```ts
import { deepSky, deepSkyObject, messier } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m31 = deepSkyObject("M31")!;              // or "NGC 224", "Messier 31", "Andromeda Galaxy", in any case
console.log(m31.id, m31.ngc, m31.name, m31.type, m31.magnitude);                  // M31 NGC 224 Andromeda Galaxy galaxy 3.4
console.log(m31.rightAscension.toFixed(3), m31.declination.toFixed(3));           // 10.685 41.269
console.log(messier().length, deepSky({ type: "globular cluster" }).length);      // 110 29
console.log(deepSky({ magnitude: 4 }).map((o) => o.id));                          // [ 'M7', 'M31', 'M42', 'M44', 'M45' ]
```

| 関数 | 返すもの |
|---|---|
| `messier()` | M1〜M110の110個（`/deep-sky` のみ） |
| `deepSky({ catalogue?, magnitude?, type? })` | 条件に合う天体をカタログ順（メシエ、NGC、IC）で。`catalogue` は `"messier"`、`"ngc"`、`"ic"`（その番号を持つ天体）、`magnitude` は含める最も暗い等級 |
| `DEEP_SKY_CATALOGUES`、`DEEP_SKY_TYPES` | `catalogue` が受け付けるカタログ名（`"messier"`、`"ngc"`、`"ic"`）と、`type` が受け付ける天体の種類 |
| `deepSkyObject(text)` | `M31`、`NGC 224`、`IC 434`、その天体が持つほかの NGC や IC の番号、英語の名前で指定した1つ。なければ `undefined` |
| `galaxyDistance(object)` | 銀河の距離（次の節の形）。銀河でないものや距離のない銀河は `null`（`/deep-sky` はメシエの銀河だけ） |

天体には、`id`、`messier`、`ngc`、`ic`（それぞれ `"NGC 224"` のような文字列）、`otherIds`、`name`、`type`（`galaxy`、`globular cluster`、`open cluster`、`nebula`、`planetary nebula`、`supernova remnant`、`other`）、`constellation`（IAU の略号）、`rightAscension` と `declination`（J2000 の度）、`magnitude`（実視等級か `undefined`）、`sizeArcmin`（長径か `undefined`）があります。

- **M102** は、どの天体か意見が分かれるメシエ天体です。メシエ自身の説明は M101 に合いますが、現代の一覧では銀河 NGC 5866 とされ、この表もそうしています。**M40** は二重星（Winnecke 4）、**M73** は並んだ4つの星で、メシエが載せたのでどちらも `other` です。
- **メシエ天体の等級と大きさ**は、NASA HEASARC のメシエ表にある実視等級と長径です。Wikidata の V バンド等級は14個で1等以上ずれているためです（4つの惑星状星雲は中心星の値）。NGC と IC の等級は Wikidata の値ですが、惑星状星雲にはありません（Wikidata の値は中心星のものです）。約4割は等級がなく、大きさはほとんどありません。
- **位置**は Wikidata の値です。すべてのメシエ天体と、ほかの一部を NED と比べました。1分角より離れていた天体は [NOTICE.md](../../../NOTICE.md) に載せ、Wikidata が誤っていた場合は NED の位置を使っています。

### 銀河までの距離

`galaxyDistance(object)` は、10,231個の銀河のうち6,201個（メシエの銀河40個はすべて）について、Wikidata の「地球からの距離」の記述（CC0）の中央値を返します。結果は `GalaxyDistance` で、`lightYears` と `parsecs`、`error`（両方の単位を持つ `DistanceValue`。範囲を示す記述がなければ `null`）、`method`、`sources`（`GalaxyDistanceSource`：`name`、`licence`、調べるための Wikidata の項目番号 `items`、`values`）、`count`、`spread`（最小と最大の記述 `low` と `high`。それぞれ `DistanceValue`）、`disagree` があります。`method` はいつも `"compiled, method not stated"` です。Wikidata は公表値を集めていて方法を示さないため、ある値を別の方法の値と平均することはなく、`error` は合計の誤差ではなく記述自体の範囲です。最大の記述が最小の1.2倍を超えると `disagree` は `true` で、距離は桁が示すほど正確ではありません。Wikidata で非推奨の記述と、20キロパーセク未満の値（表で銀河とされている星団）は使いません。詳しい内容と使わないほかの出典は[ガイド](deep-sky-pictures.md)と [NOTICE.md](../../../NOTICE.md) にあります。

```ts
import { deepSkyObject, galaxyDistance } from "@johnmorrisdotca/hoshi-stars/deep-sky";

const m74 = galaxyDistance(deepSkyObject("M74")!)!;
console.log(Math.round(m74.lightYears / 1e5) / 10, m74.count, m74.disagree);               // 29.2 2 true
console.log(m74.spread.low.parsecs, m74.spread.high.parsecs, m74.method);                  // 7200000 10731000 compiled, method not stated
console.log(galaxyDistance(deepSkyObject("M33")!)!.error?.parsecs, m74.sources[0]?.items);  // 100000 [ 'Q14013' ]
```

## ブラックホール

`@johnmorrisdotca/hoshi-stars/black-holes` は、空の位置がある301個のブラックホールです。X線連星の中の恒星質量のもの78個（はくちょう座X-1、V404 Cygni、A0620-00）、伴星の軌道や重力レンズの星から見つかった静かなもの5個（Gaia BH1、BH2、BH3、VFTS 243、OGLE-2011-BLG-0462）、質量が測定された超大質量のもの218個（いて座A*、M87*、M31のもの）です。それぞれに質量と距離とその範囲、伴星、見つかった方法、年、各事実の出典の論文があります。別のエントリーポイント（gzip で約22 kB）です。詳しい内容、`candidate`（候補）の意味、除いたものは[ブラックホール](black-holes.md)のガイドに、出典と利用条件は [NOTICE.md](../../../NOTICE.md) にあります。

```ts
import { blackHole, blackHoles } from "@johnmorrisdotca/hoshi-stars/black-holes";

const sgr = blackHole("Sgr A*")!;     // or "Sagittarius A*", in any case
console.log(sgr.kind, sgr.constellation, sgr.massSuns?.value, sgr.sources.mass[0]?.citation);  // supermassive Sgr 4297000 GRAVITY Collaboration 2022, A&A 657, L12
console.log(blackHoles({ kind: "quiet" }).map((b) => b.name).join(", "));  // VFTS 243, Gaia BH2, Gaia BH1, OGLE-2011-BLG-0462, Gaia BH3
```

## ディープスカイ天体の大きさと写真

銀河、星団、星雲は点ではありません。アンドロメダ銀河の長さは3度あります。`@johnmorrisdotca/hoshi-stars/deep-sky/shape` は、カタログが測った大きさ、軸の比、角度（9,812個の銀河は RC3 と NASA/IPAC NED。全11,898天体は `.../deep-sky/ngc-ic-shape` で、そのうち9,888個に大きさがあります）と、空の上の輪郭を返します。`.../deep-sky/pictures` は、145枚の写真（サーベイ画像98枚、自然な色の写真16枚、その上に重ねるより精細な ESA/Hubble・ESA/Webb・ESO の画像31枚。メシエ天体84個と明るめの NGC と IC の天体31個）がそれぞれどこにあるかを返します。ファイル（1枚は最大90 kB、合計約10 MB）は npm パッケージではなくデモサイトにあり、`pictureUrl` は既定でそこを指します。どの項目も測定値か `undefined` で、推測はしません。短径や角度がなければ、誰も測っていない楕円ではなく、円として描きます。写真はサーベイ画像（NASA の SkyView を通じた SDSS、2MASS、WISE）、NSF NOIRLab と ESO の自然な色の写真（CC BY 4.0）、ESA/Hubble・ESA/Webb・ESO の画像（CC BY 4.0）で、実際の位置と大きさに合わせて置き、[NOTICE.md](../../../NOTICE.md) に出典を載せています。[ガイド](deep-sky-pictures.md)をご覧ください。

```ts
import { deepSkyObject } from "@johnmorrisdotca/hoshi-stars/deep-sky";
import { deepSkyOutline, deepSkyShape, measuredParts } from "@johnmorrisdotca/hoshi-stars/deep-sky/shape";
import { deepSkyPicture, pictureCorners } from "@johnmorrisdotca/hoshi-stars/deep-sky/pictures";

const m31 = deepSkyObject("M31")!;
const shape = deepSkyShape(m31);
console.log(shape.majorArcmin, shape.minorArcmin, shape.positionAngle, shape.source);   // 190.5 61.7 35 RC3
console.log(measuredParts(deepSkyShape(deepSkyObject("M42")!)).oval);                    // false
console.log(deepSkyOutline(m31, shape, 8)!.length, pictureCorners(deepSkyPicture("M31")!).length);   // 9 4
```

## 天の川

`@johnmorrisdotca/hoshi-stars/milky-way` は、約11 kB の天の川の明るさの地図です。銀河赤道に沿う帯、いて座の方向の明るい中心、より暗い場所としてのグレートリフト、石炭袋、はくちょう座の裂け目があります。`scripts/make-milky-way-data.py` が、SAO の恒星の数、NASA の IRAS 100ミクロンの塵の地図、独自に描いたバルジから作ります（[NOTICE.md](../../../NOTICE.md)）。空の写真はなぞっていません。

```ts
import { milkyWayBands, milkyWayBrightness } from "@johnmorrisdotca/hoshi-stars/milky-way";

console.log(milkyWayBrightness({ rightAscension: 266.4, declination: -28.9 }) > 0.7);  // true
console.log(milkyWayBands([0.2, 0.5]).map((band) => band.strips.length));              // [ 188, 10 ]
```

`milkyWayBrightness(point)` は0（暗い空）から1（中心）を返し、`milkyWayBands(levels, { step })` は `project` に渡す空の点の帯を返し、`milkyWayTexture({ width })` は WebGL の天球用に全天を RGBA のテクスチャに描きます（`detail` で塵の筋をくっきりさせます）。`toGalactic` と `fromGalactic` は座標系を変えます。デモはどの図法でも星の下にやわらかい帯として描き、**Milky Way** ボタンで消せます。

## 星の大きさ・温度・姿

`@johnmorrisdotca/hoshi-stars/profile` は、カタログの値から、星の熱さ、大きさ、明るさを、それぞれの不確かさつきで求めます。`@johnmorrisdotca/hoshi-stars/portrait` は、その数値から、単独か太陽と並べて SVG に描きます。絵には、写真ではなく数値から描いたもので、表面の模様は一般的なものだと書きます。

```ts
import { starByName } from "@johnmorrisdotca/hoshi-stars";
import { starComparison } from "@johnmorrisdotca/hoshi-stars/portrait";
import { starProfile } from "@johnmorrisdotca/hoshi-stars/profile";

const arcturus = starProfile(starByName("Arcturus")!);
console.log(Math.round(arcturus.temperature!.value), arcturus.radius!.value.toFixed(1), arcturus.radius!.basis); // 4487 22.4 parallax
console.log(starComparison(arcturus, { name: "Arcturus" })!.startsWith("<svg"));                                 // true
```

標準誤差1つ分の範囲に、CHARA Array が円盤を分解した43個の星のうち33個の測定値が入ります。どれが外れるか、その理由、ページ、サーバー、iframe で同じことをする方法は[ガイド](star-profile.md)にあります。

## 近くにあるもの

`@johnmorrisdotca/hoshi-stars/nearest` は、星、天体、名前、点にいちばん近い星（またはメシエ天体）を、空の上の角度か宇宙での距離で探し、ある星座に接する星座も返します。5,080個すべての星への1回の検索は約1ミリ秒です（ノートパソコンで0.5〜1.1ミリ秒。`test/nearest.test.ts` で測定）。索引はなく、すべての星を調べます。

```ts
import { nearest, neighbouringConstellations, within } from "@johnmorrisdotca/hoshi-stars/nearest";

const alcor = nearest("Mizar", { count: 3 }).find((n) => n.thing.name === "Alcor")!;
console.log(alcor.angle.toFixed(2));                                                          // 0.20
console.log(within("Alcyone", 1, { magnitude: 5 }).length);                                // 5
const close = nearest("Sirius", { by: "space", count: 2 });
console.log(close.map((n) => `${n.thing.name} ${n.distance.toFixed(1)}`));                    // [ 'Procyon 5.2', 'Ran 8.0' ]
console.log(close.skipped);                                                                   // 2517
console.log(nearest("M31", { kind: "deep-sky", count: 2 }).map((n) => n.thing.id));          // [ 'M32', 'M110' ]
console.log(neighbouringConstellations("Ori").map((c) => c.abbreviation));                    // [ 'Eri', 'Gem', 'Lep', 'Mon', 'Tau' ]
```

| 関数 | 返すもの |
|---|---|
| `nearest(target, { count?, within?, by?, kind?, date?, magnitude?, among? })` | 近い順に、`{ thing, angle }`（度）か、`by: "space"` では `{ thing, distance, parsecs, error }`（光年） |
| `within(target, radius, options?)` | 半径内のすべて（度。宇宙の距離なら光年） |
| `neighbouringConstellations(text)` | 境界の一部を共有する星座 |

対象は、星、ディープスカイ天体、名前（`"Mizar"`、`"M31"`）、`{ rightAscension, declination }`、宇宙の距離ならパーセクの点 `{ x, y, z }` です。立体の答えはこのカタログの範囲だけです。5,080個のうち視差がある2,563個の星が対象で、`error`（光年）は両方の星に視差の誤差がある場合に2つの誤差から求め（2,329個にあります）、それ以外は `undefined` です。`skipped` は除いた星の数です。[近くの星](tour-space.md#近くの星)も数えるには `among: [...stars(), ...nearbyStars()]` を渡します。詳しくは[近くにあるもの](https://johnmorrisdotca.github.io/hoshi-stars/docs/)をご覧ください。
