// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { resolveDeployment, site as siteConfig } from './src/config/site.ts';

/**
 * 公開先 URL とベースパス
 * - 既定：GitHub Pages（https://yakuzaeng.github.io/REAL-E-Group/）
 * - 独自ドメイン：src/config/site.ts の deployment.customDomain を設定
 * - 別ホスティング：環境変数 SITE_URL / BASE_PATH で上書き（例：SITE_URL=https://example.pages.dev BASE_PATH=/）
 */
const { siteUrl, basePath } = resolveDeployment(process.env);

/**
 * @font-face の src から古い WOFF 形式を除き、WOFF2 だけを参照する PostCSS プラグイン。
 * WOFF2 は現在のすべての主要ブラウザが対応しており、CSS の容量と出力ファイル数を半分にできます。
 * @type {import('postcss').Plugin}
 */
const woff2Only = {
  postcssPlugin: 'woff2-only',
  Declaration: {
    src(decl) {
      if (decl.parent?.type !== 'atrule' || decl.parent.name !== 'font-face') return;
      decl.value = decl.value.replace(/,\s*url\([^)]*\.woff\)\s*format\((['"])woff\1\)/g, '');
    },
  },
};

export default defineConfig({
  site: siteUrl,
  base: basePath,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    css: {
      postcss: { plugins: [woff2Only] },
    },
  },
  integrations: [
    sitemap({
      filter: (page) => siteConfig.seo.indexable && !/\/404\/?$/.test(page),
    }),
  ],
});
