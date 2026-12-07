/**
 * コンテンツ取得ヘルパー
 * draft: true のエントリーを除外し、日付の新しい順に並べて返します。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { BrandId } from '@/config/brands';

export type NewsEntry = CollectionEntry<'news'>;
export type WorkEntry = CollectionEntry<'works'>;
export type ArticleEntry = CollectionEntry<'articles'>;

const byDateDesc = (a?: Date, b?: Date) => (b?.getTime() ?? 0) - (a?.getTime() ?? 0);

export async function getNews(): Promise<NewsEntry[]> {
  const entries = await getCollection('news', ({ data }) => !data.draft);
  return entries.sort((a, b) => byDateDesc(a.data.date, b.data.date));
}

/** 実績は order（小さい順）→ 日付の新しい順に並べます */
export async function getWorks(brand?: Exclude<BrandId, 'real-note'>): Promise<WorkEntry[]> {
  const entries = await getCollection('works', ({ data }) => !data.draft && (!brand || data.brand === brand));
  const order = (entry: WorkEntry) => entry.data.order ?? Number.POSITIVE_INFINITY;
  return entries.sort((a, b) => order(a) - order(b) || byDateDesc(a.data.date, b.data.date));
}

export async function getArticles(): Promise<ArticleEntry[]> {
  const entries = await getCollection('articles', ({ data }) => !data.draft);
  return entries.sort((a, b) => byDateDesc(a.data.publishedAt, b.data.publishedAt));
}
