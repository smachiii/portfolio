// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // 本番URL。独自ドメインに移行したら変更する
  site: 'https://s-machino.netlify.app',
  // リンクにマウスを乗せた時点（スマホはタップした時点）で遷移先の HTML を先に読み込み、クリック後の待ち時間を減らす
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  image: {
    // About のプロフィール画像（GitHub のアイコン）をビルド時に取得・最適化するため
    domains: ['avatars.githubusercontent.com'],
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      // noindex のページはサイトマップに載せない
      filter: (page) => !/\/(contact(\/thanks)?|404)\/?$/.test(new URL(page).pathname),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
