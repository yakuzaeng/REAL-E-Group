import type { APIRoute } from 'astro';
import { site } from '@/config/site';
import { absoluteUrl } from '@/lib/url';

/**
 * robots.txt
 * 注意：GitHub Pages のプロジェクトサイト（/REAL-E-Group/）では、検索エンジンはドメイン直下の
 * robots.txt のみを参照します。独自ドメイン設定後に有効になります。
 */
export const GET: APIRoute = ({ site: siteUrl }) => {
  const body = site.seo.indexable
    ? ['User-agent: *', 'Allow: /', '', `Sitemap: ${absoluteUrl('/sitemap-index.xml', siteUrl)}`, ''].join('\n')
    : ['User-agent: *', 'Disallow: /', ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
