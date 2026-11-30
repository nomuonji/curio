---
title: "曲を作るんじゃなくて、曲が鳴る規則を書く。"
description: "ブラウザでコードを変えながら音楽を演奏するStrudel。"
teaser: "ドラムの並びを書き換えると演奏が変わる。公式教材にはその場で書き換えられるミニ演奏環境と、作者名付きの曲例がある。円周率を旋律にするラジオへも寄り道。"
kind: "使ってみたい"
color: "purple"
art: "robot"
format: "音楽・ブラウザ作品"
creator: "Strudel contributors"
language: "英語"
access: "無料・ブラウザ"
sourceLabel: "Strudelで音を作る"
originPost: {"url":"https://x.com/old_pgmrs_will/status/2007837854584709361","summary":"GPT-5.2にStrudelの演奏用コードを書かせる試み。音楽をコードで作る道具の紹介。","branches":[{"title":"まず2音、次に4音","note":"公式の入門教材には編集可能なミニ演奏環境がある。ドラムのパターンを変えて再評価するところから始められる。","url":"https://strudel.cc/workshop/getting-started/","action":"ミニ演奏を開く"},{"title":"コードを演奏する","note":"ブラウザのREPLでパターンを編集して演奏する。教材にはeddyfluxによるcoastlineなど、作者の作品例もある。","url":"https://strudel.cc/","action":"演奏画面を開く"},{"title":"円周率をずっと演奏するラジオ","note":"同じく規則から音を生む別作品。数字を旋律に変え、0と9を休符として扱う。","url":"https://pudding.cool/projects/lopi/","action":"円周率のラジオを開く"}]}
verification: "元投稿本文を確認。Strudel公式入門の説明・コード例・作品例を読解。演奏・試聴は未実施。 本番CI 46402232137でPC・スマホの公開X実描画を確認（2026-11-30）。添付内容の細部や原作体験とは別。"
sources: [{"title":"Strudel公式入門","url":"https://strudel.cc/workshop/getting-started/"},{"title":"Strudel REPL","url":"https://strudel.cc/"},{"title":"lo-pi radio","url":"https://pudding.cool/projects/lopi/"}]
demo: {"url":"https://strudel.cc/","label":"コードで演奏する"}
edition: 41
date: "2026-11-30"
checked: "2026-11-30"
draft: false
featured: false
tags: ["音楽","コード","Web","制作"]
---

ドラムを鳴らす順番を文章のように並べて、演奏中に変更する。StrudelはTidal Cyclesのパターン言語をJavaScriptで実装したブラウザ向けの環境。インストールなしで始められ、公式入門の小さな演奏例から複雑な曲例まで段階的に試せる。元投稿のAIによる生成結果は試聴していない。
