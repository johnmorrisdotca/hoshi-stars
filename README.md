<p align="center"><a href="https://johnmorrisdotca.github.io/hoshi-stars/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hoshi-stars/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/hoshi-stars/main/docs/images/thumbnail.png" alt="Hoshi Stars: a sky chart of Orion with its constellation lines, on the soft band of the Milky Way." width="1200"></picture></a></p>

# Hoshi Stars 星

<p>Part of <strong>Space Program X (SPX)</strong>, the space packages: <a href="https://github.com/johnmorrisdotca/wakusei-planets">Wakusei Planets</a> · <a href="https://github.com/johnmorrisdotca/hoshi-stars">Hoshi Stars</a> · <a href="https://github.com/johnmorrisdotca/chikyu-earth">Chikyu Earth</a> · <a href="https://github.com/johnmorrisdotca/uchusen-rockets">Uchusen Rockets</a></p>

<p lang="ja">宇宙をテーマにした <strong>Space Program X (SPX)</strong> のパッケージの1つです。<a href="https://github.com/johnmorrisdotca/wakusei-planets">Wakusei Planets</a> · <a href="https://github.com/johnmorrisdotca/hoshi-stars">Hoshi Stars</a> · <a href="https://github.com/johnmorrisdotca/chikyu-earth">Chikyu Earth</a> · <a href="https://github.com/johnmorrisdotca/uchusen-rockets">Uchusen Rockets</a></p>

