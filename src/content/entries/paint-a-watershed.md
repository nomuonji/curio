---
date: "2026-11-30"
checked: "2026-11-30"
draft: false
edition: 65
title: "山を描いたら、川の流れまで変わった"
description: "地形を描きながら風と雨を計算する地図生成作品。"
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

まず山を一本描き、次にその近くへ谷を作る。地図の輪郭だけでなく、川や植生も変わるというのがMapgen4の仕組みだ。

山を置く操作だけは人間が行い、細かい地形や気候の関係を計算に任せる。これはボクセル制作の元投稿とは別の方法だが、世界を一から手作業で作らなくてよい、という面白さは共通している。

自分の架空都市を置くならどこがよいか、地図を眺めて考えてみる。
