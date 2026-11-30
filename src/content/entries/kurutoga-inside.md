---
title: "シャーペンの中で、1画ごとに起きていること。"
description: "AI分解図の話から、クルトガの本物の特許図と筆圧で回る機構を覗く。"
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
checked: "2026-11-30"
draft: false
---
クルトガの外側を持ったまま、紙に芯を押し当てる。芯とつながった中の部品が上へ動き、固定側との斜めの噛み合いで回る。紙から離すと、今度は反対側の噛み合いによって少し回る。

米国特許の図4A〜4Cは、この一連の動作の説明になっている。上の操作模型は、そのうち「押して戻す動作を回転に変える」という部分だけを取り出したもの。実際の歯形や角度の再現ではない。

メーカーの開発記録では、試作品の段階では「芯が回る」こと自体に注目していたが、商品化では「尖った芯で書き続けられる」ことが主役になったという。面白い動きを見つけてから、日用品としての意味を見つけた話でもある。
