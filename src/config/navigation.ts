/**
 * グローバルナビゲーション
 * ヘッダー・モバイルメニュー・フッターで共通利用します。
 */
import { brands } from './brands';

export interface NavItem {
  href: string;
  label: string;
  ja: string;
  children?: readonly { href: string; label: string; sub: string; number: string }[];
}

export const mainNav: readonly NavItem[] = [
  { href: '/', label: 'HOME', ja: 'ホーム' },
  {
    href: '/business/',
    label: 'BUSINESS',
    ja: '事業紹介',
    children: brands.map((brand) => ({
      href: `/business/${brand.slug}/`,
      label: brand.name,
      sub: brand.division.en,
      number: brand.number,
    })),
  },
  { href: '/about/', label: 'ABOUT', ja: '事業者概要' },
  { href: '/works/', label: 'WORKS', ja: '実績・活動' },
  { href: '/news/', label: 'NEWS', ja: 'お知らせ' },
  { href: '/contact/', label: 'CONTACT', ja: 'お問い合わせ' },
];

export const legalNav = [
  { href: '/privacy/', label: 'プライバシーポリシー' },
  { href: '/disclaimer/', label: '免責事項' },
] as const;
