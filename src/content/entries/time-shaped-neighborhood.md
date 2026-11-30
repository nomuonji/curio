---
date: "2026-11-30"
checked: "2026-11-30"
draft: false
edition: 69
title: "徒歩30分の世界は、円にならない。"
description: "地図上の距離と実際の到達可能圏を比較する。"
teaser: "線路や川を挟むと、同じ距離の場所でも到達時間は違う。地図に時間の境界を描く公開ツールで、歩く街の形を考える。"
kind: "生活"
format: "地図・移動・体験"
color: "green"
art: "misc"
creator: "openrouteservice／HeiGIT"
language: "英語"
access: "公開地図・説明"
originalDate: "公開サービス（2026年11月確認）"
originPost: {"url":"https://x.com/sugoi_service/status/2116700919329112245","summary":"時間で地図を描く発想に関する投稿。","branches":[{"title":"時間で街を区切る","note":"徒歩・自転車・車などを切り替え、時間または距離による到達圏を生成する旧地図クライアント。現在の実計算は未確認。","url":"https://classic-maps.openrouteservice.org/reach?n1=52.093083&n2=5.121882&n3=12","action":"到達圏地図を開く"},{"title":"到達圏の仕組み","note":"指定地点から道路ネットワーク上で届く領域を多角形として返すサービスの説明。","url":"https://staging.openrouteservice.org/services/","action":"計算方法の概要を読む"},{"title":"鉄道やバスは別問題","note":"公式フォーラムで公共交通の到達圏は提供していないと説明。乗換えや待ち時間を含む鉄道地図と同じではない。","url":"https://ask.openrouteservice.org/t/isochrones-and-google-maps/7148","action":"利用条件を確認"}]}
sources: [{"title":"時間で街を区切る","url":"https://classic-maps.openrouteservice.org/reach?n1=52.093083&n2=5.121882&n3=12"},{"title":"到達圏の仕組み","url":"https://staging.openrouteservice.org/services/"},{"title":"鉄道やバスは別問題","url":"https://ask.openrouteservice.org/t/isochrones-and-google-maps/7148"}]
sourceLabel: "到達圏地図を開く"
verification: "元投稿の時間地図の発想と旧公式地図UI・サービス説明・公共交通制約の公式回答を確認。地図の現在の実計算と精度は未検証。個人位置情報を入力しない。"
tags: ["地図","街","徒歩","生活"]
demo: {"url":"https://classic-maps.openrouteservice.org/reach?n1=52.093083&n2=5.121882&n3=12","label":"公開到達圏地図を見る"}
---

同じ500メートル先でも、橋がなければ川の向こうには行けない。歩ける範囲を時間で切り取ると、地図の上に描く円とは違う形になる。

公開地図クライアントで移動手段と時間を変え、出発点の周りがどう変わるか観察できるよう設計されている。実際の所要時間を保証する地図ではない。

引越しや街歩きを考えるとき、地理的な近さとは別の尺度を持つという寄り道。
