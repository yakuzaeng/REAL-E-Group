#!/usr/bin/env node
/**
 * OGP 画像生成スクリプト（1200×630 PNG）
 *
 * ブランドロゴ（public/images/brands/*.webp）を改変せずに配置し、ブランド名とキャッチコピーを
 * 組み合わせた OGP 画像を public/og/ に出力します。
 *
 * 必要なもの：Playwright（Chromium）
 *   npx playwright install chromium   （初回のみ）
 *   npm i -D playwright               （プロジェクトに未導入の場合）
 *
 * 使い方：node scripts/generate-og.mjs
 *
 * 和文フォントは実行環境の OS 標準フォントが使われます（macOS ではヒラギノなど）。
 */
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'og');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright が見つかりません。`npm i -D playwright && npx playwright install chromium` を実行してください。');
  process.exit(1);
}

const file = (p) => pathToFileURL(path.join(root, p)).href;
const font = (pkg, name) => file(`node_modules/@fontsource/${pkg}/files/${name}`);

const fontFaces = `
@font-face { font-family: 'IBM Plex Sans'; font-weight: 400; src: url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2')}); }
@font-face { font-family: 'IBM Plex Sans'; font-weight: 500; src: url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-500-normal.woff2')}); }
@font-face { font-family: 'IBM Plex Sans'; font-weight: 600; src: url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-600-normal.woff2')}); }
@font-face { font-family: 'IBM Plex Mono'; font-weight: 500; src: url(${font('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2')}); }
@font-face { font-family: 'IBM Plex Serif'; font-weight: 400; src: url(${font('ibm-plex-serif', 'ibm-plex-serif-latin-400-normal.woff2')}); }
`;

const sans = `'IBM Plex Sans', 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Noto Sans CJK JP', 'IPAGothic', sans-serif`;
const mono = `'IBM Plex Mono', monospace`;
const serif = `'IBM Plex Serif', 'Hiragino Mincho ProN', 'Noto Serif JP', serif`;

const base = (bg, fg, body, extraCss = '') => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
${fontFaces}
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; }
body { background: ${bg}; color: ${fg}; font-family: ${sans}; -webkit-font-smoothing: antialiased; position: relative; overflow: hidden; }
.label { font-family: ${mono}; font-size: 18px; font-weight: 500; letter-spacing: .16em; text-transform: uppercase; }
.wrap { position: absolute; inset: 0; display: grid; grid-template-columns: 470px 1fr; align-items: center; gap: 56px; padding: 0 80px 0 64px; }
.logo { width: 470px; height: 470px; }
.logo img { width: 100%; height: 100%; display: block; }
.foot { position: absolute; left: 64px; right: 80px; bottom: 44px; display: flex; justify-content: space-between; }
${extraCss}
</style></head><body>${body}</body></html>`;

const pages = [
  {
    name: 'og-default.png',
    html: base(
      '#000000',
      '#ffffff',
      `<div class="wrap">
        <div class="logo"><img src="${file('public/images/brands/real-e-group-logo.webp')}" alt=""></div>
        <div>
          <p style="font-size:40px;font-weight:600;letter-spacing:.04em">REAL-E Group</p>
          <p style="margin-top:24px;font-size:72px;font-weight:600;line-height:1.12;letter-spacing:.02em">技術、<br>表現、<br>知見。</p>
          <p class="label" style="margin-top:28px;color:#a1a1aa">Technology. Expression. Insight.</p>
        </div>
      </div>
      <div class="foot label" style="color:#71717a;font-size:15px"><span>Motorcycle Engineering</span><span>Visual Production</span><span>Research &amp; Media</span></div>`,
    ),
  },
  {
    name: 'og-hokusetsu.png',
    html: base(
      '#000000',
      '#ffffff',
      `<div class="wrap">
        <div class="logo"><img src="${file('public/images/brands/hokusetsu-logo.webp')}" alt=""></div>
        <div>
          <p class="label" style="color:#E1AA29">Brand 01 — Motorcycle Engineering</p>
          <p style="margin-top:24px;font-size:80px;font-weight:600;letter-spacing:.04em;line-height:1.15">北摂二輪興業</p>
          <p style="margin-top:20px;font-size:30px;color:#a1a1aa">二輪車整備・カスタマイズ事業</p>
        </div>
      </div>
      <div class="foot label" style="color:#71717a;font-size:15px"><span>REAL-E Group</span><span>兵庫県南部 / 大阪府北部</span></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:6px;background:#E1AA29"></div>`,
    ),
  },
  {
    name: 'og-real-graphy.png',
    html: base(
      '#000000',
      '#ffffff',
      `<div class="wrap">
        <div class="logo"><img src="${file('public/images/brands/real-graphy-logo.webp')}" alt=""></div>
        <div>
          <p class="label" style="color:#a1a1aa">Brand 02 — Visual Production</p>
          <p style="margin-top:24px;font-size:58px;font-weight:400;letter-spacing:.08em;line-height:1.15;white-space:nowrap">REAL GRAPHY</p>
          <p style="margin-top:20px;font-size:30px;color:#a1a1aa">映像制作事業</p>
          <p class="label" style="margin-top:28px;letter-spacing:.3em;font-size:16px">Capturing your real memories</p>
        </div>
      </div>
      <div class="foot label" style="color:#71717a;font-size:15px;justify-content:flex-end"><span>REAL-E Group</span></div>`,
    ),
  },
  {
    name: 'og-real-note.png',
    html: base(
      '#ffffff',
      '#111111',
      `<div style="position:absolute;inset:48px 72px 54px">
        <div style="height:9px;border-top:5px solid #111;border-bottom:2px solid #111"></div>
        <div class="label" style="display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px solid #111;font-size:16px"><span>Brand 03</span><span>Research &amp; Media</span><span style="color:#9C4651">知見 / Insight</span></div>
        <div style="display:grid;grid-template-columns:400px 1fr;gap:48px;align-items:center;padding-top:18px">
          <div style="width:400px;height:400px"><img src="${file('public/images/brands/real-note-logo.webp')}" alt="" style="width:100%;height:100%;display:block"></div>
          <div>
            <p style="font-family:${serif};font-size:120px;line-height:1;letter-spacing:-.03em;padding-bottom:28px;border-bottom:1px solid #111">REAL note</p>
            <p style="margin-top:24px;font-size:30px">調査・考察・メディア事業</p>
            <p class="label" style="margin-top:20px;font-size:15px;color:#5c5c60">REAL-E Group</p>
          </div>
        </div>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:6px;background:#D78188"></div>`,
    ),
  },
];

await mkdir(outDir, { recursive: true });
const tmp = await mkdtemp(path.join(os.tmpdir(), 'reale-og-'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const { name, html } of pages) {
    // ローカルのフォント・ロゴを読み込むため、一時ファイル経由（file://）で開きます
    const htmlPath = path.join(tmp, `${name}.html`);
    await writeFile(htmlPath, html);
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(outDir, name), type: 'png' });
    console.log(`public/og/${name}`);
  }
} finally {
  await browser.close();
  await rm(tmp, { recursive: true, force: true });
}
