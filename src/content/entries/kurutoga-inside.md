---
title: "クルトガの仕組み｜1画ごとに芯を回す3つのギア"
description: "押す・離す動作を回転に変えるクルトガの機構を、特許図と操作模型で見比べる。"
teaser: "文字を書くとき、押した瞬間だけでなく、紙から離す瞬間にも中の部品が動く。下のモデルで押す・離すを繰り返すと、芯が少しずつ回る様子を追える。"
kind: "変なもの"
format: "文房具・特許・操作図"
color: "blue"
art: "misc"
creator: "三菱鉛筆／Curio説明モデル"
language: "日本語・英語"
access: "公式商品・開発資料・特許・説明モデルは無料閲覧"
originalDate: "2008年発売（メーカー資料）／2010年米国特許"
sourceLabel: "本物の特許図面を見る"
originPost: {"url":"https://x.com/rute1203d/status/1994328564246958279","summary":"クルトガを例に、AIで物の分解図を描くプロンプトを紹介した投稿。ここでは生成画像の正確さを仮定せず、実際の筆記具の機構を原資料から見てみる。","branches":[{"title":"本物の機構図：図4A〜4C","note":"三菱鉛筆の米国特許US7802936B1。芯を押す時と離す時、両側のカムが交互に噛み合う動作を図4A〜4Cで説明している。","url":"https://patents.google.com/patent/US7802936B1/en","action":"特許図面を見る"},{"title":"芯だけが回る理由","note":"メーカーの商品ページには中ギアと上下ギアの説明図がある。軸ごと持ち替えなくても芯先が少しずつ回る。","url":"https://mpuni.life/products/mechanical_pencils/sharp_pen/kurutoga/standard.html","action":"メーカーの機構説明を見る"},{"title":"最初は歯車の経験がなかった設計者","note":"開発記録では、手作りの試作で油や部品を足したり引いたりし、動く仕組みにたどり着いた過程が読める。","url":"https://mpuni.life/jinji/job/story2/index.html","action":"開発記録を読む"}]}
media: {"type":"mechanism","model":"lead-rotation","source":"https://patents.google.com/patent/US7802936B1/en","credit":"Curio独自の概念模型（US7802936B1の図4A〜4C・メーカー説明を参照）"}
sources: [{"title":"US7802936B1 — Mechanical pencil","url":"https://patents.google.com/patent/US7802936B1/en"},{"title":"三菱鉛筆 クルトガ スタンダードモデル","url":"https://mpuni.life/products/mechanical_pencils/sharp_pen/kurutoga/standard.html"},{"title":"三菱鉛筆 開発ストーリー","url":"https://mpuni.life/jinji/job/story2/index.html"}]
verification: "メーカー商品説明・開発記録Phase 1と特許本文（図4A〜4Cの説明・請求項）を照合。現物の分解・筆記試験と投稿添付画像の精度評価は未実施。模型の角度・歯数・縮尺は説明用で実測値ではない。 本番CI 46402232137でPC・スマホの公開X実描画を確認（2026-11-30）。添付内容の細部や原作体験とは別。"
tags: ["文房具","機構","特許","デザイン","制作"]
edition: 45
date: "2026-11-30"
checked: "2026-12-16"
draft: false
---

クルトガの仕組みは、文字を書くときの芯のわずかな上下動を、回転に変えることにある。三菱鉛筆のスタンダードモデルの説明では、上下の固定側と芯につながった中ギアの三つが働く。

## 操作模型で二つの動きを分けて見る

上の模型で芯を押すと、中の可動部品が片側の斜めの歯に沿って回る。次に離すと反対側の歯が働き、さらに回転する。筆記具の軸を手で回す必要はない。

米国特許US7802936B1の図4A〜4Cは、この往復動作を追う手掛かりになる。模型は上下動と回転の関係を説明するためのもので、実際の歯数や角度を再現したものではない。

## 芯を回すこと自体が目的ではない

普通のシャープペンシルでは、同じ向きで書き続けると紙に当たる側の芯が偏って減る。メーカーの開発記録によれば、初期の試作では回転することに注目していたが、商品化では芯の偏摩耗を抑える筆記性能が主役になった。模型の動きと、芯先が紙に当たる面の変化を結び付けて考えると、歯車が三つ必要な理由が見えてくる。
