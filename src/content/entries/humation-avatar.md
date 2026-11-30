---
title: "人が描いたパーツで、自分のアイコンを組み立てる。"
description: "Humationの手描きアバターから、動くキャラクターへ。"
teaser: "人が描いた髪型と服の部品を切り替えてみる。下の4通りは公式MIT素材を組み合わせた実物。公式メーカーにはさらに多くの部品がある。"
kind: "使ってみたい"
color: "pink"
art: "robot"
format: "アバター制作・個人開発"
creator: "Humation Labs"
language: "日本語・英語"
access: "無料・ブラウザ"
sourceLabel: "アバターを作る"
originPost: {"url":"https://x.com/ysk_en/status/2022970230457483585","summary":"手描き風アバターのHumationがWebで作れるようになったという公開投稿。","branches":[{"title":"髪と服と猫を選んでアイコンを作る","note":"公式アバターメーカーはパーツと色を選び、SVGまたはPNGに書き出せる。ランダム作成もできる。","url":"https://humation.app/avatar","action":"アバター作成画面を開く"},{"title":"同じ名前なら毎回同じアイコン","note":"開発者向け公式ドキュメント。シードから手描きSVGの部品を決める方式なので、描画APIを呼ばずにアプリへ組み込める。","url":"https://docs.humation.app/ja","action":"仕組みとコード例を見る"},{"title":"静止画から自分のキャラを動かす","note":"Keshin2Dは表情・呼吸・口の動きなどを設定する別作者の制作ツール。アバターを作る次の遊びとして。","url":"https://rotejin.github.io/Keshin2D/","action":"別のキャラクターデモを開く"}]}
verification: "元投稿本文を確認。公式アプリ紹介・日本語開発者向け文書を読解。メーカーおよびKeshin2Dの実操作は未実施。HumationとKeshin2Dの互換性は未確認。 本番CI 46402232137でPC・スマホの公開X実描画を確認（2026-11-30）。添付内容の細部や原作体験とは別。 公式リポジトリのMIT素材4種とmanifestの配置情報から、当サイト内の簡易組み替えを制作。公式の全機能・Keshin2Dの互換性は未確認。"
media: {"type":"avatar","source":"https://humation.app/avatar","credit":"Humation 1 / Humation contributors (MIT)"}
sources: [{"title":"Humation公式アプリ紹介","url":"https://apps.humation.app/humation"},{"title":"Humation Avatar Maker","url":"https://humation.app/avatar"},{"title":"Humation Docs","url":"https://docs.humation.app/ja"},{"title":"Keshin2D","url":"https://rotejin.github.io/Keshin2D/"}]
demo: {"url":"https://humation.app/avatar","label":"手描きアバターを作る"}
edition: 41
date: "2026-11-30"
checked: "2026-11-30"
draft: false
featured: false
tags: ["キャラクター","デザイン","個人開発","アバター"]
---

人が描いた部品を組み合わせることで、一貫した絵柄のアバターを作る。公式ドキュメントによると、同じアセット版とシードでは同じ見た目を再現でき、SVGの描画はアプリ内で完結する。プロフィール画像だけでなく、アプリの登場人物を用意する素材としても面白い。動くキャラへの展開は別の制作ツールであり、ファイルの直接互換は確認していない。
