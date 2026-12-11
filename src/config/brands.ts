/**
 * 事業ブランドの設定
 *
 * 3つの事業ブランド（北摂二輪興業 / REAL GRAPHY / REAL note）の名称・ロゴ・配色・
 * 事業内容・対応地域などを一元管理します。ページ・カード・ナビゲーション・問い合わせ導線は
 * すべてこのファイルを参照します。
 *
 * 【ルール】
 * - ロゴ画像は公開利用の権利が確認されたものだけを logo.src に設定してください。
 *   未確認の場合は logo.src を null にすると、ブランド名のテキスト表示になります。
 * - 資格・認証・許認可・料金・営業時間・所在地など、確認されていない情報を追加しないでください。
 * - 新しいブランドを追加する場合は BrandId に ID を追加し、brands 配列に要素を追加します。
 *   （ページは src/pages/business/ に追加が必要です。README.md 参照）
 */

export type BrandId = 'hokusetsu' | 'real-graphy' | 'real-note';

export interface BrandLogo {
  /** public/ からのパス。null の場合はテキストで表示 */
  src: string | null;
  alt: string;
  width: number;
  height: number;
  variants?: readonly number[];
  /** ロゴを置く台座の色（ロゴ画像の背景色に合わせる。テーマで変化しない） */
  plate: string;
  /** テキスト表示時の文字色 */
  plateText: string;
}

export interface BrandTheme {
  /** 装飾用アクセント（線・面など） */
  accent: string;
  /** 補助アクセント（任意） */
  accentSecondary?: string;
  /** ダークテーマで文字に使うアクセント（WCAG AA を満たす色） */
  inkOnDark: string;
  /** ライトテーマで文字に使うアクセント（WCAG AA を満たす色） */
  inkOnLight: string;
  /** ブランドページのヒーロー背景（テーマで変化しない） */
  heroBackground: string;
  heroText: string;
}

export interface BrandService {
  title: string;
  en: string;
}

export interface Brand {
  id: BrandId;
  /** 表示順・ブランド番号 */
  number: string;
  /** URL（/business/<slug>/） */
  slug: string;
  name: string;
  /** 事業区分 */
  division: { en: string; ja: string };
  catchcopy: string | null;
  /** 事業内容（正式文） */
  summary: string;
  /** カードなどで使う短い説明 */
  excerpt: string;
  /** 業務領域・活動領域 */
  services: readonly BrandService[];
  /** 業務領域の説明文（確定した作業範囲）。未確定の場合は null */
  scopeStatement: string | null;
  /**
   * 受付状況のお知らせ（募集の休止など）。null の場合は表示しません。
   * label：カードなどに出す短い表示、message：ページに出す文章、since：開始日（YYYY-MM-DD）
   */
  notice: { label: string; message: string; since: string | null } | null;
  /** 対応地域。未設定・該当なしは空配列 */
  areas: readonly string[];
  logo: BrandLogo;
  /** ブランドカラー（名称と値） */
  palette: readonly { name: string; hex: string }[];
  theme: BrandTheme;
  keywords: readonly string[];
  /** 問い合わせカテゴリー（site.ts の contact.categories の id） */
  contactCategory: BrandId;
  /** 外部リンク（null は非表示） */
  links: readonly { label: string; url: string | null; description?: string }[];
  seo: { title: string; description: string; ogImage: string };
}

