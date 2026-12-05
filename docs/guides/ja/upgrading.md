---
title: アップグレード
section: upgrading
order: 40
description: バージョン間の変更と、wakusei-planetsの星のコードをこのパッケージに移す方法です。
---

[English](../upgrading.md)

パッケージはセマンティックバージョニングに従います。

- パッチ（1.0.1）：絵が変わらない修正。
- マイナー（1.1.0）：新しい星、星座、ディープスカイ天体、描き直した絵、新しいオプション。
- メジャー（2.0.0）：IDやエクスポートを消すこと、互換性のない変更。

IDは約束です。1.0.0からは、IDを消しません。名前を変えて、前のIDが使えなくなることもありません。星座の名前を変えても、古い略称は今までどおり同じ星座を指します。一覧は`/constellations`の`RENAMED_IDS`にあります。

星座の絵が変わるのは、マイナーバージョンのときだけで、変更履歴にその星座の名前を書きます。絵が変わるたびに、その星座の`revision`（改訂）が一つ増え、`revisedIn`にそのバージョンが入ります。すべての改訂は`@johnmorrisdotca/hoshi-stars/revisions.json`で見られます。

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn);
```

絵を今のまま変えたくないときは、パッケージのバージョンを固定してください（バージョンを一つに決めて入れます）。古いバージョンはnpmとCDNに残ります。パッケージの中に古い絵は入れません。1.0.0より前は、マイナーバージョンで名前が変わることがあり、`CHANGELOG.md`の**Changed**に書いていました。

## 星図と天の川のインポート

SVGの星図を描くには `@johnmorrisdotca/hoshi-stars/chart` から `chartSvg` を、天の川の帯だけを使うには `@johnmorrisdotca/hoshi-stars/milky-way` から `milkyWayBands` をインポートします。どちらの例も[星図](sky-charts.md)にあります。

## wakusei-planetsの`/stars`から

星はもともと[wakusei-planets](https://github.com/johnmorrisdotca/wakusei-planets)の一部でした。コードはそのまま移したので、関数の名前も結果も同じです。importを`@johnmorrisdotca/wakusei-planets/stars`から`@johnmorrisdotca/hoshi-stars`に変えてください。wakusei-planetsの`/stars`は、このパッケージを再エクスポートする予定で、このパッケージがwakusei-planetsをimportすることはありません。

## パッチで変わりうるもの

絵が変わらないデータや文書の訂正は、パッチで公開できます。星座の線を変更して絵を描き直す場合は、マイナーバージョンで公開します。
