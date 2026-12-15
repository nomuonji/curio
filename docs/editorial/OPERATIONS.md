# 実行契約 v1
1. 改善台帳から優先項目を選ぶ。初期在庫形成と日常更新を区別する。暫定在庫目標は30件、質の低い候補で埋めない。
2. 既存の関心・未見領域から出発し、1回の仕入れでは異なる探索法を2つ試す。作者・作品一覧・原資料・小規模メディア・RSS・他言語を横断。
3. 私的な候補台帳に URL、発見経路、確認範囲、candidate/verified/selected/rejected/hold、判断理由を保存。公開できるものだけMarkdown化。採用後も原典・権利を確認。自分の評価で本人の好みを証明しない。
4. 仕入れと独立した批評を行い、面白い実物があるか、既知の定番に過度に依存していないか、見どころを実際に把握したかを確認する。弱い場合は差し戻す。本文・メディアの引用や利用条件を確認。
5. 公開前にビルド・ブラウザ・原典リンク確認。エラーや403はリンク切れと同一視しない。
6. 本人から評価JSONを受け取ったら保存・表示・開いた・明示評価を区別し、題材不一致／品質不一致／既知を別々に集計。情報源・形式別の成果と反例から次回の方法を変更する。CHANGELOGに実績と未検証仮説を記録。
7. 効果が確認できない機構は縮小・廃止。実行時間・トークン・費用と実際の採用品を比べる。本人指示により手動起動のみ。定期ジョブは作成・再開しない。

## 実行コマンド
`npm run build && npm run verify:catalog`（公開コンテンツの機械検査）、`npm run editorial -- inventory`（現在の件数・不足・ジャンル・情報源・媒体・確認欠損）、`npm run editorial -- candidate <URL> <candidate|verified|selected|rejected|hold> <理由> [探索経路]`（非公開履歴）。`npm run editorial -- feedback <本人提供JSON>`（情報源別明示評価の非公開集計）。正規データを提供されていない場合は実績を捏造しない。

リンク可用性検査は `npm run check:links`。HEAD非対応時のみ範囲付きGET、結果は .private/curio/link-check.json。404/410は消失候補、403やネットワーク制約は手動確認。公開前に対象URLを確認する。自動検査の成功は内容・権利・面白さを保証しない。CIは通常ビルド・カタログ検査を実施、外部ネットワーク依存の検査は手動編集時に実行する。

仕入れ実行記録は docs/editorial/runs/ に公開資料のみ記載する。本人の選択履歴や非公開入力は記録しない。候補の採否理由、原典、探索経路、未検証事項を明記。手動実行では品質・実行資源に応じて件数を判断する。品質を維持できない場合は経路を変えて再試行し、なお採用なしの場合は失敗として記録する。

## 起動方式（2026-11-30本人決定）
My Portal `curio-editorial-supply` はpaused rev2、読み戻し済み。定期仕入れは廃止。本人から手動依頼された場合のみ仕入れ・編集・改善を実施する。新規定期ジョブの作成や再開は禁止。

公開在庫の外部リンク実検査は手動編集時のみ実行。通常CIのpushでコミットメッセージに `[check-links]` がある場合は外部リンク監査を一回実行する。定期実行は設定しない。リンク検査結果の404/410もブラウザ・原典で再確認してから掲載状態を変更する。

第11段階の反省：文字列集計は探索の入口であり、作品の魅力を判定できない。既存の低コストの文字列集計は欠損・重複・件数の検査に限定し、意味分類と作品選定を人手相当の読解で行う。呼出件数・実際の採用品・保留理由を比較し、価格やトークンが計測できない場合は費用対効果を確定しない。作者に偏った場合は次回別の作品一覧・媒体へ切り替える。

## 公開境界の点検（第24段階）
公開テキストの基準コミット86df135の全127ファイルを、非公開側で保存済み投稿ID集合と照合し一致0件。代表的なGitHub/AWS/Googleトークン・秘密鍵形式も一致0件。画像・音声の12バイナリ、過去Git履歴、未知の形式の秘密、本文の言い換えはこの照合で保証できない。新しい公開差分は再検査し、非公開照合用データをCIや公開Gitへ渡さない。

第34段階: `[verify-live]` の既存手動実行では、カタログ・同梱媒体照合に加えPC/スマホ実ブラウザで本番のホーム、次送り、詳細遷移を確認する。失敗は本番検証失敗とする。定期実行は作成しない。

