# curio production entrypoint
毎回 docs/EDITORIAL.md を最新版として読む。docs/editorial/SOURCES.md の情報源と docs/editorial/CHANGELOG.md の実績を参照し、実際の関心シグナル→具体的な対象の探索→原典確認→短い紹介→静的サイト追加→ビルド検証まで行う。
閲覧者が検索しなくてもホームで紹介内容が読め、直接外部へ行けることを維持する。管理画面にしない。私的いいねデータを公開しない。本人FBとAI仮説は分離。運用方法に改善があれば本書・編集方針・履歴を実際に更新。本人の手動依頼時のみ起動。新規Scheduled Task・Routine Jobの作成、停止済みジョブの再開は禁止。

改善作業時は docs/IMPROVEMENT_TRACKER.md を読み、開始前に対象ID、実施後に成果・検証・残件を更新する。媒体の原典・権利・本人評価・動作検証は別々の証拠として扱う。保存した評価JSONは本人が提供した場合にのみ取り込む。

編集の実作業は docs/editorial/OPERATIONS.md と INTAKE.md を参照。元データ未取得のときはその旨を明示し、公開資料の独立調査は候補・既存記事の再確認までとする。確認済み公開起点なしで新規主フィードに掲載しない。新しいアクセス権限を勝手に有効化しない。

公開用ビルド後は npm run verify:catalog と npm run editorial -- inventory を実行する。私的な分類結果や評価は .private/curio/ に置き、公開カタログに混ぜない。

新規制作は公開投稿→関連原典の実体験を共通単位とし、公開日・editionを優先。旧記事は過去の作品棚で維持し、架空の起点を付与しない。

旧71作品の個別処理は docs/editorial/STAGE-47-ARCHIVE-REVIEW.md を参照。旧作品は出典と編集接続を区別し、確認が進んだ場合は台帳も更新する。

構造・画面の責務は docs/ARCHITECTURE.md を参照。手動制作前に正本の非公開Contextを確認し、ローカル入力がある場合のみ editorial -- plan を補助利用する。公開画面に仕入れ・評価の内部情報を出さない。

構造改善時は docs/STRUCTURAL_TRACKER.md の開始・証拠・残件を各バッチで更新し、CIだけで本人体験や探索精度をPASSにしない。

手動制作時は非公開Context `curio-editorial-workflow` の候補・保留・次回実験を読み、`curio-interest-research` の意味分析とX saved正本を照合。チャット経路でローカルCLIが使えない場合は同じ受渡し項目をContextに保存する。公開台帳に個人的な履歴をコピーしない。


## 研究由来の文化特集（2026-12-15 本人追加指示）
既存の投稿起点主フィード・旧作品・世界の入り口を維持し、公開原典を読んだ研究の独立した文化特集を /features/ に制作できる。架空の originPost は付けない。非公開研究台帳を開始点とし、記事ID・研究ID・検索意図・公開結果の対応は非公開のまま保持する。公開データは src/data/research-features.json の必要な公開項目のみ。検索意図と主題を優先して既存記事を改稿・統合し、類似KWのページ量産を禁止。公開原典・権利・独自の発見を要し、検索需要は品質の代替にしない。詳細は docs/editorial/RESEARCH-PUBLICATION.md。起動は手動のみ、既存停止ジョブ・費用・他の制作権限は変更しない。
