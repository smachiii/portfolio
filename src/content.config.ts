import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 実績の役割タグ。表示順もこの順にそろえる */
export const ROLES = ['ディレクション', 'デザイン', 'コーディング', '開発', '保守・運用'] as const;

/**
 * 実績。1件 = src/content/works/<id>.mdx。URL は /works/<id>
 * - category: 'web'   … Web サイト。url と pc / sp（画面キャプチャ）を使う
 * - category: 'print' … 紙媒体。spec（仕様）と images（キャプション付き画像）を使う
 */
const works = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(['web', 'print']).default('web'),
      url: z.string().url().optional(),
      /** 媒体の仕様（例: A4 巻三つ折り）。主に print で使う */
      spec: z.string().optional(),
      tools: z.array(z.string()),
      /** 担当した役割。一覧と詳細ページにタグで表示する（将来の絞り込みにも使う） */
      roles: z.array(z.enum(ROLES)).default([]),
      /** 一覧での並び順（大きいほど先頭） */
      order: z.number(),
      /** 一覧のサムネイル。未用意の間は省略できる（その場合は draft: true にしておく） */
      thumbnail: image().optional(),
      pc: z.array(image()).default([]),
      sp: z.array(image()).default([]),
      /** キャプション付きの画像。layout: 'full' は横幅いっぱい、'third' は3列で並べる */
      images: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            caption: z.string().optional(),
            layout: z.enum(['full', 'third']).default('full'),
          }),
        )
        .default([]),
      /**
       * 旧サイトから移した低解像度の画像は false（OriginalImage で元ファイルのまま配信）。
       * 高解像度で用意した画像は true（<Image /> で最適化して配信）
       */
      optimizeImages: z.boolean().default(false),
      /** true にすると一覧・詳細ページに出さない */
      draft: z.boolean().default(false),
    }),
});

export const collections = { works };
