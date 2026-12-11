/**
 * コンテンツコレクション定義
 *
 * - src/content/news/     お知らせ（Markdown）
 * - src/content/works/    実績：北摂二輪興業の施工事例、REAL GRAPHY の映像作品・制作実績（Markdown）
 * - src/content/articles/ 実績：REAL note の記事（Markdown のフロントマターのみ）
 *
 * ファイル名が `_` で始まるもの（_template.md など）は読み込まれません。
 * `draft: true` のエントリーはビルドに含まれません。
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pattern = ['**/*.md', '!**/_*.md'];

/** public/ に置いた画像の参照（先頭スラッシュあり、ベースパスなし） */
const publicImage = z.object({
  src: z.string().regex(/^\/images\//, 'public/images/ 以下のパスを /images/... の形式で指定してください'),
  alt: z.string().min(1, '代替テキスト（alt）は必須です'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const video = z.object({
  provider: z.enum(['youtube', 'vimeo']),
  /** YouTube の動画 ID、または Vimeo の動画 ID */
  id: z.string().regex(/^[A-Za-z0-9_-]+$/, '動画 ID のみを指定してください（URL ではありません）'),
  title: z.string().optional(),
});

const news = defineCollection({
  loader: glob({ pattern, base: './src/content/news' }),
  schema: z.object({
    title: z.string().min(1),
    /** 公開日（YYYY-MM-DD）。実際の公開日のみを記載してください */
    date: z.coerce.date(),
    category: z.enum(['business', 'website', 'activity', 'service', 'article', 'video']),
    brand: z.enum(['hokusetsu', 'real-graphy', 'real-note']).optional(),
    summary: z.string().optional(),
    /** 外部の関連ページ（任意） */
    link: z.object({ label: z.string(), url: z.url() }).optional(),
    draft: z.boolean().default(false),
  }),
});

const works = defineCollection({
  loader: glob({ pattern, base: './src/content/works' }),
  schema: z.object({
    title: z.string().min(1),
    brand: z.enum(['hokusetsu', 'real-graphy']),
    /**
     * 種別
     * - case：施工事例（北摂二輪興業）
     * - film：映像作品（REAL GRAPHY）
     * - production：制作実績（REAL GRAPHY）
     */
    kind: z.enum(['case', 'film', 'production']),
    date: z.coerce.date().optional(),
    /** 表示順（小さいほど先頭。省略時は日付の新しい順で後ろに並びます） */
    order: z.number().int().optional(),
    /** 本サイトに掲載した日（YYYY-MM-DD）。date がない場合、お知らせの日付に使います */
    listedOn: z.coerce.date().optional(),
    summary: z.string().min(1),
    thumbnail: publicImage.optional(),
    video: video.optional(),
    tags: z.array(z.string()).default([]),
    /** 外部の関連ページ（任意） */
    link: z.object({ label: z.string(), url: z.url() }).optional(),
    draft: z.boolean().default(false),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern, base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().optional(),
    publishedAt: z.coerce.date(),
    category: z.enum(['market-research', 'business-analysis', 'underworld-studies', 'organization-theory', 'column', 'essay']),
    thumbnail: publicImage.optional(),
    noteUrl: z.url().refine((url) => url.startsWith('https://note.com/'), 'note の記事 URL を指定してください'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { news, works, articles };
