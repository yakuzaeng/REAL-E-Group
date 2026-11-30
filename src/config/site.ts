/**
 * REAL-E Group サイト全体の設定
 *
 * サイト名・キャッチコピー・事業者情報・問い合わせ先・SNS・SEO・公開先などを一元管理します。
 * 同じ情報を複数ファイルで編集しなくて済むよう、表示側は必ずこのファイルを参照してください。
 *
 * 【未確定情報のルール】
 * 確認が取れていない情報は null（または空配列）のままにしてください。
 * null の項目は公開画面に表示されません。推測で値を入れないでください。
 *
 * このファイルは astro.config.mjs からも読み込まれるため、
 * `astro:*` などの仮想モジュールを import しないでください。
 */

/* -------------------------------------------------------------------------- */
/* 型定義                                                                      */
/* -------------------------------------------------------------------------- */

export interface ImageAsset {
  /** public/ からのパス（先頭スラッシュあり、ベースパスは含めない） */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** 追加で用意している幅（px）。`<名前>-<幅>.webp` を srcset に使います */
  variants?: readonly number[];
}

export interface ContactCategory {
  id: 'hokusetsu' | 'real-graphy' | 'real-note' | 'other';
  label: string;
  labelEn: string;
  description: string;
  /** メール件名 */
  subject: string;
  /** メール本文の雛形（改行は \n） */
  bodyTemplate: string;
}

export interface SiteConfig {
  name: string;
  title: string;
  /** 運営形態 */
  legalForm: string;
  /** 運営者名（「〜が運営する独立組織です」の表記に使用） */
  operator: string;
  /** サイトのメインコピー */
  /** メインコピー。lines を指定するとトップページでその単位で改行します。en が null の場合は英語を表示しません */
  tagline: { ja: string; lines?: readonly string[]; en: string | null };
  /** ステートメント（段落ごと） */
  statement: { lead: string; body: readonly string[] };
  /** 事業理念 */
  philosophy: readonly string[];
  logo: ImageAsset;
  /** 事業者情報。未確定・非公開の項目は null */
  owner: {
    representative: string | null;
    foundedOn: string | null;
    address: string | null;
    /** 統括ブランドとしての活動地域。各ブランド固有の対応地域は brands.ts で管理 */
    activityArea: string | null;
  };
  contact: {
    email: string;
    categories: readonly ContactCategory[];
  };
  /** 外部リンク・SNS。null のリンクは表示されません */
  social: {
    note: string | null;
    x: string | null;
    instagram: string | null;
    youtube: string | null;
    vimeo: string | null;
  };
  seo: {
    defaultDescription: string;
    locale: string;
    /** 既定の OGP 画像（public/ からのパス） */
    ogImage: { src: string; width: number; height: number; alt: string };
    /** false にすると全ページに noindex を付与し、robots.txt でクロールを拒否します */
    indexable: boolean;
    twitterHandle: string | null;
  };
  /**
   * 公開先の設定。
   * customDomain を設定すると、その URL をサイトのルート（ベースパスなし）として扱います。
   * 環境変数 SITE_URL / BASE_PATH が指定された場合はそちらが優先されます。
   */
  deployment: {
    customDomain: string | null;
    githubPages: { siteUrl: string; basePath: string };
  };
  /** ホスティング事業者（プライバシーポリシーの記載に使用）。未確定なら null */
  hosting: { name: string; privacyPolicyUrl: string } | null;
  legal: {
    /** プライバシーポリシーの制定日（YYYY-MM-DD）。確定するまで null */
    privacyPolicyEffectiveOn: string | null;
    /** 免責事項の制定日（YYYY-MM-DD）。確定するまで null */
    disclaimerEffectiveOn: string | null;
  };
  display: {
    /** フッターのコピーライトに年を表示する（ビルド時の年） */
    showCopyrightYear: boolean;
    /** トップページに表示するお知らせの件数 */
    homeNewsLimit: number;
  };
}

/* -------------------------------------------------------------------------- */
/* 設定値                                                                      */
/* -------------------------------------------------------------------------- */

