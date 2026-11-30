#!/usr/bin/env node
/**
 * ビルド成果物（dist/）の内部リンク・画像参照チェック
 *
 * - href / src / srcset / content(og:image 等) に含まれるサイト内パスが dist/ に存在するかを検証します
 * - ベースパス（例：/REAL-E-Group/）を考慮します
 * - 外部 URL（https://…）の死活確認は行いません（ネットワークに依存するため）
 *
 * 使い方：npm run build && npm run check:links
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat();
}

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

/** canonical から base path と origin を推定 */
async function detectBase() {
  const html = await readFile(path.join(dist, 'index.html'), 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) return { origin: null, base: '/' };
  const url = new URL(canonical);
  return { origin: url.origin, base: url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/` };
}

async function resolveTarget(ref, base) {
  const clean = decodeURI(ref.split('#')[0].split('?')[0]);
  if (!clean.startsWith(base)) return { ok: false, reason: `ベースパス ${base} で始まっていません` };
  const rel = clean.slice(base.length);
  const target = path.join(dist, rel);
  if (clean.endsWith('/')) return { ok: await exists(path.join(target, 'index.html')) };
  if (await exists(target)) return { ok: true };
  return { ok: await exists(path.join(target, 'index.html')) };
}

async function main() {
  if (!(await exists(dist))) {
    console.error('dist/ がありません。先に npm run build を実行してください。');
    process.exit(1);
  }
  const { origin, base } = await detectBase();
  const files = (await walk(dist)).filter((f) => f.endsWith('.html'));
  const attr = /\s(?:href|src|content)="([^"]+)"/g;
  const srcset = /\ssrcset="([^"]+)"/g;
  const problems = [];
  let checked = 0;

  for (const file of files) {
    const html = await readFile(file, 'utf8');
    const refs = new Set();
    for (const m of html.matchAll(attr)) refs.add(m[1]);
    for (const m of html.matchAll(srcset)) m[1].split(',').forEach((part) => refs.add(part.trim().split(/\s+/)[0]));

    for (let ref of refs) {
      if (origin && ref.startsWith(origin)) ref = ref.slice(origin.length);
      if (!ref.startsWith('/') || ref.startsWith('//')) continue;
      checked++;
      const result = await resolveTarget(ref, base);
      if (!result.ok) problems.push(`${path.relative(dist, file)} → ${ref}${result.reason ? `（${result.reason}）` : ''}`);
    }

    // ページ内アンカー（href="#id"）の存在確認
    for (const m of html.matchAll(/\shref="#([^"]+)"/g)) {
      checked++;
      if (!new RegExp(`\\sid="${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(html)) {
        problems.push(`${path.relative(dist, file)} → #${m[1]}（ページ内に id がありません）`);
      }
    }
  }

  if (problems.length > 0) {
    console.error(`リンク切れ・参照エラー：${problems.length} 件`);
    problems.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }
  console.log(`内部リンク・画像参照チェック OK（${files.length} ページ / ${checked} 件、ベースパス ${base}）`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
