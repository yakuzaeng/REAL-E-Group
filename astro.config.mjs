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

export default defineConfig({
  site: siteUrl,
  base: basePath,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => siteConfig.seo.indexable && !/\/404\/?$/.test(page),
    }),
  ],
});
