/**
 * URL ユーティリティ
 * GitHub Pages のプロジェクトサイト（/REAL-E-Group/）などのベースパスに対応するため、
 * サイト内リンクと public/ の素材は必ず withBase() を通して出力してください。
 */
const RAW_BASE = import.meta.env.BASE_URL;
const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i;

/** サイト内パス（例：'/about/'）にベースパスを付与します。外部 URL はそのまま返します */
export function withBase(path = '/'): string {
  if (EXTERNAL.test(path)) return path;
  return `${BASE}${path.replace(/^\/+/, '')}`;
}

/** ベースパスを除いたサイト内パス（先頭・末尾スラッシュ付き）を返します */
export function stripBase(pathname: string): string {
  let path = pathname;
  if (path.startsWith(BASE)) path = `/${path.slice(BASE.length)}`;
  else if (`${path}/` === BASE) path = '/';
  if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) path = `${path}/`;
  return path;
}

/** 絶対 URL（canonical / OGP 用） */
export function absoluteUrl(path: string, site: URL | undefined): string {
  const origin = site ?? new URL('http://localhost:4321');
  return new URL(withBase(path), origin).href;
}

/** 外部リンクかどうか */
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** 画像の srcset を生成します（`name.webp` → `name-512.webp 512w` …） */
export function buildSrcset(src: string, width: number, variants: readonly number[] = []): string | undefined {
  if (variants.length === 0) return undefined;
  const dot = src.lastIndexOf('.');
  const stem = src.slice(0, dot);
  const ext = src.slice(dot);
  const entries = [...variants]
    .filter((w) => w < width)
    .sort((a, b) => a - b)
    .map((w) => `${withBase(`${stem}-${w}${ext}`)} ${w}w`);
  entries.push(`${withBase(src)} ${width}w`);
  return entries.join(', ');
}
