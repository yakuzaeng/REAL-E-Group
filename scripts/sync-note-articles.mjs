#!/usr/bin/env node
/**
 * note 記事の自動登録スクリプト
 *
 * site.ts の social.note に設定した note アカウントの公開記事を取得し、
 * src/content/articles/ にまだ登録されていない記事だけを Markdown として追加します。
 *
 * - タイトル・URL・公開日時は note のデータをそのまま使用します（推測で補完しません）
 * - カテゴリーは記事のハッシュタグから判定します（src/config/brands.ts の noteCategoryRules）
 * - 概要（summary）は記事冒頭の文章の抜粋です（あいさつ文などを除く）
 * - 登録済みの記事ファイルは上書きしません。カテゴリー・概要は手動で自由に修正できます
 * - note から削除された記事は自動では削除せず、警告として表示します
 *
 * 使い方：
 *   npm run sync:note              新しい記事を登録
 *   npm run sync:note -- --dry-run 登録内容を表示するだけ（ファイルは作成しない）
 *
 * GitHub Actions（.github/workflows/sync-note.yml）から定期的に実行されます。
 */
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';
import { noteCategoryRules } from '../src/config/brands.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const articlesDir = path.join(root, 'src', 'content', 'articles');
const dryRun = process.argv.includes('--dry-run');

/** site.ts の note URL からアカウント名を取り出す（例：https://note.com/ykzeng → ykzeng） */
function noteUser() {
  const url = site.social.note;
  const match = url?.match(/^https:\/\/note\.com\/([A-Za-z0-9_-]+)\/?$/);
  if (!match) throw new Error(`site.ts の social.note が note のアカウント URL ではありません：${url}`);
  return match[1];
}

async function fetchJson(url, attempts = 3) {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (i === attempts) throw new Error(`${url} の取得に失敗しました：${error.message}`);
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

/** 公開済みの記事をすべて取得 */
async function fetchArticles(user) {
  const articles = [];
  for (let page = 1; page <= 50; page++) {
    const json = await fetchJson(`https://note.com/api/v2/creators/${user}/contents?kind=note&page=${page}`);
    const data = json?.data;
    if (!data || !Array.isArray(data.contents)) throw new Error('note API の応答形式が想定と異なります。');
    for (const item of data.contents) {
      if (item.status !== 'published' || !item.noteUrl || !item.name || !item.publishAt) continue;
      articles.push(item);
    }
    if (data.isLastPage) break;
  }
  return articles;
}

/** 登録済み記事の note URL（キー）一覧 */
async function existingKeys() {
  const files = (await readdir(articlesDir)).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  const keys = new Map();
  for (const file of files) {
    const text = await readFile(path.join(articlesDir, file), 'utf8');
    const url = text.match(/^noteUrl:\s*["']?(\S+?)["']?\s*$/m)?.[1];
    const key = url?.match(/\/n\/([A-Za-z0-9]+)/)?.[1];
    if (key) keys.set(key, file);
  }
  return keys;
}

function categoryFor(item) {
  const tags = new Set(
    (item.hashtags ?? [])
      .map((h) => h?.hashtag?.name)
      .filter(Boolean)
      .map((name) => name.replace(/^#/, '').toLowerCase()),
  );
  for (const rule of noteCategoryRules) {
    if (rule.hashtags.some((tag) => tags.has(tag.toLowerCase()))) return rule.category;
  }
  return 'column';
}

/** 記事冒頭から概要を抜粋（あいさつ・自己紹介・見出し番号を除き、文の区切りで 120 字程度まで） */
function summaryFor(item) {
  let text = String(item.body ?? '')
    .replace(/[　\s]+/g, ' ')
    .trim();
  const skip = [
    /^(こんにちは|こんばんは|おはようございます|はじめまして|初めまして)[^。！!]*[。！!]\s*/,
    /^[^。]{0,24}(です|と申します|でございます)[。！!]\s*/,
    /^\d+[.．、]\s*[^\s。]{1,20}\s+/, // 「1. はじめに 」などの見出し
  ];
  for (let changed = true; changed; ) {
    changed = false;
    for (const pattern of skip) {
      const next = text.replace(pattern, '');
      if (next !== text) {
        text = next.trim();
        changed = true;
      }
    }
  }
  if (!text) return null;
  const sentences = text.match(/[^。！？!?]+[。！？!?]?/g) ?? [text];
  let summary = '';
  for (const sentence of sentences) {
    if (summary && (summary + sentence).length > 120) break;
    summary += sentence.trim();
    if (summary.length >= 60) break;
  }
  if (summary.length > 140) summary = `${summary.slice(0, 120)}…`;
  return summary || null;
}

/** JSON 文字列は YAML のダブルクォート文字列としても有効 */
const yamlString = (value) => JSON.stringify(value);

function toMarkdown(item) {
  const summary = summaryFor(item);
  const lines = [
    '---',
    '# note から自動登録（scripts/sync-note-articles.mjs）。category・summary は手動で修正できます。',
    `title: ${yamlString(item.name)}`,
    ...(summary ? [`summary: ${yamlString(summary)}`] : []),
    `publishedAt: ${item.publishAt}`,
    `category: ${categoryFor(item)}`,
    `noteUrl: ${item.noteUrl}`,
    '---',
    '',
  ];
  return lines.join('\n');
}

async function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

async function main() {
  const user = noteUser();
  const [articles, existing] = await Promise.all([fetchArticles(user), existingKeys()]);
  const added = [];

  for (const item of articles) {
    if (!item.key || existing.has(item.key)) continue;
    const file = `${item.key}.md`;
    const markdown = toMarkdown(item);
    if (dryRun) {
      console.log(`[dry-run] ${file}\n${markdown}`);
    } else {
      await writeFile(path.join(articlesDir, file), markdown, { flag: 'wx' });
    }
    added.push(`${item.publishAt.slice(0, 10)} ${item.name}`);
  }

  const noteKeys = new Set(articles.map((a) => a.key));
  for (const [key, file] of existing) {
    if (!noteKeys.has(key)) {
      const message = `note で見つからない記事があります（削除・非公開の可能性）：src/content/articles/${file}`;
      console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : `警告：${message}`);
    }
  }

  console.log(`note の公開記事：${articles.length} 件 / 新規登録：${added.length} 件${dryRun ? '（dry-run）' : ''}`);
  added.forEach((line) => console.log(`  + ${line}`));
  await setOutput('added', dryRun ? 0 : added.length);
}

main().catch(async (error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
