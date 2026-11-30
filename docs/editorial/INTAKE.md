# 関心データ取り込み・分類
正本はMy Portalの personal saved inbox。過去の本人投稿アーカイブや自動収集されたtimeline corpusとは別。
2026-11-29現在、ブラウザの受信箱は0件読み込み済みで、実件数は未確認。専用MCP実装のPR: https://github.com/nomuonji/my-portal/pull/238 。本番に反映し、既存の所有者設定・安全な認証を確認してから x_saved_posts_list をページ送りする。capture keyは読み取り不可。
取得したデータは非公開のみ。ローカルでの入力形式は {dataset:"saved",items:[{postId,sources:{likes:true,bookmarks:false},text,truncated,context,...}],nextCursor:null}。複数ページは重複を除き、全件取得済みかどうかを記録。取得済みの範囲を全件と見なさない。
注釈は原文と分離し、postId, version, annotatedAt, domains[], topics[], entities[], format, interestHypotheses[{reason,evidence,confidence}], missingFields[], sourceKind を持つ。主題と表現、用途、感覚的な魅力を区別。原文欠損・画像未見を明示。20〜50件を見てから同義語辞書を作り、再分類の不一致を記録。既存の同じ主題へのいいねを反復として見るが賛同とはしない。本人評価は別の証拠。
公開リポジトリには関心信号の個人ID・原文・評価ファイル・秘密情報を置かない。データ取得・実分類・本人評価による検証は未実施。

## 実行コマンド
`npm run editorial -- intake <page1.json> [page2.json...]` は正規savedエクスポートを非公開で正規化・重複排除。`npm run editorial -- annotate <reviewed-annotations.json>` は人間またはエージェントが実データを読んで作成した多軸注釈を追加（版の上書き不可）。`npm run editorial -- interests` は実注釈を集計して `.private/curio/interest-summary.json` に保存。実データがない状態では自動的な関心分類を装わない。取得範囲は入力ページのみ。My Portal PR #239で既存のX研究MCP認証と所有者設定を共用する変更を作成。追加環境変数は要求しない。既存の認証・所有者検証、saved/timelineの分離を維持。本番反映と実読取は確認してから完了とする。

PR #239はCI合格・mainマージ済み（dab81498c9220344ef2a7a841a8a87c19e863ef9）。本番確認時は旧コミット e3fa8c4 が配信中のため、新コードの実読取は未確認。追加設定をユーザーに求めない。

2026-11-30: PR #239の本番反映とx_saved_posts_listの実読取を確認。既存MCPの接続だけで利用でき、追加環境変数不要。ページ取得・予備分析の詳細は非公開My Portal Context（curio-interest-research）に記録。全件取得、意味分類、画像確認は未完了。公開リポジトリには個人的な件数・分類分布・元投稿を記録しない。
