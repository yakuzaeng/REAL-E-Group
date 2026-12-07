/**
 * コンテンツ取得ヘルパー
 * draft: true のエントリーを除外し、日付の新しい順に並べて返します。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { getBrand, type BrandId, type NewsCategoryId } from '@/config/brands';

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

/**
 * お知らせの一覧（NEWS ページ・トップページ用）
 * - src/content/news の手動のお知らせ
 * - REAL note の記事（note で公開した日）：「REAL noteが更新されました。」
 * - REAL GRAPHY などの動画のある実績（date、なければ listedOn の日）：「REAL GRAPHYが更新されました。」
 * 記事・動画のお知らせはコンテンツから自動で作られるため、個別の登録は不要です。
 */
export interface NewsItem {
  key: string;
  date: Date;
  category: NewsCategoryId;
  brand?: BrandId;
  title: string;
  /** 「〇〇が更新されました。」などの定型文 */
  message?: string;
  summary?: string;
  href: string;
  external: boolean;
}

export async function getNewsFeed(): Promise<NewsItem[]> {
  const [news, articles, works] = await Promise.all([getNews(), getArticles(), getWorks()]);
  const updated = (id: BrandId) => `${getBrand(id).name}が更新されました。`;

  const items: NewsItem[] = [
    ...news.map((entry) => ({
      key: `news-${entry.id}`,
      date: entry.data.date,
      category: entry.data.category,
      brand: entry.data.brand,
      title: entry.data.title,
      summary: entry.data.summary,
      href: `/news/${entry.id}/`,
      external: false,
    })),
    ...articles.map((entry) => ({
      key: `note-${entry.id}`,
      date: entry.data.publishedAt,
      category: 'article' as const,
      brand: 'real-note' as const,
      title: entry.data.title,
      message: updated('real-note'),
      href: entry.data.noteUrl,
      external: true,
    })),
    ...works.flatMap((entry) => {
      const date = entry.data.date ?? entry.data.listedOn;
      if (!entry.data.video || !date) return [];
      return [
        {
          key: `video-${entry.id}`,
          date,
          category: 'video' as const,
          brand: entry.data.brand,
          title: entry.data.title,
          message: updated(entry.data.brand),
          href: `/works/${entry.id}/`,
          external: false,
        },
      ];
    }),
  ];
  return items.sort((a, b) => b.date.getTime() - a.date.getTime());
}
