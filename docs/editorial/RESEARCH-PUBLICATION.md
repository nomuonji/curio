# CURIO research publication loop
研究資産の読者向け編集を既存の手動制作と独立して反復する。Spaceの非公開台帳が記事IDと研究資産・KW・状態・実公開URLの対応の正本。公開repoは読者向け内容と公開可能な索引のみ保持。新規定期ジョブ、権限、費用変更なし。

## 一周
1. 現行条件と台帳・main・open PR・本番の /catalog.json, /world/, /features/catalog.json を照合。予約・保留・未検収を先に処理。未取得は欠測。
2. 研究対象の同義名・URL・検索意図・検索上位本文を調べ、既存に同じ問いを解くページがあれば改稿、関連だけならリンク、新規は違う主題の独自の価値がある場合のみ。検索KWは意図単位で束ねる。ゼロ/欠測/広告競合を自然検索難易度や流入予測と混同しない。記事ID・subjectKey・intentKeyと主KW・関連語を非公開台帳で予約。ハッシュガード付き同一行更新で競合したら読み戻して再計画。
3. 公開可能な原典を読み、独自の具体的観察・比較・反例・読者が直接触れる入口を編集。原典・著作権・公開範囲を確認。私的な保存履歴、評価、内部ID、非商用限定の素材は出さない。検索需要の低さだけで文化を除外しない。数合わせ禁止。
4. `src/data/research-features.json` に既存行を更新または新規行を1つ追加。stable IDは変更しない。初回date固定、更新日はupdated。section sourceIndexesで出典を紐づける。SEOメタ、正規URL、原典と確認範囲を表示。既存フィードのoriginPostを捏造しない。独立の読解・審査が未実施なら明記し、既存の合格条件を緩和しない。
5. `npm run test:research`、`npm run build`、`npm run verify:catalog`、既存ブラウザ検証。ビルドは既存/p・/world/とfeatureの重複を照合。リンクの内容・実在・権利は別途読む。テストの成功だけで編集品質を認定しない。PR差分から私的情報を除外。既存CIと検収を通して公開。
6. mainと本番記事、canonical・sitemap、両カタログの一致を確認し、非公開台帳を published に更新（commit/URL/検収日/研究ID/KW/結果）。失敗や取得不能はpending/holdのまま同じ記事IDで再試行。公開済みと未検収を区別。
7. 次の手動周回では利用可能なSearch Console・実読者反応を見て既存記事の改善を先に行う。未取得は0にしない。重複クエリを発見したら正規URLに統合し、関連語を更新。次に候補を選ぶ。

## 公開データ契約
subjectKey / intentKey / primaryKeyword / relatedKeywords / aliases の一意所有を強制。URL正規化、本文3文字連続列の近似重複、既存記事・活動名/出典の照合。類義語・異なるURLの意味重複を完全に自動検知するものではない。人間相当の意味照合と、未マージPRの照合を毎回行う。関連事例を紹介するだけなら二重登録せず、正規記事へのリンクを使う。
既存の /catalog.json 契約を変更しない。特集は /features/catalog.json に一覧を公開する（私的な研究IDやKW計測値を含めない）。/features/ のリンクをホーム・記事一覧から提供。sitemapには公開記事のみ。本文とタイトルに自然なKWを使用し、meta keywordsの詰込みや自動増殖はしない。