第43段階から新規制作はedition、公開投稿、出典付きの異なる展開先、確認範囲を必須とする。現在のX描画は別途検証し、モックで代用しない。既存手動CIを使い、定期化しない。

第44段階: 新着の主フィードは掲載日・editionの優先順で配信し、手動の過去探索と区別する。新規記事には具体的な読みどころを本文またはメディアとして表示し、出典を確認した範囲を明記する。

第46段階: `node scripts/verify-publication-order.mjs` で公開カタログと初回掲載台帳を照合する。既存CIでは比較元コミットから台帳を読み、既存項目の変更・削除と古いeditionの追加を拒否する。新規制作時は台帳を同一PRで追記。再確認日は `checked` のみ更新。過去棚の手動探索順は独立。

第49段階: 正規DB未取得・公開起点未確認の場合は候補探索または既存作品の原典確認に留め、新規主フィードへの掲載を行わない。旧作品の処理・確認深度は `STAGE-47-ARCHIVE-REVIEW.md` を更新する。編集経路は個人的な保存履歴と区別する。

同一リポジトリのPRタイトルに `[check-links]` / `[inspect-embeds]` を明示した場合も、既存監査を実施できる。通常PRと定期起動は変更しない。

## Private review handoff
Optional local inputs: run `npm run editorial -- plan` after the build to identify unprocessed origins and explicit-feedback label overlap. Do not equate ready-for-editorial-review with approval. After independent editorial review, `npm run editorial -- review-run <private-run.json>` records actual source and comparison evidence, next experiment and any verified catalog match. See ARCHITECTURE.md for the schema. For chat/MCP-only operation retain the equivalent evidence in the private My Portal Context. The CLI does not contact external sources or publish.

Batch 2: use the private queue to inspect blockers and choose actual tasks; review-run requires candidate evidence from two distinct routes, not merely two route labels. Do not assume any source has been viewed or judge quality from the queue. Write equivalent private Context evidence for connector-only runs. No automatic scheduling or public export.

チャット/MCPのみで作業する場合は非公開 `curio-editorial-workflow` Context の構造化候補・採否・次回実験を開始前に読み、作業後に更新。実物未確認・別担当未審査・本人評価未提供を別々の未達として残す。既存関心研究Context、X saved正本、公開台帳との役割を混同しない。

既存Context出力をローカルで明示的に渡せる場合は `npm run editorial -- plan dist/catalog.json /private/exported-context.json` とし、過去の保留・棄却・次回実験を実キューへ反映。仮採用を独立審査済みに変えない。末尾取得と全文・意味分析の完了を分ける。旧スナップショットの欠損は権限内で復元できた場合のみ再評価し、本文断片から本人の好みを断定しない。

### 独立審査・評価循環
ビルド後 `npm run editorial -- review-packet <entry-id> <editor>` で公開記事と出典だけの審査資料を作り、別担当に渡す。自己評価や本人の保存履歴は渡さない。返答はpacket内responseContractに従い、実際の審査出所・原典観察・確認限界を記録し `npm run editorial -- review-result <response.json>` で版照合する。名前だけで独立性は認定しない。評価ファイルを本人が明示提供したら既存feedbackコマンド→plan。plan.learning.actionsの実行後、実際の新規掲載に `npm run editorial -- learn-link <action-id> <entry-id> '<探索変更の根拠>'` を記録し、次の評価取込→planで観測する。本人評価なしは観測待ち、品質と題材を混同しない。定期化なし。


## 研究由来の文化特集（2026-12-15 本人追加指示）
既存の投稿起点主フィード・旧作品・世界の入り口を維持し、公開原典を読んだ研究の独立した文化特集を /features/ に制作できる。架空の originPost は付けない。非公開研究台帳を開始点とし、記事ID・研究ID・検索意図・公開結果の対応は非公開のまま保持する。公開データは src/data/research-features.json の必要な公開項目のみ。検索意図と主題を優先して既存記事を改稿・統合し、類似KWのページ量産を禁止。公開原典・権利・独自の発見を要し、検索需要は品質の代替にしない。詳細は docs/editorial/RESEARCH-PUBLICATION.md。起動は手動のみ、既存停止ジョブ・費用・他の制作権限は変更しない。
