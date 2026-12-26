#!/usr/bin/env node
/**
 * デザイン仕様（docs/DESIGN.md）の検査
 *
 * src/styles/*.css と .astro の <style> を読み、次のことを確認します。
 *   - 余白（margin / padding / gap / 位置）は余白のスケール（--space-*）と
 *     レイアウト用の変数だけを使っている
 *   - 文字サイズ・行間・太さ・字間・角丸・動きの時間とカーブは tokens.css の変数を使っている
 *   - 画面幅の切り替え（@media）は 37.5em / 52.5em / 75em の min-width だけ
 *   - 寸法に px を直接書いていない（rem は 4px = 0.25rem の倍数）
 *   - 色を直接書いていない（色は tokens.css と事業別 CSS の変数定義だけ）
 *   - 参照している CSS 変数がすべて定義されている
 *   - HTML の style 属性では CSS 変数の受け渡しだけをしている
 *
 * どうしても例外が必要な宣言には、同じ行に `ds-allow: 理由` のコメントを書きます。
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(root, 'src');

const BREAKPOINTS = new Set(['37.5em', '52.5em', '75em']);

/** 余白に使える変数 */
const SPACE_VARS =
  /^--(space-(1|2|3|4|6|8|10|12|16|20|24|32)|space-block|space-block-lg|space-section|page-margin|gutter|offset-3|stroke-hairline|stroke-strong|focus-offset|size-[a-z]+|header-h|motion-[a-z]+)$/;

const SPACING_PROPS =
  /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-padding)(-(top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?$/;
const INSET_PROPS = /^(inset|top|right|bottom|left)$/;
const SIZE_PROPS =
  /^(width|height|min-width|min-height|max-width|max-height|flex-basis|grid-template-columns|grid-template-rows|grid-auto-columns|grid-auto-rows|background-size|outline-offset|outline-width|border(-[a-z]+)*|outline|box-shadow|text-underline-offset|text-decoration-thickness)$/;

const violations = [];
let allowed = 0;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** コメントを同じ長さの空白に置き換え、ds-allow のある行番号を返す */
function stripComments(css) {
  const allowLines = new Set();
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, (comment, offset) => {
    if (comment.includes('ds-allow:')) {
      allowLines.add(css.slice(0, offset).split('\n').length);
    }
    return comment.replace(/[^\n]/g, ' ');
  });
  return { stripped, allowLines };
}

/** 括弧の外の空白・カンマで値を分割 */
function splitValue(value) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth === 0 && /[\s,]/.test(ch)) {
      if (current) parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);
  return parts;
}

const varNames = (value) => [...value.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]);

function checkSpacing(prop, value) {
  for (const part of splitValue(value)) {
    if (['0', 'auto', 'inherit', '100%', '50%'].includes(part)) continue;
    if (INSET_PROPS.test(prop) && /^-?\d*\.?\d+lh$/.test(part)) continue; // 行の高さを基準にした位置合わせ
    if (/^(var|calc)\(/.test(part)) {
      const bad = varNames(part).filter((name) => !SPACE_VARS.test(name));
      const literal = part
        .replace(/var\([^)]*\)/g, '')
        .match(/-?\d*\.?\d+(px|rem|em|vw|vh|%)/g)
        ?.filter((v) => !['100%', '50%'].includes(v) && !/lh$/.test(v));
      if (bad.length) return `余白に使えない変数 ${bad.join(', ')}`;
      if (literal?.length) return `余白に数値 ${literal.join(', ')} を直接書いています`;
      continue;
    }
    return `余白の値 "${part}" はスケール（--space-*）にありません`;
  }
  return null;
}

function checkValue(prop, value, { isTokens, isBrand }) {
  if (prop.startsWith('--')) {
    // 変数の定義：色・寸法を直接書けるのは tokens.css と事業別 CSS だけ
    if (!isTokens && !isBrand && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\d(px|rem)\b/i.test(value)) {
      return '値を直接定義する変数は tokens.css に置いてください';
    }
    return null;
  }
  if (isTokens) return null;

  if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(value)) return '色を直接書いています（tokens.css の変数を使用）';

  if (SPACING_PROPS.test(prop)) return checkSpacing(prop, value);

  if (prop === 'font-size' && !/^(var\(--fs-[a-z0-9]+\)|inherit)$/.test(value)) return `文字サイズ "${value}" は --fs-* ではありません`;
  if (prop === 'line-height' && !/^(var\(--lh-[a-z]+\)|inherit)$/.test(value)) return `行間 "${value}" は --lh-* ではありません`;
  if (prop === 'font-weight' && !/^(var\(--fw-[a-z-]+\)|inherit)$/.test(value)) return `太さ "${value}" は --fw-* ではありません`;
  if (prop === 'letter-spacing' && !/^(var\(--tracking-[a-z]+\)|inherit)$/.test(value)) return `字間 "${value}" は --tracking-* ではありません`;
  if (prop === 'border-radius' && !/^(var\(--radius-[a-z]+\)|0|50%)$/.test(value)) return `角丸 "${value}" は --radius-* ではありません`;

  if (/^(transition|animation)(-duration|-delay)?$/.test(prop)) {
    const times = value
      .replace(/var\([^)]*\)/g, '')
      .match(/\b\d*\.?\d+m?s\b/g)
      ?.filter((t) => !/^0m?s$/.test(t));
    if (times?.length) return `時間 ${times.join(', ')} を直接書いています（--dur-* を使用）`;
    if (/cubic-bezier\(|(^|[\s,])ease(-in|-out|-in-out)?(?=[\s,]|$)/.test(value.replace(/var\([^)]*\)/g, ''))) return 'イージングを直接書いています（--ease-* を使用）';
  }

  if (SIZE_PROPS.test(prop) || prop === 'transform') {
    const px = value.replace(/var\([^)]*\)/g, '').match(/-?\d*\.?\d+px\b/g);
    if (px?.length) return `${px.join(', ')} を直接書いています（rem または tokens.css の変数を使用）`;
    const offGrid = (value.match(/\d*\.?\d+rem\b/g) ?? []).filter((v) => (parseFloat(v) * 16) % 4 !== 0);
    if (offGrid.length) return `${offGrid.join(', ')} は 4px（0.25rem）の倍数ではありません`;
  }
  return null;
}

