---
date: "2026-11-30"
checked: "2026-11-30"
draft: false
edition: 63
title: "クジラの声を頼んだら、オオカミの遠吠えが出てきた"
description: "音をコードから作るearshotの公開デモと、音の近似の限界。"
teaser: "効果音を文章で頼むとWAVができる。公式デモの面白い所は、知らない音を頼んだ時に正直に別の音を返すところ。ドアを3回叩く音、速い風切り音、クジラに近い音を聴き比べられる。"
kind: "遊べるもの"
format: "音・制作ツール・公開デモ"
color: "purple"
art: "robot"
creator: "Leonxlnx（earshot）"
language: "英語・日本語解説"
access: "公式試聴ページ・コード無料公開"
sourceLabel: "公式デモの効果音を聴く"
demo: {"url":"https://leonxlnx.github.io/earshot-site/","label":"公開試聴デモを開く"}
originPost: {"url":"https://x.com/studio_yebisu/status/2113782485939298793","summary":"OSSの効果音生成earshotを使ったモーショングラフィックス制作を紹介。","branches":[{"title":"まず3種類の音を聴く","note":"公式デモは風切り音、3回のドアノック、クジラの代わりに選んだオオカミの音を掲載。音量に注意。","url":"https://leonxlnx.github.io/earshot-site/","action":"公式の試聴ボタンへ"},{"title":"音のピークを編集点に合わせる","note":"コードは音の長さやピーク位置を返す。語彙にない音は近い音を報告し、音声・歌声・音楽生成は対象外と説明。","url":"https://github.com/Leonxlnx/earshot","action":"READMEと実装を見る"}]}
sources: [{"title":"earshot公式試聴と説明","url":"https://leonxlnx.github.io/earshot-site/"},{"title":"earshot公式リポジトリ","url":"https://github.com/Leonxlnx/earshot"}]
verification: "公式デモの三つの入力例・結果・試聴ボタンと制作制約を確認。公式音の実聴・元投稿動画・ローカル実行は未実施。外部音源を転載せず公式再生へ案内。"
tags: ["音","制作","動画","個人開発"]
---

公式サイトには、実際に頼んだ文章と出力された効果音が並ぶ。たとえば速い風切り音は0.30秒で、そのピークは開始0.04秒後だという。動画の切り替えとピークを合わせる用途に使える。

もっと面白いのはクジラの声という指定。対応する録音がなく、オオカミの遠吠えを候補として提示し、推測だと明記している。公式のデモを開いて三つを聴き比べてみたい。

音の生成・編集用の道具であって、任意の歌や声を生成できる音声モデルとは異なる。
