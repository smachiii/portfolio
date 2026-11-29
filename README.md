# Satomi's Portfolio

https://s-machino.netlify.app/

Astro / Tailwind CSS v4 / MDX / Netlify

## セットアップ

Node.js 24（`.node-version`）と pnpm（`corepack enable pnpm`）が必要。

```sh
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # 型チェック + ビルド
pnpm lint         # ESLint（pnpm lint:fix で自動修正）
pnpm check:links  # 外部リンクの死活確認
```

- **TypeScript は 6 系に固定**（`astro check` が 7 に未対応）。`pnpm up --latest` のときは typescript を除外する
- `ERR_PNPM_IGNORED_BUILDS` が出たら `pnpm approve-builds` で許可する

## 構成

```
src/
  assets/images/      画像（実績は works/<実績名>/）
  components/         共通パーツ（SilkBackground = WebGL の背景アニメーション）
  content/works/      実績（1件 = 1 MDX）
  layouts/            BaseLayout（head・ページ遷移・背景）
  pages/              ルーティング
  styles/global.css   Tailwind とデザイントークン（@theme）
public/_redirects     旧サイトの URL の転送
```

## 実績（Works）の追加

`src/content/works/<id>.mdx` を作ると、一覧と詳細ページ（`/works/<id>`）ができる。項目は `src/content.config.ts` を参照。

- ファイル名と `order` は公開時期の古い順に振る（次は case13）。一覧は新しい順
- サムネイルは 1160×800
- 人物の顔・氏名・連絡先はぼかしてから置く（リポジトリは public）
- 公開終了・認証付きのサイトは `url` を省き、本文に「画像は制作当時のもの」と書く

## お問い合わせフォーム

Netlify Forms で受け付けている（`pages/contact.astro`）。通知メールの設定は Netlify の管理画面 → Forms。

## Gallery（非表示中）

再表示するときは次の 3 か所を戻す。

1. `pages/_gallery.astro` を `gallery.astro` に戻す
2. `components/Header.astro` の Gallery の行のコメントを外す
3. `public/_redirects` の `/gallery /works 302` を消す

## デプロイ

`main` に push すると Netlify が自動で公開する。旧 Nuxt 版は `nuxt-legacy` ブランチに残してある。

### 今後：独自ドメイン + Cloudflare Workers に移行

`wrangler.jsonc` は用意済み。

1. `astro.config.mjs` の `site` と `public/robots.txt` の Sitemap 行を新しい URL に変える
2. `pnpm wrangler login` → `pnpm run deploy`
3. Netlify の `_redirects` を `/* https://新URL/:splat 301!` だけにして転送する
4. お問い合わせフォームの送信先を差し替える
