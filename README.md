# Satomi's Portfolio

Astro / Tailwind CSS v4 / MDX / Netlify（将来 Cloudflare Workers に移行予定）

## セットアップ

必要なもの: Node.js 24（`.node-version` 参照。mise / fnm なら自動で切り替わる）と pnpm（`corepack enable pnpm`）。

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build        # 型チェック + ビルド
pnpm check:links  # 実績・ギャラリーの外部リンクが生きているか確認
pnpm lint         # ESLint（自動で直せるものは pnpm lint:fix）
```

### 環境まわりの注意

- **依存のビルドスクリプト**: pnpm は既定でブロックするので、`pnpm-workspace.yaml` の `allowBuilds` で esbuild・workerd・sharp を許可している。新しく `ERR_PNPM_IGNORED_BUILDS` が出たら `pnpm approve-builds` で追加する（`package.json` の `"pnpm"` フィールドは今の pnpm では読まれない）。
- **TypeScript は 6 系に固定**: `astro check` が TypeScript 7 に未対応のため。`package.json` は `^6` なので通常の `pnpm up` では上がらないが、`pnpm up --latest` を使うときは typescript を除外すること。7 対応は `@astrojs/ts-content-mapper`（実験的）が正式になってから検討する。

## 構成

```
src/
  assets/images/      画像。実績は works/<実績名>/ にまとめる
  components/         Header, Footer, Panel, PageTitle, WorkImage, Lightbox, SilkBackground など
  content/works/      実績（1件 = 1 MDX）。draft: true で非公開
  data/gallery.ts     ギャラリー一覧（ページは非表示中）
  layouts/            BaseLayout（head・ページ遷移・背景・解析タグ）
  pages/              ルーティング（/works/[slug] は実績から自動生成）
  styles/global.css   Tailwind とデザイントークン（@theme）
public/_redirects     旧 Nuxt 版の URL（/case10 など）→ 新しい実績ページ、/gallery → /works
scripts/check-links.mjs  外部リンクの死活確認（pnpm check:links）
netlify.toml          Netlify のビルド設定
wrangler.jsonc        Cloudflare の設定（移行時用）
```

## 実績（Works）の追加

`src/content/works/<id>.mdx` を作るだけで、一覧と詳細ページ（`/works/<id>`）ができる。項目は `src/content.config.ts` を参照。

- **番号と並び順**: ファイル名（case01〜）は公開時期の古い順に振り、`order` も同じ数字にする。一覧は order の大きい順（新しい順）。新しい実績は次の番号（case13〜）で追加する
- **画像の配信**: 旧サイトから移した低解像度の画像は `optimizeImages: false`（既定。元ファイルのまま配信）、新しく撮った高解像度の画像は `optimizeImages: true`（WebP 化・リサイズ）
- **画像の見せ方**（`pages/works/[slug].astro`）:
  - 縦に長いページ全体のキャプチャ（PC は縦が横の 1.2 倍超、スマホは 2 倍超）は、スクロールできる枠に PC とスマホを並べる
  - 横長の画面キャプチャは横幅いっぱい、端末の枠付き PNG は 3 列（形に沿った drop-shadow）
  - 紙媒体（`category: print`）の画像はクリックでライトボックス表示
- **サムネイル**: 1160×800 で、PC とスマホを重ねたモックアップ
- **個人情報**: 人物の顔・氏名・連絡先などはぼかしてから置く（リポジトリは public）
- **公開終了・認証付きのサイト**: `url` を省き、本文に「画像は制作当時のもの」と注記する

## 背景のアニメーション

`components/SilkBackground.astro`。元の背景画像（`assets/images/common/main.jpg`）と同じ S 字の曲線を WebGL のシェーダーで描き、ゆっくり波打たせている。

- WebGL が使えない環境では、body の背景画像（main.jpg）がそのまま見える
- OS の「視差効果を減らす」（prefers-reduced-motion）がオンのときは止まった 1 枚だけ描く
- タブが裏にあるときは描画を止める。`transition:persist` でページ遷移しても作り直さない

## お問い合わせフォーム

`pages/contact.astro` を Netlify Forms で受け付ける（送信後は `pages/contact/thanks.astro`）。

- Netlify の管理画面 → Forms でフォームの自動検出を有効にしてある
- 通知メールは Forms → Submission notifications で設定（送信元は formresponses@netlify.com）
- スパム対策に、人には見えないおとり欄（`bot-field`）を置いている

## Gallery（非表示中）

`pages/_gallery.astro`（先頭の `_` でページとして出力しない）。再表示するときは次の 3 か所を戻す。

1. `_gallery.astro` を `gallery.astro` に戻す
2. `components/Header.astro` の Gallery の行のコメントを外す
3. `public/_redirects` の `/gallery /works 302` を消す

## デプロイ（Netlify）

`main` に push すると Netlify が自動でビルド・公開する（設定は `netlify.toml`）。公開URL: https://s-machino.netlify.app/

- 旧 Nuxt 版のコードは `nuxt-legacy` ブランチと `v1-nuxt` タグに残してある
- `public/_redirects` は Netlify でもそのまま有効

### 将来 Cloudflare Workers に移すとき

独自ドメインを取るタイミングで移す想定。`wrangler.jsonc` は用意済み。

1. `astro.config.mjs` の `site` と `public/robots.txt` の Sitemap 行を新しいURLに変更
2. `pnpm wrangler login` → `pnpm run deploy`（`pnpm deploy` は pnpm 自体のコマンドと被るので `run` を付ける）
3. GitHub 連携するなら Cloudflare ダッシュボードの Workers & Pages → Create → Import a repository（ビルドコマンド `pnpm build`、デプロイコマンド `pnpm wrangler deploy`）
4. Netlify 側は消さずに、`_redirects` を `/* https://新URL/:splat 301!` だけにして転送する
5. お問い合わせフォームを Netlify Forms で作っていたら、送信先を差し替える

## 残タスク

- [x] GitHub の main を新コードに置き換え（旧コードは nuxt-legacy / v1-nuxt に退避）
- [x] Google Search Console に登録し、`sitemap-index.xml` を送信
- [x] お問い合わせフォーム（Netlify Forms）
- [ ] 独自ドメインの取得 → Cloudflare へ移行（上の手順）
- [ ] 実績の時期・立場の確認（frontmatter に `TODO（仮）` のコメントがあるもの）