export const brands: readonly Brand[] = [
  {
    id: 'hokusetsu',
    number: '01',
    slug: 'hokusetsu',
    name: '北摂二輪興業',
    division: { en: 'MOTORCYCLE ENGINEERING', ja: '二輪車整備事業' },
    catchcopy: null,
    summary:
      '兵庫県南部、大阪府北部を拠点とし、原動機付自転車を含む自動二輪車の整備および改造をはじめ、部品の加工・交換・取付等の業務を手掛けるほか、各種電装品・車載映像記録装置の装着を行います。',
    excerpt: '二輪車の点検、消耗品・駆動系部品の交換、外装・操縦系部品のカスタマイズ、電装品・アクセサリーの装着。',
    // 作業範囲（2026年11月に管理者が確定）
    services: [
      { title: 'エンジン・動力伝達装置・制動装置・走行装置の点検', en: 'Inspection' },
      { title: 'エンジンオイル等の消耗品交換', en: 'Consumables Replacement' },
      { title: '駆動系部品の交換', en: 'Drivetrain Parts Replacement' },
      { title: '外装・操縦系部品のカスタマイズ', en: 'Exterior & Controls Customization' },
      { title: '電装品の取付', en: 'Electrical Installation' },
      { title: '事故後の損傷部品の交換', en: 'Damaged Parts Replacement' },
      { title: '各種アクセサリーの装着', en: 'Accessory Installation' },
      { title: '車載映像記録装置の装着', en: 'On-board Camera Installation' },
    ],
    scopeStatement:
      'エンジン、動力伝達装置、制動装置および走行装置の点検をはじめ、エンジンオイル等の消耗品交換、駆動系部品の交換、外装・操縦系部品のカスタマイズ、電装品の取付、事故後の損傷部品の交換などの作業、各種アクセサリーや車載映像記録装置の装着を事業領域とし、車両の実用性、利便性および機能性の向上を目指します。',
    notice: {
      label: '募集休止中',
      message: '北摂二輪興業は、2025年8月26日を以って、一時的に募集を休止しています。',
      since: '2025-08-26',
    },
    areas: ['兵庫県南部', '大阪府北部'],
    logo: {
      src: '/images/brands/hokusetsu-logo.webp',
      alt: '北摂二輪興業',
      width: 1024,
      height: 1024,
      variants: [192, 512],
      plate: '#000000',
      plateText: '#E1AA29',
    },
    palette: [
      { name: 'Black', hex: '#000000' },
      { name: 'Charcoal', hex: '#323232' },
      { name: 'Gold', hex: '#E1AA29' },
    ],
    theme: {
      accent: '#E1AA29',
      inkOnDark: '#E1AA29',
      inkOnLight: '#7D5A0C',
      heroBackground: '#000000',
      heroText: '#FFFFFF',
    },
    keywords: ['Engineering', 'Industrial', 'Precision', 'Reliability', 'Craftsmanship'],
    contactCategory: 'hokusetsu',
    links: [],
    seo: {
      title: '北摂二輪興業 — 二輪車整備事業',
      description:
        '北摂二輪興業は、兵庫県南部・大阪府北部を拠点に、原動機付自転車を含む自動二輪車の整備・改造、部品の加工・交換・取付、各種電装品・車載映像記録装置の装着を手掛けます。',
      ogImage: '/og/og-hokusetsu.png',
    },
  },
  {
    id: 'real-graphy',
    number: '02',
    slug: 'real-graphy',
    name: 'REAL GRAPHY',
    division: { en: 'VISUAL PRODUCTION', ja: '映像制作事業' },
    catchcopy: 'CAPTURING YOUR REAL MEMORIES',
    summary:
      '自然風景や各地の名所を収めた映像を制作します。ご依頼に合わせてご要望や用途に合わせた企画撮影から映像編集まで行います。',
    excerpt: '自然風景や各地の名所を収めた映像制作。企画・撮影から映像編集まで行います。',
    services: [
      { title: '映像企画', en: 'Planning' },
      { title: '自然風景の撮影', en: 'Landscape Filming' },
      { title: '各地の名所の撮影', en: 'Landmark Filming' },
      { title: '依頼内容に応じた映像撮影', en: 'Commissioned Filming' },
      { title: '映像編集', en: 'Editing' },
      { title: '映像コンテンツ制作', en: 'Content Production' },
    ],
    scopeStatement: null,
    notice: null,
    areas: [],
    logo: {
      src: '/images/brands/real-graphy-logo.webp',
      alt: 'REAL GRAPHY — CAPTURING YOUR REAL MEMORIES',
      width: 1024,
      height: 1024,
      variants: [192, 512],
      plate: '#000000',
      plateText: '#FFFFFF',
    },
    palette: [
      { name: 'Black', hex: '#080808' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Magenta', hex: '#FF0090' },
      { name: 'Amber', hex: '#FFCC59' },
    ],
    theme: {
      accent: '#FF0090',
      accentSecondary: '#FFCC59',
      inkOnDark: '#FF0090',
      inkOnLight: '#C2006D',
      heroBackground: '#080808',
      heroText: '#FFFFFF',
    },
    keywords: ['Cinematic', 'Creative', 'Atmospheric', 'Perspective', 'Visual Storytelling'],
    contactCategory: 'real-graphy',
    links: [
      {
        label: 'YouTube',
        url: 'https://www.youtube.com/@Taimueng',
        description: '制作した映像は、YouTube チャンネル「REAL-E Official」に投稿しています。',
      },
    ],
    seo: {
      title: 'REAL GRAPHY — 映像制作事業',
      description:
        'REAL GRAPHYは、自然風景や各地の名所を収めた映像を制作する映像制作事業です。ご要望や用途に合わせ、企画・撮影から映像編集まで行います。',
      ogImage: '/og/og-real-graphy.png',
    },
  },
  {
    id: 'real-note',
    number: '03',
    slug: 'real-note',
    name: 'REAL note',
    division: { en: 'RESEARCH & MEDIA', ja: 'メディア事業' },
    catchcopy: null,
    summary:
      'メディアプラットフォーム「note」を中心に、事業の市場調査や考察、裏社会および組織論に関する記事の執筆および情報発信を行います。',
    excerpt: 'noteを中心に、市場調査や考察、裏社会・組織論に関する記事の執筆と情報発信を行います。',
    services: [
      { title: '市場調査', en: 'Market Research' },
      { title: '事業・ビジネスに関する考察', en: 'Business Analysis' },
      { title: '裏社会に関する考察', en: 'Underworld Studies' },
      { title: '組織論', en: 'Organization Theory' },
      { title: '記事執筆', en: 'Writing' },
      { title: '情報発信', en: 'Publishing' },
    ],
    scopeStatement: null,
    notice: null,
    areas: [],
    logo: {
      // キャラクターイラストおよび「note」の文字を含む提供画像。使用許可を確認済み（2026年11月）。クレジット表記は不要。
      src: '/images/brands/real-note-logo.webp',
      alt: 'REAL note',
      width: 1006,
      height: 1006,
      variants: [192, 512],
      plate: '#FFFFFF',
      plateText: '#111111',
    },
    palette: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#111111' },
      { name: 'Light Gray', hex: '#F5F5F5' },
      { name: 'Muted Pink', hex: '#D78188' },
    ],
    theme: {
      accent: '#D78188',
      inkOnDark: '#D78188',
      inkOnLight: '#9C4651',
      heroBackground: '#FFFFFF',
      heroText: '#111111',
    },
    keywords: ['Research', 'Analysis', 'Intelligence', 'Editorial', 'Independent Perspective'],
    contactCategory: 'real-note',
    links: [
      {
        label: 'note',
        url: 'https://note.com/ykzeng',
        description: 'REAL note の記事は、メディアプラットフォーム「note」で公開しています。',
      },
    ],
    seo: {
      title: 'REAL note — メディア事業',
      description:
        'REAL noteは、メディアプラットフォーム「note」を中心に、事業の市場調査や考察、裏社会および組織論に関する記事の執筆と情報発信を行うメディア事業です。',
      ogImage: '/og/og-real-note.png',
    },
  },
];