function checkCss(css, file, lineOffset = 0) {
  const isTokens = file.endsWith('tokens.css');
  const isBrand = file.includes(`${join('styles', 'brands')}`);
  const { stripped, allowLines } = stripComments(css);
  const lineAt = (index) => stripped.slice(0, index).split('\n').length;

  for (const m of stripped.matchAll(/@media([^{]+)\{/g)) {
    const query = m[1];
    const widths = [...query.matchAll(/(min|max)-width:\s*([^)\s]+)/g)];
    for (const [, kind, size] of widths) {
      if (kind === 'max' || !BREAKPOINTS.has(size)) {
        violations.push(`${file}:${lineAt(m.index) + lineOffset}  画面幅の切り替え "${kind}-width: ${size}" は仕様外です（min-width: 37.5em / 52.5em / 75em）`);
      }
    }
  }

  for (const m of stripped.matchAll(/(?<=[{;\s])(--[a-z0-9-]+|[a-z-]+)\s*:\s*([^;{}]+);/g)) {
    const [, prop, rawValue] = m;
    const value = rawValue.trim().replace(/\s+/g, ' ').replace(/\s*!important$/, '');
    const startLine = lineAt(m.index);
    const endLine = lineAt(m.index + m[0].length);
    const problem = checkValue(prop, value, { isTokens, isBrand });
    if (!problem) continue;
    let exempt = false;
    for (let l = startLine; l <= endLine; l++) if (allowLines.has(l)) exempt = true;
    if (exempt) {
      allowed++;
      continue;
    }
    violations.push(`${file}:${startLine + lineOffset}  ${prop}: ${value}  → ${problem}`);
  }
}

const files = walk(SRC);
const defined = new Set();
const referenced = [];

for (const path of files) {
  const file = relative(root, path);
  const text = readFileSync(path, 'utf8');
  for (const m of text.matchAll(/(--[a-z0-9-]+)\s*:/g)) defined.add(m[1]);

  if (path.endsWith('.css')) {
    if (path.endsWith('fonts.css')) continue;
    checkCss(text, file);
    for (const name of varNames(text)) referenced.push([file, name]);
  } else if (path.endsWith('.astro')) {
    const style = text.match(/<style[^>]*>([\s\S]*?)<\/style>/);
    if (style) {
      const lineOffset = text.slice(0, style.index).split('\n').length;
      checkCss(style[1], file, lineOffset - 1);
      for (const name of varNames(style[1])) referenced.push([file, name]);
    }
    // style 属性：CSS 変数の受け渡しだけを許可
    for (const m of text.matchAll(/\sstyle=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
      const decls = (m[1] ?? m[2]).split(';').map((d) => d.trim()).filter(Boolean);
      const bad = decls.filter((d) => !d.startsWith('--'));
      if (bad.length) {
        violations.push(`${file}:${text.slice(0, m.index).split('\n').length}  style 属性 "${bad.join('; ')}" → スタイルは CSS に書いてください（style 属性は CSS 変数の受け渡しのみ）`);
      }
    }
  }
}

// TypeScript から注入する変数（src/config/brands.ts などのテンプレート文字列）
for (const path of files.filter((p) => p.endsWith('.ts'))) {
  for (const m of readFileSync(path, 'utf8').matchAll(/(--[a-z0-9-]+)\s*:/g)) defined.add(m[1]);
}

for (const [file, name] of referenced) {
  if (!defined.has(name)) violations.push(`${file}  var(${name}) は定義されていません`);
}

if (violations.length) {
  console.error(`デザイン仕様の検査：${violations.length} 件の不整合があります（docs/DESIGN.md）\n`);
  for (const v of violations) console.error(`  ${v}`);
  process.exit(1);
}
console.log(`デザイン仕様の検査 OK（${files.filter((f) => /\.(css|astro)$/.test(f)).length} ファイル、例外 ${allowed} 件）`);
