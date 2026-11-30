#!/usr/bin/env node
/**
 * favicon / アプリアイコン生成スクリプト
 *
 * 統括ブランドロゴ（assets-src/brands/real-e-group-logo.*）から、小サイズでも識別しやすい
 * favicon を生成します（管理者承認済みの改善案：README.md「favicon について」案3）。
 *
 *   - 32px 以上：ロゴの黒い余白を除き、グレーの円がアイコンいっぱいになるよう縮小（図柄・色は変更なし）
 *   - 16px     ：数字を省き、シフトゲートの線だけを 1px の白線で描いた簡略版
 *               （線の位置はロゴの実測値：円の幅の 18% / 39% / 61% / 81%）
 *
 * この派生デザインは favicon / アプリアイコン専用です。ヘッダーなどのロゴ表示には使用しません。
 *
 * 出力（public/）：
 *   favicon.ico（16 = 簡略版 / 32・48 = 余白なしロゴ）
 *   favicon-16.png（簡略版）, favicon-32.png
 *   apple-touch-icon.png（180px・黒背景）
 *   icons/icon-192.png, icons/icon-512.png
 *
 * 使い方：npm run icons
 */
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'assets-src', 'brands');
const publicDir = path.join(root, 'public');

/** ブランドカラー（ロゴと同じ値） */
const GRAPHITE = '#444243';
const WHITE = '#FFFFFF';

async function findSource() {
  const files = await readdir(srcDir).catch(() => []);
  const file = files.find((f) => /^real-e-group-logo\.(jpe?g|png|webp)$/i.test(f));
  if (!file) {
    throw new Error('assets-src/brands/real-e-group-logo.(jpeg|png|webp) が見つかりません。');
  }
  return path.join(srcDir, file);
}

/** ロゴ画像から、黒の余白を除いたグレーの円の範囲（正方形）を求める */
async function detectCircle(input) {
  const { data, info } = await sharp(input).rotate().raw().toBuffer({ resolveWithObject: true });
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels;
      if (Math.max(data[i], data[i + 1], data[i + 2]) > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const size = Math.max(maxX - minX + 1, maxY - minY + 1);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return {
    left: Math.max(0, Math.round(cx - size / 2)),
    top: Math.max(0, Math.round(cy - size / 2)),
    size: Math.min(size, info.width, info.height),
  };
}

/** 余白なしロゴ（円の外側は透明）。background を指定すると透明部分をその色で塗る */
async function croppedLogo(input, circle, size, background) {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
  );
  let image = sharp(
    await sharp(input)
      .rotate()
      .extract({ left: circle.left, top: circle.top, width: circle.size, height: circle.size })
      .resize(size, size, { kernel: 'lanczos3' })
      .ensureAlpha()
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer(),
  );
  if (background) image = image.flatten({ background });
  return image.png({ compressionLevel: 9 }).toBuffer();
}

/** 16px 用の簡略版（数字なし・シフトゲートの線のみ。1px 単位で配置） */
function simplifiedSvg() {
  // 縦線：x = 3, 6, 9, 12（円の幅の 18% / 39% / 61% / 81% に相当）
  // 横線：y = 7（中立位置）、上段 1・3・5 は y = 4〜6、下段 2・4・6 は y = 8〜10、R は下段のみ
  const lines = [
    [3, 4, 1, 7], // 1-2
    [6, 4, 1, 7], // 3-4
    [9, 4, 1, 7], // 5-6
    [12, 7, 1, 4], // R（下側のみ）
    [3, 7, 10, 1], // 中立位置の横線
  ]
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${WHITE}"/>`)
    .join('');
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges"><circle cx="8" cy="8" r="8" fill="${GRAPHITE}" shape-rendering="geometricPrecision"/>${lines}</svg>`,
  );
}

const simplified16 = () => sharp(simplifiedSvg(), { density: 72 }).resize(16, 16).png({ compressionLevel: 9 }).toBuffer();

/** PNG を格納した ICO ファイルを組み立てる（Vista 以降の形式） */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function main() {
  const input = await findSource();
  const circle = await detectCircle(input);
  await mkdir(path.join(publicDir, 'icons'), { recursive: true });

  const icon16 = await simplified16();
  const icon32 = await croppedLogo(input, circle, 32);
  const icon48 = await croppedLogo(input, circle, 48);

  await writeFile(
    path.join(publicDir, 'favicon.ico'),
    buildIco([
      { size: 16, data: icon16 },
      { size: 32, data: icon32 },
      { size: 48, data: icon48 },
    ]),
  );
  await writeFile(path.join(publicDir, 'favicon-16.png'), icon16);
  await writeFile(path.join(publicDir, 'favicon-32.png'), icon32);
  await writeFile(path.join(publicDir, 'apple-touch-icon.png'), await croppedLogo(input, circle, 180, '#000000'));
  await writeFile(path.join(publicDir, 'icons', 'icon-192.png'), await croppedLogo(input, circle, 192));
  await writeFile(path.join(publicDir, 'icons', 'icon-512.png'), await croppedLogo(input, circle, 512));

  console.log(`ロゴの円の範囲：x=${circle.left}, y=${circle.top}, ${circle.size}px`);
  console.log('favicon / アイコンを public/ に出力しました。');
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
