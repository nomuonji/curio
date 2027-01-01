---
title: "ホタルの発光が同期する仕組み｜54匹の光で試す"
description: "近くの蛍の発光に合わせるだけで、光の群れはどう変わるか。Nicky Caseの作品に基づく操作模型。"
kind: "ぼーっとする"
format: "インタラクティブ作品"
color: "green"
art: "misc"
sourceLabel: "Nicky Caseの原作品で遊ぶ"
tags: ["個人制作","自然","アニメーション","同期","遊び"]
creator: "Nicky Case"
language: "英語（ミニ体験は日本語）"
access: "無料"
originalDate: "2017"
teaser: "最初はばらばらに光る蛍。「近くの光に合わせる」を押すと、近くの蛍が光るたびに自分の時計を少し進める。しばらく眺めてみる。画面を触って群れを乱してもよい。原作はもっと広い森を自由に観察できる。"
verification: "原作品本文、作者のGitHub実装・CC0表記を確認。掲載ミニ体験は同じ位相比例の近傍更新を用いたCurio版。蛍の数・速度・距離・描画は変更、音声・原作画像は含めない。原作そのものではない。"
media: {"type":"fireflies","source":"https://ncase.me/fireflies/","credit":"Nicky Case『Fireflies』のルールを元にした小型Canvas版（Curioによる改変）","rights":"CC0","rightsUrl":"https://creativecommons.org/publicdomain/zero/1.0/"}
sources: [{"title":"Fireflies — 原作品","url":"https://ncase.me/fireflies/"},{"title":"作者のソースコードとCC0","url":"https://github.com/ncase/fireflies"}]
date: "2026-11-30"
checked: "2026-12-16"
draft: false
---

ホタルの一部の種では、多数の個体がほぼ同時に光る現象が見られる。Nicky Caseの『Fireflies』は、各個体が近くの光に反応するだけで、群れにまとまりが生まれるモデルを紹介している。

## 二つの状態を見比べる

上の模型にいる54匹は、それぞれ別のタイミングで発光する。

- 「ばらばらに光る」を押し、どの範囲が同時に光っているかを眺める。
- 「近くの光に合わせる」を押し、光るまとまりができるか観察する。
- 画面の一部を触って光のタイミングを乱す。乱した範囲が周囲とどう関わるかを見る。

模型の個体は自分の時計が一周すると発光する。同期モードでは、近くで発光が起こるたびに各個体の時計が少し進む。全員へ同時に光れと命令する処理はない。

原作では、小さなまとまりから光の波へ変わる過程も観察できる。Curio版は個体数や表示範囲などを変えた簡略模型で、毎回同じ時間で同期するとは限らない。実際のホタルの生態をこの模型だけで説明できるわけでもない。