**[Open the demo](https://johnmorrisdotca.github.io/hoshi-stars/)**: a sky chart you can turn, zoom and search, in English and Japanese. It runs in the browser on a phone, tablet or computer. It is free, with nothing to install and no account.

**[デモを開く](https://johnmorrisdotca.github.io/hoshi-stars/)**：回して、ズームして、検索できる星図です。英語と日本語に対応しています。スマートフォン、タブレット、パソコンのブラウザーで使えます。インストールもアカウントも不要で、無料です。

**The same stars, seen three ways:** the 88 Western constellations, the traditional Japanese names and figures, and the Chinese Three Enclosures and Twenty-Eight Mansions (三垣二十八宿), with names in English, Japanese and Chinese. It is for learning and comparing, not an authority on any tradition.

**同じ星を3つの見方で**。西洋の88星座、日本の伝統的な名前と図、中国の三垣二十八宿を、英語、日本語、中国語の名前つきで見られます。学んで比べるためのもので、どの伝統についての権威でもありません。

<p align="center"><img alt="The demo on a desk: the constellation Orion on the sky chart, its lines and boundary drawn over the Milky Way, with the search box and Orion's card beside it" src="docs/images/chart-desk.webp" width="620"> <img alt="The same chart on a phone: Orion with its bright stars named, and the zoom buttons under it" src="docs/images/chart-phone.webp" width="200"></p>

<p align="center"><img alt="The same patch of sky, side by side: on the left Orion with its Western figure, on the right the same stars under the Chinese mansion 參宿 (Shēn, the Three Stars) and its neighbours" src="docs/images/sky-cultures.webp" width="820"></p>

Know the limits before you rely on it. We drew the lines of the Chinese figures ourselves; they are not the traditional drawings. A figure with stars missing from our data (fainter than magnitude 6.0, or with no catalogue number in Wikidata) is drawn incomplete, and its card says how many are missing. The Chinese asterisms (named star patterns) come from Wikidata. More in [Sky cultures](docs/guides/tour-constellations.md#sky-cultures) and [Limits](docs/guides/data-and-trust.md#limits).

この絵の限界をはっきり書くと、次のとおりです。中国の図の線は独自に結んだもので、伝統的な図ではありません。データにない星（6.0等より暗いか、Wikidata にカタログ番号がない星）がある図は足りないまま描き、カードに何個足りないかを示します。中国の星官は Wikidata から読んでいます。詳しくは[星座の文化](docs/guides/ja/tour-constellations.md#星座の文化)と[制限](docs/guides/ja/data-and-trust.md#制限)をご覧ください。

## Who it is for / こんな方に

- **Teachers and students:** a chart to turn and zoom in any browser, and [sheets to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html) in English and Japanese: connect-the-dots constellations, a star wheel to cut out, a sky map for each month and the constellations for where you live.
  <br>**先生と生徒の方へ**。どのブラウザーでも回してズームできる星図と、英語と日本語の[印刷用シート](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)があります。星座の点つなぎ、切り抜いて作る星座早見盤、月ごとの星空の地図、住んでいる場所の星座です。
- **Stargazers and space fans:** [the constellations for your latitude this month](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45), [the Andromeda Galaxy](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep) among the deep-sky objects, [Cygnus X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes) among the black holes, and [the sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459).
  <br>**星を見る方、宇宙が好きな方へ**。[今月の自分の緯度で見える星座](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45)、ディープスカイ天体の[アンドロメダ銀河](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep)、ブラックホールの[はくちょう座X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes)、[ほかの星から見た空](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459)があります。
- **Researchers and outreach staff:** distances come with their errors, star sizes and temperatures with their uncertainties, and every source is named in [NOTICE.md](NOTICE.md). The tables download as CSV and Parquet ([data files](docs/guides/data-files.md)). Read [Limits](docs/guides/data-and-trust.md#limits) first, and see [How to cite](#how-to-cite--引用方法).
  <br>**研究や普及活動に関わる方へ**。距離には誤差が、星の大きさと温度には不確かさが付き、すべての出典は [NOTICE.md](NOTICE.md) にあります。表は CSV と Parquet でダウンロードできます（[データファイル](docs/guides/ja/data-files.md)）。先に[制限](docs/guides/ja/data-and-trust.md#制限)を読み、[引用方法](#how-to-cite--引用方法)もご覧ください。
- **People curious about the zodiac:** the twelve zodiac constellations are real star patterns along the Sun's path. The path also crosses a thirteenth, Ophiuchus, and the dates when the Sun is in each no longer match the traditional sign dates. See [Ophiuchus](https://johnmorrisdotca.github.io/hoshi-stars/constellation.html?c=Oph), or [all 88](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html), with their stars and their names in three cultures.
  <br>**星占いから興味を持った方へ**。黄道十二星座は太陽の通り道にある実際の星の並びです。通り道は13番目のへびつかい座も横切るので、太陽が各星座にいる日付は、伝統的な星座の日付と合わなくなっています。[へびつかい座](https://johnmorrisdotca.github.io/hoshi-stars/constellation.html?c=Oph)か、[88星座すべて](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html)の星と3つの文化の名前をご覧ください。
- **Learners and teachers of Japanese or Chinese, and readers in Japan and China:** every constellation is named in English, Japanese (with its hiragana reading) and Chinese (Traditional, Simplified and pinyin). You can also explore [the Japanese sky](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori) and [the Chinese sky](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7) under the names you know.
  <br>**日本語や中国語を学ぶ方、教える方、日本や中国の読者の方へ**。すべての星座の名前が英語、日本語（ひらがなの読みつき）、中国語（繁体字、簡体字、ピンイン）にあります。[日本の星空](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori)と[中国の星空](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7)を、知っている名前で見られます。
- **Site owners and developers:** the demo's "Put it in your page" panel writes an `<iframe>` for a chart, with no build step. The stars, constellations, Messier objects and seven projections are typed data with no dependencies, each a separate import. Installation and an example are below.
  <br>**サイトの運営者と開発者へ**。デモの「Put it in your page」パネルは、ビルドなしで星図の `<iframe>` を書き出します。星、星座、メシエ天体、7つの図法は、依存のない型つきデータで、それぞれ1つの import で使えます。インストール方法と API は下にあります。

## Try it now, nothing to install / インストールせずに試す

**Learn:** **[Sheets to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)** · **[Your sky from a place](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45)** (a sheet of this month's constellations for your latitude: pick your country, or tap Use my location) · **[The 88 constellations, a picture of each](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html)**

**学ぶ**　**[印刷用のシート](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)** · **[自分の場所の星空](https://johnmorrisdotca.github.io/hoshi-stars/kids.html?kind=guide&lat=45)**（今月の自分の緯度の星座のシート。国を選ぶか、「Use my location」を押します） · **[88星座を1つずつ絵で](https://johnmorrisdotca.github.io/hoshi-stars/constellations.html)**

**Tap the dots:** **[Tap the stars of a constellation in order](https://johnmorrisdotca.github.io/hoshi-stars/tap-dots.html)** (the connect-the-dots sheets as a game: the line grows as you tap 1, 2, 3)

**点をタップ**　**[星座の星を順にタップする](https://johnmorrisdotca.github.io/hoshi-stars/tap-dots.html)**（点つなぎのシートをゲームにしたもので、1、2、3と押すと線が伸びます）

**Tonight:** **[What can I see tonight?](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html)** (pick your country and region, or tap Use my location)

**今夜**　**[今夜、自分の場所で見えるもの](https://johnmorrisdotca.github.io/hoshi-stars/tonight.html)**（国と地域を選ぶか、「Use my location」を押します）

**Planisphere:** **[A star wheel to turn](https://johnmorrisdotca.github.io/hoshi-stars/planisphere.html)** (drag the wheel, or pick a date and time; the window shows the horizon at your latitude, north or south) · **[A star wheel to print](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)**

**星座早見盤**　**[回せる星座早見盤](https://johnmorrisdotca.github.io/hoshi-stars/planisphere.html)**（盤をドラッグするか、日付と時刻を選びます。窓は北半球か南半球の自分の緯度の地平線です） · **[印刷する星座早見盤](https://johnmorrisdotca.github.io/hoshi-stars/kids.html)**

**Look:** **[Orion on the sky chart](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[The Andromeda Galaxy](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep)** · **[Cygnus X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes)** · **[The sky from another star](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459)** (Alpha Centauri)

**見る**　**[星図のオリオン座](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[アンドロメダ銀河](https://johnmorrisdotca.github.io/hoshi-stars/?pick=D:M31&layers=milky,lines,names,deep)** · **[はくちょう座X-1](https://johnmorrisdotca.github.io/hoshi-stars/?pick=B:Cygnus%20X-1&layers=milky,lines,names,holes)** · **[ほかの星から見た空](https://johnmorrisdotca.github.io/hoshi-stars/?from=HR5459)**（アルファ・ケンタウリ）

**Three skies:** **[Western](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[Japanese](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori)** · **[Chinese](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7)** · **[日本語](https://johnmorrisdotca.github.io/hoshi-stars/?lang=ja)** · **[English](https://johnmorrisdotca.github.io/hoshi-stars/?lang=en)**

**3つの星空**　**[西洋](https://johnmorrisdotca.github.io/hoshi-stars/?go=Ori)** · **[日本](https://johnmorrisdotca.github.io/hoshi-stars/?culture=japanese&go=Ori)** · **[中国](https://johnmorrisdotca.github.io/hoshi-stars/?culture=chinese&ra=83.97&dec=-1.69&zoom=6.7)** · **[日本語](https://johnmorrisdotca.github.io/hoshi-stars/?lang=ja)** · **[English](https://johnmorrisdotca.github.io/hoshi-stars/?lang=en)**

**Put it in your page:** **[The embed page](https://johnmorrisdotca.github.io/hoshi-stars/embed.html)**

**ページに載せる**　**[埋め込みページ](https://johnmorrisdotca.github.io/hoshi-stars/embed.html)**

## For teachers and families / 先生とご家族へ

Hoshi Stars works in the browser on phones, tablets and computers. It is free and MIT-licensed, with nothing to install and no sign-up. [The sheets guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/printable-sheets.html) describes each printable sheet, and [the sky-charts guide](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/sky-charts.html) shows how to put a chart on your own page. Every source is credited in [NOTICE.md](NOTICE.md) and at the foot of each demo page.

Hoshi Stars は、パソコンだけでなく、スマートフォンやタブレットのブラウザーでも無料で使えます。コードは MIT ライセンスで、インストールや登録は不要です。各印刷用シートの説明は[シートのガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/printable-sheets.html)に、自分のページに星図を置く方法は[星図のガイド](https://johnmorrisdotca.github.io/hoshi-stars/docs/guides/sky-charts.html)にあります。すべての出典は [NOTICE.md](NOTICE.md) と各デモページの下部に記載しています。

```sh
npm install @johnmorrisdotca/hoshi-stars
```

```ts
import { starByName, starColour, starDistanceLightYears, starPosition, stars } from "@johnmorrisdotca/hoshi-stars";

const sirius = starByName("Sirius")!;
console.log(sirius.designation, sirius.magnitude, starColour(sirius));          // α CMa -1.46 #c9daff
console.log(starDistanceLightYears(sirius)?.toFixed(1), "light-years");          // 8.5 light-years
console.log(starPosition(starByName("Arcturus")!, Date.UTC(2100, 0, 1)).rightAscension.toFixed(1));   // 213.9
console.log(stars({ magnitude: 2 }).length, "stars as bright as magnitude 2");    // 50 stars as bright as magnitude 2
```

| Function / 関数 | Gives / 返すもの |
|---|---|
| `stars({ magnitude? })` | the stars down to a given magnitude, brightest first<br>指定した等級までの明るさの星（明るい順） |
| `starByHr(hr)`, `starByName(text)` | one star by its Bright Star Catalogue number, or its name (English or katakana) or designation<br>Bright Star Catalogue の番号、名前（英語かカタカナ）、符号で指定した1つの星 |
| `starPosition(star, when?)` | right ascension and declination (degrees, J2000 frame) carried by proper motion<br>固有運動を反映した赤経と赤緯（度、J2000） |
| `starDistanceLightYears(star)` | the distance from the parallax<br>視差から求めた距離 |
| `starDistance(star)` | the distance with its error and its nearest and farthest<br>誤差と、最も近い値・遠い値つきの距離 |
| `absoluteMagnitude(star)` | how bright the star would look from 10 parsecs, from its magnitude and parallax<br>等級と視差から求めた、10パーセクから見た明るさ |
| `luminosityClass(spectralType)` | the luminosity class in a spectral type: `Ia`, `III`, `V`<br>スペクトル型の光度階級：`Ia`、`III`、`V` |
| `starTemperatureK(bv)`, `blackBodyColour(kelvin)`, `starColour(star)` | temperature and a colour to draw<br>温度と、描くための色 |

Counts: 15 stars to magnitude 1, 50 to 2, 174 to 3, 518 to 4, 1,630 to 5 and 5,080 to 6.

個数：1等まで15個、2等まで50個、3等まで174個、4等まで518個、5等まで1,630個、6等まで5,080個です。

## Guides / ガイド

Start with the six tours near the top of the table, which have the examples and details for every entry point. Each of the other guides covers one subject. The API reference for every export is on the [documentation site](https://johnmorrisdotca.github.io/hoshi-stars/docs/).

表の上のほうにある6つの紹介ページには、すべてのエントリーポイントの例と詳しい説明があります。ほかのガイドは、1つのテーマを詳しく扱います。すべてのエクスポートのリファレンスは[ドキュメントサイト](https://johnmorrisdotca.github.io/hoshi-stars/docs/)にあります。

| Guide / ガイド | Japanese / 日本語版 |
|---|---|
| [Getting started](docs/guides/getting-started.md) | [はじめに](docs/guides/ja/getting-started.md) |
| [Sheets, charts and labels](docs/guides/tour-charts.md)<br>Printable sheets, See my sky, a chart in your page, star names and constellation lines, the sky by distance and the filters. | [シート、星図、名前の表示](docs/guides/ja/tour-charts.md)<br>印刷するシート、空を見上げる、ページの星図、名前と線、距離で見る空、絞り込みを説明します。 |
| [Constellations, boundaries and sky cultures](docs/guides/tour-constellations.md)<br>The 88 constellations, their pictures, the whole sky on one map, boundaries, lines and sky cultures. | [星座、境界、星座の文化](docs/guides/ja/tour-constellations.md)<br>88星座、星座の絵、全天の地図、境界、線、星座の文化を説明します。 |
| [Projections, your sky and names](docs/guides/tour-sky.md)<br>Map projections, the sky over a place, names, types of object, where facts come from and what you can see tonight. | [図法、自分の空、名前](docs/guides/ja/tour-sky.md)<br>図法、場所から見た空、名前、種類、出どころ、今夜見える星を説明します。 |
| [Objects, star sizes and neighbours](docs/guides/tour-objects.md)<br>Deep-sky objects, black holes, pictures, the Milky Way, star sizes and temperatures and nearby objects. | [天体、星の大きさ、近くのもの](docs/guides/ja/tour-objects.md)<br>ディープスカイ天体、ブラックホール、写真、天の川、星の大きさと温度、近くにあるものを説明します。 |
| [Out among the stars](docs/guides/tour-space.md)<br>Nearby stars, the sky from another star, flight, constellations in 3D, faint stars and near stars with planets. | [星の世界へ](docs/guides/ja/tour-space.md)<br>近くの星、ほかの星から見た空、飛行、立体の星座、暗い星、惑星のある近くの星を説明します。 |
| [Accuracy, outside data and versions](docs/guides/data-and-trust.md)<br>How well each star is known, outside data, the data in other languages, versioning, limitations and development checks. | [確かさ、外部のデータ、バージョン](docs/guides/ja/data-and-trust.md)<br>星の値の確かさ、外部のデータ、ほかの言語向けのデータ、バージョン、制限、開発時の検査を説明します。 |
| [The stars](docs/guides/stars.md) | [星のデータ](docs/guides/ja/stars.md) |
| [Colour and distance](docs/guides/colour-and-distance.md) | [色と距離](docs/guides/ja/colour-and-distance.md) |
| [Constellations and their lines](docs/guides/constellations-and-lines.md) | [星座と星座の線](docs/guides/ja/constellations-and-lines.md) |
| [A star in 3D](docs/guides/star-in-3d.md) | [星を立体で見る](docs/guides/ja/star-in-3d.md) |
| [A star's size, temperature and portrait](docs/guides/star-profile.md) | [星の大きさ・温度・姿](docs/guides/ja/star-profile.md) |
| [Constellation pictures and facts](docs/guides/constellation-pictures.md) | [星座の絵と豆知識](docs/guides/ja/constellation-pictures.md) |
| [Sky charts](docs/guides/sky-charts.md) | [星図](docs/guides/ja/sky-charts.md) |
| [What is near](docs/guides/nearby.md) | [近くにあるもの](docs/guides/ja/nearby.md) |
| [Printable sheets](docs/guides/printable-sheets.md) | [印刷するシート](docs/guides/ja/printable-sheets.md) |
| [The Sun on your birthday](docs/guides/sun-on-a-birthday.md) | [誕生日の太陽](docs/guides/ja/sun-on-a-birthday.md) |
| [The constellation quiz](docs/guides/constellation-quiz.md) | [星座あてクイズ](docs/guides/ja/constellation-quiz.md) |
| [Deep-sky sizes and pictures](docs/guides/deep-sky-pictures.md) | [ディープスカイ天体の大きさと写真](docs/guides/ja/deep-sky-pictures.md) |
| [Nearby stars](docs/guides/nearby-stars.md) | [近くの星](docs/guides/ja/nearby-stars.md) |
| [Faint stars](docs/guides/faint-stars.md) | [暗い星](docs/guides/ja/faint-stars.md) |
| [The sky from another star](docs/guides/sky-from-another-star.md) | [ほかの星から見た空](docs/guides/ja/sky-from-another-star.md) |
| [A constellation in 3D](docs/guides/constellation-in-3d.md) | [立体の星座](docs/guides/ja/constellation-in-3d.md) |
| [Sky cultures](docs/guides/sky-cultures.md) | [星座の文化](docs/guides/ja/sky-cultures.md) |
| [Plain HTML and a CDN](docs/guides/html-and-cdn.md) | [素のHTMLとCDN](docs/guides/ja/html-and-cdn.md) |
| [The whole sky on one map](docs/guides/whole-sky.md) | [全天を1枚の地図に](docs/guides/ja/whole-sky.md) |
| [Black holes](docs/guides/black-holes.md) | [ブラックホール](docs/guides/ja/black-holes.md) |
| [Bundlers](docs/guides/bundlers.md) | [バンドラー](docs/guides/ja/bundlers.md) |
| [Frameworks](docs/guides/frameworks.md) | [フレームワーク](docs/guides/ja/frameworks.md) |
| [Near stars and their planets](docs/guides/near-stars.md) | [近くの星と、その惑星](docs/guides/ja/near-stars.md) |
| [Names on the stars and faint constellation lines](docs/guides/sky-names-and-lines.md) | [星の名前とうすい星座の線](docs/guides/ja/sky-names-and-lines.md) |
| [The sky by distance](docs/guides/sky-by-distance.md) | [距離で見る空](docs/guides/ja/sky-by-distance.md) |
| [A sky chart in your page](docs/guides/sky-chart.md) | [自分のページに星図を置く](docs/guides/ja/sky-chart.md) |
| [TypeScript and Node](docs/guides/typescript-and-node.md) | [TypeScriptとNode](docs/guides/ja/typescript-and-node.md) |
| [Embed a chart in an iframe](docs/guides/embed-in-an-iframe.md) | [iframeで星図を埋め込む](docs/guides/ja/embed-in-an-iframe.md) |
| [Your own points on the chart](docs/guides/sky-chart-markers.md) | [自分の点を星図に置く](docs/guides/ja/sky-chart-markers.md) |
| [What you can see tonight](docs/guides/tonight.md) | [今夜見える星](docs/guides/ja/tonight.md) |
| [How accurate is the sky?](docs/guides/sky-accuracy.md) | [星図はどれくらい正確？](docs/guides/ja/sky-accuracy.md) |
| [How well a star is known](docs/guides/accuracy.md) | [星の値の確かさ](docs/guides/ja/accuracy.md) |
| [The colour and brightness of the stars (the Hertzsprung-Russell diagram)](docs/guides/hr-diagram.md) | [星の色と明るさ(ヘルツシュプルング・ラッセル図)](docs/guides/ja/hr-diagram.md) |
| [See my sky](docs/guides/my-sky.md) | [空を見上げる](docs/guides/ja/my-sky.md) |
| [A names index for a search box](docs/guides/names.md) | [検索ボックス用の名前の一覧](docs/guides/ja/names.md) |
| [A digital planisphere](docs/guides/planisphere.md) | [デジタル星座早見盤](docs/guides/ja/planisphere.md) |
| [Planets and the Moon on the chart](docs/guides/sky-chart-bodies.md) | [惑星と月を星図に置く](docs/guides/ja/sky-chart-bodies.md) |
| [A flight through the stars in your page](docs/guides/flight.md) | [自分のページで星の間を飛ぶ](docs/guides/ja/flight.md) |
| [Where things come from](docs/guides/provenance.md) | [出どころ](docs/guides/ja/provenance.md) |
| [Data files](docs/guides/data-files.md) | [データファイル](docs/guides/ja/data-files.md) |
| [Serve it yourself](docs/guides/serve-it-yourself.md) | [自分でサーバーを動かす](docs/guides/ja/serve-it-yourself.md) |
| [Your own data sources (the data door)](docs/guides/data-door.md) | [データの入口：外部のデータを受け取る](docs/guides/ja/data-door.md) |
| [Data and licences](docs/guides/data-and-licences.md) | [データとライセンス](docs/guides/ja/data-and-licences.md) |
| [One sky, three traditions: a guide for teachers](docs/guides/one-sky-three-traditions.md) | [ひとつの空、三つの伝統：先生のためのガイド](docs/guides/ja/one-sky-three-traditions.md) |
| [Troubleshooting and FAQ](docs/guides/troubleshooting.md) | [トラブルシューティングとFAQ](docs/guides/ja/troubleshooting.md) |
| [Upgrading](docs/guides/upgrading.md) | [アップグレード](docs/guides/ja/upgrading.md) |

## How to cite / 引用方法

> Morris, J. (2026). *Hoshi Stars* (version 1.4.2) [Computer software]. https://github.com/johnmorrisdotca/hoshi-stars



GitHub's "Cite this repository" button reads [CITATION.cff](CITATION.cff) and gives BibTeX and APA. Cite the version you used (`npm ls @johnmorrisdotca/hoshi-stars`), and credit the catalogues behind the numbers: [NOTICE.md](NOTICE.md) says who made each one and under what terms.

GitHub の「Cite this repository」ボタンは [CITATION.cff](CITATION.cff) を読んで、BibTeX と APA の形式を出します。使ったバージョンを引用し（`npm ls @johnmorrisdotca/hoshi-stars`）、数値の元のカタログの出典も示してください。[NOTICE.md](NOTICE.md) には、各カタログの作者と利用条件があります。

## Where the data comes from / データの出どころ

The bright stars come from the Yale Bright Star Catalogue (Hoffleit and Warren 1991), credited in [NOTICE.md](NOTICE.md). The nearby stars come from the Yale General Catalogue of Trigonometric Stellar Parallaxes (van Altena, Lee and Hoffleit 1995; no licence stated, used with credit and removed on request) with 2MASS positions (IPAC acknowledgement in NOTICE.md). The larger catalogues (Hipparcos, Tycho, Gaia) belong to ESA and are licensed for non-commercial use only, so an MIT package cannot redistribute them. The faint stars, 2,461,864 of them to magnitude 12 in the `/faint` tiles, come from the US Naval Observatory's UCAC4, with APASS magnitudes (free to use with citation; NOTICE.md quotes the wording), read through NASA/IPAC's IRSA. The deep-sky objects come from Wikidata (CC0), checked against NASA HEASARC's Messier table and NED. The Yale parallaxes (CDS I/238A), the constellation boundaries (Roman 1987, VI/42) and the galaxy shapes from RC3 (de Vaucouleurs et al. 1991, VII/155) were read through the CDS VizieR service, as the CDS asks, and are credited with their original authors. This package makes use of data from the VizieR catalogue access tool, CDS, Strasbourg, France (https://doi.org/10.26093/cds/vizier); the original description of the VizieR service was published in F. Ochsenbein, P. Bauer and J. Marcout (2000), "The VizieR database of astronomical catalogues", Astronomy and Astrophysics Supplement Series 143, 23. The Milky Way's brightness comes from SAO star counts (NASA HEASARC; no licence stated, used with credit and removed on request) and NASA's IRAS and COBE dust maps.

Yale Bright Star Catalogue（Hoffleit と Warren、1991年）を使い、[NOTICE.md](NOTICE.md) に出典を示しています。近くの星は Yale General Catalogue of Trigonometric Stellar Parallaxes（van Altena、Lee、Hoffleit、1995年。ライセンスの記載はなく、出典を示して使い、求められれば取り除きます）で、位置は 2MASS です（IPAC への謝辞は NOTICE.md）。より大きなカタログ（Hipparcos、Tycho、Gaia）は ESA のもので、非営利の利用に限られるため、MIT のパッケージでは配れません。`/faint` のタイルにある12等までの暗い星2,461,864個は、米国海軍天文台の UCAC4 と APASS の等級で（無料、引用が必要。文は NOTICE.md）、NASA/IPAC の IRSA を通じて読みました。ディープスカイ天体は Wikidata（CC0）で、NASA HEASARC のメシエ表と NED で確認しています。Yale の視差（CDS I/238A）、星座の境界（Roman 1987、VI/42）、RC3 の銀河の形（de Vaucouleurs ほか 1991、VII/155）は CDS の VizieR サービスから読みました。CDS の求めに従い、元の著者とあわせて次のように示します：このパッケージは VizieR catalogue access tool, CDS, Strasbourg, France のデータを利用しています（https://doi.org/10.26093/cds/vizier）。VizieR サービスの原典は F. Ochsenbein, P. Bauer and J. Marcout (2000)「The VizieR database of astronomical catalogues」Astronomy and Astrophysics Supplement Series 143, 23 です。天の川の明るさは、SAO の恒星の数（NASA HEASARC。ライセンスの記載はなく、出典を示して使い、求められれば取り除きます）と、NASA の IRAS と COBE の塵の地図から作っています。

<a name="the-name"></a>
## The name / 名前について

Hoshi (星) is the Japanese word for a star.

Hoshi は、日本語の「星（ほし）」です。

## The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Hoshi Stars is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Hoshi Stars は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。


**This package is Hoshi Stars.** All the demos share one header and footer and link to each other.

**このパッケージは Hoshi Stars です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Licence / ライセンス

MIT: see [LICENSE](LICENSE). Data credits are in [NOTICE.md](NOTICE.md).

MIT ライセンスです。[LICENSE](LICENSE) をご覧ください。データの出典は [NOTICE.md](NOTICE.md) にあります。
