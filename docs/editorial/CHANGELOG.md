# 編集方法の更新履歴

## 2027-01-02 Sticky Institute の委託条件

[委託案内](https://stickyinstitute.com/stock-with-us)と[FAQ](https://stickyinstitute.com/faq)を再確認。2027年の新しい用紙、AI生成物を含む作品の不可、A$10以上の審査、海外のPayPal精算と残部返送不可を追加。売価の20%の手数料と、仮定の印刷・送料を分けて試算した。実際の売上・採用・決済手数料は未確認。既存カードを改稿し、新規記事や申込は追加していない。

## 2027-01-02 世界の入り口・音の制作

[EMS公式](https://elektronmusikstudion.se/en/our-studios/ems-artist-in-residence-program/)の2026年12月31日締切を確認し、募集枠から終了済みの研究案内へ変更。次回は未確認。[Berlin School of Sound公式](https://www.berlinschoolofsound.com/product/analog-synth-making-course-berlin/)は上部€1,100と本文の早割終了後€1,300に差があるため、両方と決済価格の確認が必要な旨を表示。実際の決済額・空席は未確認。

## v1.0 / 2026-11-29
本人の訂正「読み物というか、外部の情報を集めてきてうまく紹介したり並べたりするのがメイン」。従来の企画タイトル中心・長文記事中心を廃止し、具体的な対象・原典直リンク・短い紹介を中心に変更。初回12件。過去のX受信箱サンプルから読書・文学・珍しい地名・生活技術・動画ツール・漫才を選び、さらに体験型Web、歴史画像へ拡張。公開ソースを検索確認したが動画通し視聴、製品実使用、店舗訪問は未実施。本人評価は未取得。
次回は正規経路で最新のいいねを取得して既存12件との重複・偏りを確認。今回少ない領域も探索し、評価によって仕入れ元・形式・紹介方法を改訂する。データ側のタグ付けは公開用tagsと分け、My Portalの正本で実施する。

## v1.1 / 2026-11-29
第1改善: 素材中心のギャラリー・引用・クリック式公式動画埋め込み、媒体メタデータ、保存・評価（端末内と手動JSON出力）、カテゴリ・詳細にも共通カード。実際に猫本の3図版を確認。花火図版はデジタル版権利表示が不明のため転載せず横浜市の原資料を追加。元の関心を横断する追加候補3件、うち2件は既存主題の関連資料。本人評価・動画全編視聴は未取得。改善台帳を正本にする。

## v1.2 / 2026-11-29
第2段階はCI成功（46268321123）。17件、特集4組、未表示優先、履歴、主出典URL検査。第3段階では23件・音声型・特集5組・タグ関連推薦・OGPを追加。現在の題材は既存関心と公開探索から。最新いいね全件は未取得。My Portalに読み取り専用・初期無効のPR #238を提出。私的データの扱いと候補管理の実行契約を記録。

## v1.3 / 2026-11-29
第3段階CI合格（46268974908）。My Portal #238は権限境界・カーソル検証合格（46268655894）後にマージ済み。第4段階: 静的公開カタログ、構造・主出典重複検証、在庫検出、私的候補/入力/注釈/関心/評価のCLIを実装。実データ・本人評価を使う運用は未実行。公開カタログに私的な元投稿のIDや評価は含めない。

## v1.4 / 2026-11-29
第4段階CI成功（46269242885）。第5段階: 自動配信を全公開在庫に拡張、気分選択、既知評価の再配信回避（候補枯渇時は再発掘）、過去在庫への導線、リンク可用性検査CLI。My Portal本番コード反映済み、環境変数設定403のため実読取は未成立。本人評価・実コンテンツの増量・仕入れの定期実行は引き続き必要。

## v1.5 / 2026-11-29
第5段階CI合格（46270996351）。第6段階: 個人の観察・音の地図・個人開発6件を追加、29件・特集7組。DPZ新人賞→個人原典、OSS README→具体用途、アーカイブ→実図版の探索を実施。白紙/目録・エラーで3候補を保留。仕入れ実行記録を保存。新しい本人データ・本人評価は未取得。
第6段階CI合格。既存Agent HQの14:30 JST枠に `curio-editorial-supply` active/revision 1を登録。初回実行は未確認。新しいChatGPT Scheduled Taskは追加せず、既存重要ジョブ優先。

## v1.6 / 2026-11-30
本人指示により定期仕入れ廃止。`curio-editorial-supply` paused rev2を読み戻し確認。以後手動のみ。My Portal PR #239で追加環境変数を廃止し既存認証・所有者設定を共用する変更を作成。実データ取得は本番で検証後に記録。
PR #239のX saved posts CI合格・mainマージ済み。本番デプロイは旧版、実読取未確認。

## v1.7 / 2026-11-30
正規saved MCPの実読取成立。予備分類の詳細は非公開Contextに保存。第7段階: 実図版6点を伴う2ギャラリー、個人調査、他言語アーカイブ、個人制作・文学を追加。35件・9特集。ホームで実物とフィードを前に出し、配信の高さ・作者出典・確認範囲表示を改善。本人評価・全件意味分類は未完了。定期実行なし。

第7段階のビルド・カタログは合格したが、ブラウザテストの評価UI選択が新しい確認範囲のsummaryと競合したため修正。第8段階: 軽量な検索一覧（実物はホーム・詳細、検索は静的catalog.jsonを利用）と手動の外部リンク監査を追加。実投稿の意味分類サンプルも非公開Contextに保存済み。

## v1.8 / 2026-11-30
第8段階CI成功（46329026487）。リンク51件中48 reachable、3 manual-review (403)、404/410なし。第9段階: 4件追加（39件）、11特集、根付写真3点、独自数式ミニ体験、寄り道便の直接評価。非公開Contextに追加の意味分類を分割保存。実データの全件分類・本人評価・公開反映は未完。

## v1.9 / 2026-11-30
第9段階CI合格（46330629592）。第10段階: 既存5作品の原典確認・具体的見どころへの改稿。画像取得を表示時まで延期し、失敗時は原典へ。カテゴリ交互配信と冗長な詳細導線の削減。いいねの追加注釈・カーソルは非公開Contextに保存。本人評価・本番反映は未確認。

## v1.10 / 2026-11-30
第10段階CI合格。第11段階は43件・13特集。原典光学玩具の図版3点、寺田寅彦原文、生活観察・工作を追加。ホームで媒体と短文を混ぜ、音声エラー時の原典導線と在庫の媒体・情報源偏り集計を追加。次の調達では作者・媒体を変える。追加課金・定期化なし。CI待ち。

## v1.11 / 2026-11-30
第11段階CI合格。43件中直接媒体11件、DPZ 9件（20.9%）。第12段階は編集選抜→個人ブログ原典、別作者の観察、音の可視化の3件を追加し46件・14特集。既存猫資料を実図版3点に拡張、個別ライセンスリンクと縮小表示を明示。確認範囲欠損4件補完。本番カタログ比較は既存CIを一回利用する。動画通し視聴は環境制約で保留。CI待ち。

## v1.12 / 2026-11-30
第14段階: 3件の異なる作者の公開原典を追加。ゲームのルールと個人制作の実験方法を読み、具体的な遊び方・制約を掲載。本人評価と実プレイは未確認。ホーム/詳細のランダム寄り道に既知・題材不一致の回避と未閲覧優先を適用。非公開Contextに分割分析を継続保存。定期化なし。CI待ち。

第14段階追補: PC・スマホCI合格。外部リンク監査の旧データビューア404をCI総合成功と混同したためマージ後に修正。旧URLは除外し、監査失敗時はCI全体を失敗にする。本人評価・実プレイは未確認。

## 第15段階 / 2026-11-30
一次データと録音者自身の音源3件。音声にライセンスURLを付け、氷山・鳥・のこぎりを並べた特集を追加。音源の聴感評価は未実施。手動監査時に実音声再生をブラウザ検証。PDR笑い歌とSmithsonian資料の原典取得不能、エジソン人形の権利の地域差から掲載保留。CI待ち。

## 第17段階
電車観測の原文、蓄音機と1891年の写真、1896年の帽子特許を追加。1/2枚ギャラリーの実寸をブラウザで検査。候補の1913年広告は米国外の権利注意があるため画像転載を保留。既存52件を維持し、計55件の予定。

第17段階追補：のこぎり録音のCC BY-SA 2.5原ファイルを一度だけ取得し、改変なしで同梱。原典の配信制限を回避するための連続アクセスではなく許諾された静的コピー。既存CIでハッシュ・実再生を確認する。取得ステップは削除。その他の外部媒体の安定性は引き続き未確認。

## 第28段階
公式デモがある作品の配信・カード・記事冒頭を説明より体験優先に変更。寺田寅彦の物売りの具体的な回想、歯ブラシ展の個別展示物を追加。写真キャプションと写真目視は別。本人評価・CI未取得。

- 2026-11-30 第30段階: 作者一覧から円周率ラジオ、街の音の原記事、Metの金魚2図版を選定。図版2点は目視済み。音声の実聴は未確認。67件予定。仕入れ・原典・権利・保留理由を記録。

## 第31段階 / 2026-11-30
既存の広い紹介『深海』を再編集。日本語Web作品からNOAAの原探査記録へ遡り、深度が確認できるクダクラゲ・泳ぐナマコの実写真2点を目視して選定。Public Domainの利用条件と撮影クレジットを確認し、そのまま掲載。元の体験は公式デモとして保持。旧NOAA映像リンクの404を見つけたため動画は掲載しない。件数増ではなく既存作品の実物化を優先。CIと本番検証はこれから。

## 第32段階 / 2026-11-30
短い原文の笑いと歴史資料の視覚的な言葉遊びを比較。九鬼周造の原文1件、Reedの手紙1件、異なる媒体の特集1組を追加。権利不確実な画像は転載しない。本人評価、CI、本番確認は未完了。

第32段階追検証: PR19・本番46362987719成功、69件。第33段階でホームの固定説明・装飾を除去し作品を先にした。PR20・本番46363809904成功。

## 第34段階 / 2026-11-30
生活用品の小さな不便を原典の発明図面2点で比較。素材の具体性を重視し、1932年の左右切替と1901年の拾いやすいハサミを1件にまとめた。既掲載発明との特集を追加。製造実績・本人評価は未確認。既存の本番検証に実ブラウザを加え、カタログ一致だけではUIの反映を保証しない。CI待ち。

第34段階追検証: 70件、23特集、実物31件。PR21・本番46364532338成功。第35段階の実画面レビューで原図下部の切れを発見、全体を表示するCSSに修正し、スマホ詳細で読める図版を優先。確認待ち。

- 第35段階: PR #22を合格後マージ。原図が切れない表示、スマホ詳細の読みやすい幅と配信内の重なり回避を、実デコード・幾何検査・目視・本番スクリーンショットで確認（46366896281）。
- 第36段階: 岡本かの子『鮨』を冒頭から結末まで原文通読。常連のさんま押鮨と湊の幼時の鮨を対比して、既掲載の紹介を具体化。新規件数は増やさない。本人評価は未取得。

- 第37段階: [NDLイメージバンク 付喪神絵巻](https://www.ndl.go.jp/imagebank/theme/tsukumogami) の3図版を目視し、[利用条件](https://www.ndl.go.jp/imagebank/about) を確認。[京都大学の別模本](https://rmda.kulib.kyoto-u.ac.jp/item/rb00013599) の解説を参照して、図の出典と物語の解説を分離。全巻通読未確認。別の図版1点は取得失敗で保留。

## 第55〜56段階
公開探索の候補2件を保留し、別の公開起点を使った言葉遊び・ゲームの新規2記事へ変更。原典・作者・公開埋込を別々に検証する。PRでの明示的監査を追加。定期化なし。

- Stage 57: visual perception original diagram (CC BY-SA), literary original quotation and historical map link; measured X height reservations; opt-in original Dopa demo audit. Stage 56 production confirmed 83 entries, 24/24 X. Stage 57 verification pending.

- Stage 58–63: six new public-post-led articles (comedy, city, probability game, museum objects, dialogue, sound design). New bounded random-letter experiment; six concrete editorial connections. Source checks and remaining limits in each entry. Verification pending.

## 第64〜69段階（2026-11-30）
漫画の街の公式制作講演、描ける地形生成、村上春樹舞台の公式資料、探索研究原論文、喫茶店の不在、徒歩到達圏の6件。起点と独立原典を区別し、実視聴・操作は未確認とする。既存作品への編集接続6本。96件・25起点の候補、未公開。

## 第70〜74段階（2026-11-30）
食文化、パロディゲーム、カント一問、ドストエフスキーの小説と書簡、3D景色を追加。101件・30起点の候補。実プレイや試飲を確認したとは記載しない。候補検査待ち。

- Stage 77: use actual licensed Freud study photographs, official opt-in Mapgen4 iframe, answer disclosure for Kant, original media ahead of related links on detail pages; reconcile Dopa and queue verification. No new published entry or recurrence. Candidate validation pending.

- Stage 75 candidate: giant imoni festival, official excavator preparation and cooking record plus two licensed archival photographs inspected. The origin post's depicted event is not identified as the same festival. Independent editorial review and reader feedback not yet obtained; candidate render verification pending.

- Stage 80 reconciliation (2026-12-05): retain optional mood/format filter and the Bates source quotation; integrate with current reader feedback and navigation. Dopa iframe stays isolated. Current CI and production verification pending.

- Stage 80 follow-up: replace expired KAB coverage with the December 1 TV Asahi report; use the verified Commons 1280px rendering of the same Jingpo Lacus image, retaining original attribution and actual decode validation.

- Stage 80 follow-up: the original Singing iceberg Ogg failed actual playback. Switch to the Commons-generated MP3 rendition of the same CC BY 3.0 recording; retain source, attribution and playback checks.

- 2026-12-15 研究特集ループ候補: /features/ と公開カタログ・sitemap・canonical、重複検査を追加。既存originPost契約を維持。初回の団地団特集は公開原典の確認範囲を明記。定期化なし。CI・本番検収待ち。
