# 関心データ取り込み・分類
正本はMy Portalの personal saved inbox。過去の本人投稿アーカイブや自動収集されたtimeline corpusとは別。
既存の所有者設定・安全なMCP認証により x_saved_posts_list の本番実読取を確認済み。capture keyは読み取り不可。追加設定・環境変数は不要。取得カーソルと注釈は非公開 My Portal Context（curio-interest-research）に保存する。
取得したデータは非公開のみ。ローカルでの入力形式は {dataset:"saved",items:[{postId,sources:{likes:true,bookmarks:false},text,truncated,context,...}],nextCursor:null}。複数ページは重複を除き、全件取得済みかどうかを記録。取得済みの範囲を全件と見なさない。
注釈は原文と分離し、postId, version, annotatedAt, domains[], topics[], entities[], format, interestHypotheses[{reason,evidence,confidence}], missingFields[], sourceKind を持つ。主題と表現、用途、感覚的な魅力を区別。原文欠損・画像未見を明示。20〜50件を見てから同義語辞書を作り、再分類の不一致を記録。既存の同じ主題へのいいねを反復として見るが賛同とはしない。本人評価は別の証拠。
公開リポジトリには関心信号の個人ID・原文・評価ファイル・秘密情報を置かない。実データの段階的取得・本文意味分類は進行中。全件取得・画像確認・本人評価による検証は未完了。

## 実行コマンド
`npm run editorial -- intake <page1.json> [page2.json...]` は正規savedエクスポートを非公開で正規化・重複排除。`npm run editorial -- annotate <reviewed-annotations.json>` は人間またはエージェントが実データを読んで作成した多軸注釈を追加（版の上書き不可）。`npm run editorial -- interests` は実注釈を集計して `.private/curio/interest-summary.json` に保存。実データがない状態では自動的な関心分類を装わない。取得範囲は累積の入力ページのみ。別々のintake実行でも既存のsaved.jsonを維持し、ID単位で重複排除する。完全取得や同期削除を推定しない。My Portal PR #239で既存のX研究MCP認証と所有者設定を共用する変更を作成。追加環境変数は要求しない。既存の認証・所有者検証、saved/timelineの分離を維持。本番反映と実読取は確認してから完了とする。


2026-11-30: PR #239の本番反映とx_saved_posts_listの実読取を確認。既存MCPの接続だけで利用でき、追加環境変数不要。ページ取得・予備分析の詳細は非公開My Portal Context（curio-interest-research）に記録。全件取得、意味分類、画像確認は未完了。公開リポジトリには個人的な件数・分類分布・元投稿を記録しない。

## 投稿起点の記事制作（最新版）
手動インポート方式を廃止。制作担当が x_saved_posts_list から公開投稿を選び、関連資料を調査し、通常の公開Markdown記事として originPost を記入する。公開情報の出典URL・独自概要・調査結果のみを出す。本人との関係・取得履歴・DB全体・評価・秘密情報は非公開。ブラウザはDB認証やローカルファイルを必要としない。

第49段階: 正規DB未取得・公開起点未確認の場合は候補探索または既存作品の原典確認に留め、新規主フィードへの掲載を行わない。旧作品の処理・確認深度は `STAGE-47-ARCHIVE-REVIEW.md` を更新する。編集経路は個人的な保存履歴と区別する。
