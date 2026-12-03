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
- メジャー（2.0.0）：IDや公開している機能を消すこと、互換性のない変更。

IDは約束です。1.0.0からは、IDを消しません。名前を変えて、前のIDが使えなくなることもありません。星座の名前を変えても、古い略称は今までどおり同じ星座を指します。一覧は`/constellations`の`RENAMED_IDS`にあります。

星座の絵が変わるのは、マイナーバージョンのときだけで、変更履歴にその星座の名前を書きます。絵が変わるたびに、その星座の`revision`（改訂）が一つ増え、`revisedIn`にそのバージョンが入ります。すべての改訂は`@johnmorrisdotca/hoshi-stars/revisions.json`で見られます。

```ts
import { constellation } from "@johnmorrisdotca/hoshi-stars/constellations";

const orion = constellation("Ori");
console.log(orion?.revision, orion?.revisedIn);
```

絵を今のまま変えたくないときは、パッケージのバージョンを固定してください（バージョンを一つに決めて入れます）。古いバージョンはnpmとCDNに残ります。パッケージの中に古い絵は入れません。1.0.0より前は、マイナーバージョンで名前が変わることがあり、`CHANGELOG.md`の**Changed**に書いていました。

## 0.1と、これから

0.1が最初のバージョンです。エントリーポイントはそれぞれ別のimportです。`.`（星）、`/constellations`、`/lines`、`/boundaries`、`/deep-sky`、`/deep-sky/ngc-ic`、`/projection`、`/sky`です。あとのバージョンで天の川と星図の関数が、それぞれ別のエントリーポイントとして加わります。すでにあるものの結果は変えません。

## wakusei-planetsの`/stars`から

星はもともと[wakusei-planets](https://github.com/johnmorrisdotca/wakusei-planets)の一部でした。コードはそのまま移したので、関数の名前も結果も同じです。importを`@johnmorrisdotca/wakusei-planets/stars`から`@johnmorrisdotca/hoshi-stars`に変えてください。wakusei-planetsの`/stars`は、このパッケージを再エクスポートする予定で、このパッケージがwakusei-planetsをimportすることはありません。

## パッチで変わりうるもの

データです。位置の訂正や、136個の名前の一覧に名前を足すだけなら、名前も型も変わらず、テストが数をすべて固定しています。見やすくするための線の変更は、星座の絵が変わるので、マイナーバージョンになります。線の形に頼る星図は、必要な線を自分のコードにコピーしてください。