export function getBrand(id: BrandId): Brand {
  const brand = brands.find((b) => b.id === id);
  if (!brand) throw new Error(`Unknown brand: ${id}`);
  return brand;
}

/** REAL note の記事カテゴリー（src/content/articles の category と対応） */
export const articleCategories = [
  {
    id: 'market-research',
    en: 'MARKET RESEARCH',
    ja: '市場調査',
    description: '業界や市場の動向・構造を調査し、整理・分析します。',
  },
  {
    id: 'business-analysis',
    en: 'BUSINESS ANALYSIS',
    ja: '事業考察',
    description: '事業モデルや経営上の判断を、独自の視点から考察します。',
  },
  {
    id: 'underworld-studies',
    en: 'UNDERWORLD STUDIES',
    ja: '裏社会に関する考察',
    description:
      '裏社会を、社会構造・組織・歴史の観点から調査・考察します。犯罪や特定の組織を肯定・美化するものではありません。',
  },
  {
    id: 'organization-theory',
    en: 'ORGANIZATION THEORY',
    ja: '組織論',
    description: '組織の構造、統治、意思決定のあり方について論じます。',
  },
  {
    id: 'column',
    en: 'COLUMN',
    ja: 'コラム',
    description: '調査・考察の周辺にあるテーマを、コラムとして綴ります。',
  },
  {
    id: 'essay',
    en: 'ESSAY',
    ja: 'エッセイ',
    description: '日々の出来事や体験を、エッセイとして綴ります。',
  },
] as const;

