# 関心データ取り込み・分類
正本はMy Portalの personal saved inbox。過去の本人投稿アーカイブや自動収集されたtimeline corpusとは別。
2026-11-29現在、ブラウザの受信箱は0件読み込み済みで、実件数は未確認。専用MCP実装のPR: https://github.com/nomuonji/my-portal/pull/238 。本番に反映し、所有者・明示有効化・安全な認証を確認してから x_saved_posts_list をページ送りする。capture keyは読み取り不可。
取得したデータは非公開のみ。ローカルでの入力形式は {dataset:"saved",items:[{postId,sources:{likes:true,bookmarks:false},text,truncated,context,...}],nextCursor:null}。複数ページは重複を除き、全件取得済みかどうかを記録。取得済みの範囲を全件と見なさない。
注釈は原文と分離し、postId, version, annotatedAt, domains[], topics[], entities[], format, interestHypotheses[{reason,evidence,confidence}], missingFields[], sourceKind を持つ。主題と表現、用途、感覚的な魅力を区別。原文欠損・画像未見を明示。20〜50件を見てから同義語辞書を作り、再分類の不一致を記録。既存の同じ主題へのいいねを反復として見るが賛同とはしない。本人評価は別の証拠。
公開リポジトリには関心信号の個人ID・原文・評価ファイル・秘密情報を置かない。データ取得・実分類・本人評価による検証は未実施。

## 実行コマンド
`npm run editorial -- intake <page1.json> [page2.json...]` は正規savedエクスポートを非公開で正規化・重複排除。`npm run editorial -- annotate <reviewed-annotations.json>` は人間またはエージェントが実データを読んで作成した多軸注釈を追加（版の上書き不可）。`npm run editorial -- interests` は実注釈を集計して `.private/curio/interest-summary.json` に保存。実データがない状態では自動的な関心分類を装わない。取得範囲は入力ページのみ。My Portal PR #238はテスト合格・mainマージ済み。本番の公開済みデプロイは旧コミット 01d0a3e、明示有効化・所有者設定・実読取は未確認。

2026-11-29 23時台: My Portal本番はマージ済み e3fa8c4 を配信中。Netlify環境変数設定の変更は403で拒否。X_SAVED_MCP_ENABLED / X_SAVED_MCP_OWNER_EMAIL は未設定。既存の所有者設定を再利用する想定だが権限を迂回しない。Netlify管理画面で production/functions の変数を設定し、必要な再デプロイ後にMCPを更新し、実読取を確認すること。個人データの読み取りはそれまで未成立。
