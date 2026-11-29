# curio ✱

なんか気になる。インターネットの寄り道。

Astroの静的サイト。エージェントが調査・編集した成果物だけを追加する。My Portalの非公開データや認証情報はリポジトリに保存しない。

## 開発
```sh
npm install
npm run dev
npm run build
npm run preview
```
Cloudflare Pagesなどの静的ホスティングには build command `npm run build`、output directory `dist`。アカウント連携・公開は別途行う。

- [完成図の仕様と素材](docs/design/REFERENCE.md)
- [編集方針](docs/EDITORIAL.md) · [制作入口](AGENTS.md) · [更新履歴](docs/editorial/CHANGELOG.md)
- `src/content/entries`: エージェントのMarkdown。試作は `draft: true`。
- 通常ビルドは編集済みの拾いものだけを表示。下書き表示は `CURIO_INCLUDE_DRAFTS=1` を明示。
- `npm run test:browser`: Chromiumで実際のリンク・表示幅・画像・ランダム導線を確認（事前に `npx playwright install chromium`）。
