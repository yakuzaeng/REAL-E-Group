import type { APIRoute } from 'astro';
import { site } from '@/config/site';
import { withBase } from '@/lib/url';

export const GET: APIRoute = () => {
  const manifest = {
    name: site.title,
    short_name: site.name,
    lang: 'ja',
    start_url: withBase('/'),
    scope: withBase('/'),
    display: 'browser',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      { src: withBase('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: withBase('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
