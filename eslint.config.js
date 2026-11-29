// @ts-check
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * ESLint（flat config）
 * - JavaScript / TypeScript の推奨ルール
 * - Astro の推奨ルールと、アクセシビリティ（jsx-a11y）の推奨ルール
 * - 見た目の整形は Prettier に任せるので、整形系のルールは eslint-config-prettier で無効にする
 */
export default [
  {
    ignores: [
      'dist/',
      '.astro/',
      '.netlify/',
      '.wrangler/',
      'node_modules/',
      // Google アナリティクスの公式スニペットをそのまま貼るファイル。Search Console の所有権確認のため形を変えられず、
      // gtag は arguments を前提に動く（prefer-rest-params に従うと計測できなくなる）ので、チェック対象から外す
      'src/components/Analytics.astro',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs['jsx-a11y-recommended'],
  {
    languageOptions: {
      // ブラウザで動く <script> と、Node で動く設定ファイル・scripts/ の両方があるため
      globals: { ...globals.browser, ...globals.node },
    },
  },
  prettier,
];
