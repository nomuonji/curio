---
date: "2026-11-30"
checked: "2026-12-16"
draft: false
edition: 65
title: "架空の地図を作るMapgen4｜山を描くと川まで変わる"
description: "山・谷・海を描くと降雨と河川が変わる公式地形メーカー。地形と水の関係を二つの操作で比べる。"
teaser: "海岸を削る、山を足す、谷を掘る。Red Blob Gamesの地図では、形を変えたあとに雨や川も計算される。架空の世界を描く遊び。"
kind: "遊べるもの"
format: "地図・インタラクティブ"
color: "green"
art: "planet"
creator: "Amit J. Patel（Red Blob Games）"
language: "英語"
access: "公開ブラウザ作品"
originalDate: "2018年7月（Mapgen4初版）"
originPost: {"url":"https://x.com/zin257856782/status/2119809639751848377","summary":"手続き的な地形生成を使ったボクセル地図制作に関する投稿。","branches":[{"title":"山と谷を描く","note":"最初のseedを選び、地図に山・谷・海を描くと風や降雨、河川が計算される。元投稿とは別作者の作品。","url":"https://www.redblobgames.com/maps/mapgen4/","action":"地形を描く"},{"title":"乱数から島を作る","note":"複数のノイズの重ね方、標高から植生を決める方法などを図で追う別の解説。","url":"https://www.redblobgames.com/maps/terrain-from-noise/","action":"地形ができる過程を見る"},{"title":"落書きを細かくする","note":"山の尾根や海岸線の簡単なスケッチへ細部を加える作者の別実験。","url":"https://www.redblobgames.com/x/1729-generate-details/","action":"スケッチ実験を開く"}]}
sources: [{"title":"山と谷を描く","url":"https://www.redblobgames.com/maps/mapgen4/"},{"title":"乱数から島を作る","url":"https://www.redblobgames.com/maps/terrain-from-noise/"},{"title":"落書きを細かくする","url":"https://www.redblobgames.com/x/1729-generate-details/"},{"title":"Mapgen4公式埋め込み版","url":"https://www.redblobgames.com/maps/mapgen4/embed.html"},{"title":"作者公開コード・埋め込み版HTML","url":"https://github.com/redblobgames/mapgen4/blob/main/embed.html"}]
sourceLabel: "地形を描く"
verification: "起点本文の手続き的生成という論点を確認。作者公開ページの説明・操作案内・関連する2作品を確認。実ブラウザでの描画操作、元投稿とアルゴリズムの一致、添付内容は未確認。 公式embed.htmlと公開ソースで地形操作UIを確認。クリック時のみ隔離iframeで公式版を開く。実描画・操作は候補CIで確認予定。 候補CI 46425757744で公式埋込をPC・スマホから実操作し、キャンバス描画前後の画像ハッシュ変化と閉鎖を確認。"
media: {"type":"mapgen4","source":"https://www.redblobgames.com/maps/mapgen4/","credit":"Amit J. Patel / Red Blob Games（公式埋め込み版）"}
tags: ["地図","ゲーム","自然","生成"]
demo: {"url":"https://www.redblobgames.com/maps/mapgen4/","label":"Mapgen4を開く"}
---

架空の地図を作るMapgen4では、山や谷を描いたあとに、蒸発・風・降雨を計算して川や植生を決める。川の線まで自分で描き込む必要はない。

## 同じ地図に山と谷を描く

1. 上の地形メーカーを開き、海岸線と川の位置を覚える。
2. Mountainで山を足し、川の位置と周囲の色の変化を眺める。
3. Valleyで谷を描き足し、川の流れをもう一度見比べる。

作者の本サイトではさらにraininessを下げて、雨が減ると河川がどう変わるかを試せる。公式説明ではlg_min_flowを小さくすると小さな流れも表示される。雨の量を変える操作と、表示する流れの条件を変える操作は別のものだ。

## 地図を手描きする部分と計算する部分

作者は、山や谷などを生成してから人間に編集させ、残りの河川や植生を計算する方針を取った。山や木を横から見せる手描き地図に近づけるため、3Dの地形に独自の投影を使っている。

これは架空の世界の制作ツールであり、実在する土地の治水や降雨を予測するモデルではない。元投稿のボクセル地図とは別の作品だ。