export const site: SiteConfig = {
  name: 'REAL-E Group',
  title: 'REAL-E Group Official Website',
  legalForm: '個人事業主',
  operator: 'REAL-E',

  tagline: {
    ja: '創造する力と職人の哲学',
    lines: ['創造する力と', '職人の哲学'],
    en: null,
  },

  statement: {
    lead: 'REAL-E Groupは、二輪車整備、映像制作、情報発信の三分野で事業を展開する独立組織です。',
    body: [],
  },

  philosophy: [
    '確固たる技術が走りを豊かにする。',
    '失われていく街の姿を映像に語らせる。',
    '徹底した調査によって社会の真理を読み解く。',
  ],

  logo: {
    src: '/images/brands/real-e-group-logo.webp',
    alt: 'REAL-E Group',
    width: 1024,
    height: 1024,
    variants: [192, 512],
  },

  owner: {
    representative: null,
    foundedOn: null,
    address: null,
    activityArea: null,
  },

  contact: {
    email: 'realeng@ymail.ne.jp',
    categories: [
      {
        id: 'hokusetsu',
        label: '北摂二輪興業',
        labelEn: 'MOTORCYCLE ENGINEERING',
        description: '二輪車の整備・カスタマイズ、部品の加工・交換・取付、電装品の装着に関するご相談。',
        subject: '【北摂二輪興業】お問い合わせ',
        bodyTemplate: [
          'お名前：',
          '車種・年式：',
          'お住まいの地域（市区町村まで）：',
          'ご相談内容：',
          '',
          '※車両の状態がわかる写真があれば添付してください。',
        ].join('\n'),
      },
      {
        id: 'real-graphy',
        label: 'REAL GRAPHY',
        labelEn: 'VISUAL PRODUCTION',
        description: '映像の企画・撮影・編集、映像コンテンツ制作に関するご相談。',
        subject: '【REAL GRAPHY】お問い合わせ',
        bodyTemplate: [
          'お名前：',
          '映像の用途：',
          '撮影希望の場所・時期：',
          '納品希望時期：',
          'ご相談内容：',
        ].join('\n'),
      },
      {
        id: 'real-note',
        label: 'REAL note',
        labelEn: 'RESEARCH & MEDIA',
        description: '記事・論考、調査・考察に関するお問い合わせ。',
        subject: '【REAL note】お問い合わせ',
        bodyTemplate: ['お名前：', 'ご所属（任意）：', 'お問い合わせ内容：'].join('\n'),
      },
      {
        id: 'other',
        label: 'その他',
        labelEn: 'GENERAL',
        description: 'REAL-E Group 全般、その他のお問い合わせ。',
        subject: '【REAL-E Group】お問い合わせ',
        bodyTemplate: ['お名前：', 'お問い合わせ内容：'].join('\n'),
      },
    ],
  },

  social: {
    note: 'https://note.com/ykzeng',
    x: null,
    instagram: null,
    youtube: 'https://www.youtube.com/@Taimueng',
    vimeo: null,
  },

  seo: {
    defaultDescription:
      'REAL-E Groupは、二輪車整備の北摂二輪興業、映像制作のREAL GRAPHY、情報発信のREAL noteの三分野で事業を展開する独立組織です。',
    locale: 'ja_JP',
    ogImage: {
      src: '/og/og-default.png',
      width: 1200,
      height: 630,
      alt: 'REAL-E Group — 創造する力と職人の哲学',
    },
    indexable: true,
    twitterHandle: null,
  },

  deployment: {
    // 独自ドメイン確定後に設定してください（例：'https://www.example.jp'）。
    customDomain: null,
    githubPages: {
      siteUrl: 'https://yakuzaeng.github.io',
      basePath: '/REAL-E-Group/',
    },
  },

  hosting: null,

  legal: {
    privacyPolicyEffectiveOn: null,
    disclaimerEffectiveOn: null,
  },

  display: {
    showCopyrightYear: true,
    homeNewsLimit: 3,
  },
};

/* -------------------------------------------------------------------------- */
/* 公開先 URL の解決（astro.config.mjs から使用）                               */
/* -------------------------------------------------------------------------- */

function normalizeBase(base: string): string {
  const trimmed = base.trim();
  if (trimmed === '' || trimmed === '/') return '/';
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
}

/**
 * サイト URL とベースパスを決定します。
 * 優先順位：環境変数 → 独自ドメイン → GitHub Pages（プロジェクトサイト）
 */
export function resolveDeployment(env: Record<string, string | undefined> = {}): {
  siteUrl: string;
  basePath: string;
} {
  // 空文字（未設定の GitHub Actions 変数など）は未指定として扱う
  const envSite = env.SITE_URL?.trim() || undefined;
  const envBase = env.BASE_PATH?.trim() || undefined;

  if (envSite) {
    return { siteUrl: envSite.replace(/\/+$/, ''), basePath: normalizeBase(envBase ?? '/') };
  }
  const domain = site.deployment.customDomain;
  if (domain) {
    return { siteUrl: domain.replace(/\/+$/, ''), basePath: normalizeBase(envBase ?? '/') };
  }
  return {
    siteUrl: site.deployment.githubPages.siteUrl,
    basePath: normalizeBase(envBase ?? site.deployment.githubPages.basePath),
  };
}
