#!/usr/bin/env node
/**
 * ブランドロゴ最適化スクリプト
 *
 * assets-src/brands/ に置いた元画像（JPEG / PNG / WebP）を、
 * public/images/brands/ に WebP として書き出します。
 *
 * - アスペクト比は維持します（縮小のみ。切り抜き・変形・着色は行いません）。
 * - EXIF などのメタデータは書き出し時に除去されます。
 * - 元画像より大きいサイズには拡大しません。
 * - 出力：<名前>.webp（最大1024px）、<名前>-512.webp、<名前>-192.webp
 *
 * 注意：assets-src/ は .gitignore 対象です。元画像は各自の安全な保管場所でも管理してください。
 *       公開利用の権利が確認された素材のみを assets-src/brands/ に配置してください。
 *
 * 使い方：npm run images
 */
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'assets-src', 'brands');
const outDir = path.join(root, 'public', 'images', 'brands');

/** 出力幅。最初の要素はサフィックスなしのファイル名で出力されます。 */
const WIDTHS = [1024, 512, 192];
const QUALITY = 90;
const SUPPORTED = new Set(['.jpg', '.jpeg', '.png', '.webp']);

async function main() {
  let files;
  try {
    files = (await readdir(srcDir)).filter((f) => SUPPORTED.has(path.extname(f).toLowerCase()));
  } catch {
    console.error(`元画像フォルダが見つかりません: ${path.relative(root, srcDir)}`);
    console.error('README.md の「ロゴ・画像の追加方法」を参照してください。');
    process.exit(1);
  }

  if (files.length === 0) {
    console.warn('処理対象の画像がありません。');
    return;
  }

  await mkdir(outDir, { recursive: true });

  for (const file of files) {
    const input = path.join(srcDir, file);
    const name = path.basename(file, path.extname(file));
    const meta = await sharp(input).metadata();
    const srcWidth = meta.width ?? 0;

    for (const [index, width] of WIDTHS.entries()) {
      const target = Math.min(width, srcWidth);
      const suffix = index === 0 ? '' : `-${width}`;
      const output = path.join(outDir, `${name}${suffix}.webp`);
      // sharp は withMetadata() を呼ばない限りメタデータを出力しません。
      const info = await sharp(input)
        .rotate() // EXIF の向き情報を画素に反映してから除去
        .resize({ width: target, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 6, smartSubsample: true })
        .toFile(output);
      const { size } = await stat(output);
      console.log(
        `${path.relative(root, output)}  ${info.width}x${info.height}  ${(size / 1024).toFixed(1)} KB`,
      );
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