export type ArticleCategoryId = (typeof articleCategories)[number]['id'];

/**
 * note 記事の自動登録（scripts/sync-note-articles.mjs）で使うカテゴリー判定ルール
 * 記事のハッシュタグ（# を除いた完全一致）を上から順に照合し、最初に一致したカテゴリーにします。
 * どれにも一致しない場合は column（コラム）です。登録後の記事ファイルは手動で変更できます。
 */
export const noteCategoryRules: readonly { category: ArticleCategoryId; hashtags: readonly string[] }[] = [
  {
    category: 'essay',
    hashtags: ['エッセイ', 'エッセー', '随筆', 'essay'],
  },
  {
    category: 'underworld-studies',
    hashtags: ['裏社会', 'ヤクザ', 'やくざ', '暴力団', '半グレ', '任侠', '反社会的勢力', '山口組', '絆會'],
  },
  {
    category: 'market-research',
    hashtags: ['市場調査', '市場分析', 'マーケットリサーチ', '業界分析', '業界研究'],
  },
  {
    category: 'organization-theory',
    hashtags: ['組織論', '組織運営', '組織づくり', 'マネジメント', 'リーダーシップ', '人材育成', '教育', '指導'],
  },
  {
    category: 'business-analysis',
    hashtags: ['ビジネス', '事業', '経営', '起業', 'ビジネスモデル', '事業戦略'],
  },
];

/** お知らせのカテゴリー（src/content/news の category と対応） */
export const newsCategories = [
  { id: 'business', ja: '事業関連のお知らせ', en: 'BUSINESS' },
  { id: 'website', ja: 'Webサイト更新情報', en: 'WEBSITE' },
  { id: 'activity', ja: '活動報告', en: 'ACTIVITY' },
  { id: 'service', ja: '新規サービス案内', en: 'SERVICE' },
  { id: 'article', ja: '記事公開情報', en: 'ARTICLE' },
  { id: 'video', ja: '映像公開情報', en: 'VIDEO' },
] as const;

export type NewsCategoryId = (typeof newsCategories)[number]['id'];

/** 実績（WORKS）の分類 */
export const worksCategories = [
  { id: 'hokusetsu', brand: 'hokusetsu', ja: '施工事例', en: 'CASE STUDIES' },
  { id: 'real-graphy', brand: 'real-graphy', ja: '映像作品・制作実績', en: 'FILMS & PRODUCTIONS' },
  { id: 'real-note', brand: 'real-note', ja: '記事', en: 'ARTICLES' },
] as const satisfies readonly { id: string; brand: BrandId; ja: string; en: string }[];
