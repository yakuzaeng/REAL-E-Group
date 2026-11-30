#!/usr/bin/env node
/**
 * favicon / アプリアイコン生成スクリプト
 *
 * 統括ブランドロゴ（assets-src/brands/real-e-group-logo.*）を「縮小のみ」で
 * favicon 各サイズに書き出します。ロゴの切り抜き・簡略化・着色は行いません。
 *
 * 出力（public/）：
 *   favicon.ico（16 / 32 / 48px を格納）
 *   favicon-32.png
 *   apple-touch-icon.png（180px）
 *   icons/icon-192.png, icons/icon-512.png
 *
 * 使い方：node scripts/generate-icons.mjs
 */
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'assets-src', 'brands');
const publicDir = path.join(root, 'public');

async function findSource() {
  const files = await readdir(srcDir).catch(() => []);
  const file = files.find((f) => /^real-e-group-logo\.(jpe?g|png|webp)$/i.test(f));
  if (!file) {
    throw new Error('assets-src/brands/real-e-group-logo.(jpeg|png|webp) が見つかりません。');
  }
  return path.join(srcDir, file);
}

const png = (input, size) =>
  sharp(input).rotate().resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();

/** PNG を格納した ICO ファイルを組み立てる（Vista 以降の形式） */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function main() {
  const input = await findSource();
  await mkdir(path.join(publicDir, 'icons'), { recursive: true });

  const icoSizes = [16, 32, 48];
  const icoImages = await Promise.all(icoSizes.map(async (size) => ({ size, data: await png(input, size) })));
  await writeFile(path.join(publicDir, 'favicon.ico'), buildIco(icoImages));

  const outputs = [
    ['favicon-32.png', 32],
    ['apple-touch-icon.png', 180],
    ['icons/icon-192.png', 192],
    ['icons/icon-512.png', 512],
  ];
  for (const [name, size] of outputs) {
    await writeFile(path.join(publicDir, name), await png(input, size));
  }
  console.log('favicon / アイコンを public/ に出力しました。');
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
