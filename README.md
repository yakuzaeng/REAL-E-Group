# REAL-E Group | Official Website

創造する力と職人の哲学

REAL-E Group 公式Webサイトの開発・管理用リポジトリです。

**開発状況：GitHub Pages で公開中**（https://yakuzaeng.github.io/REAL-E-Group/）。本番公開（デプロイ）は管理者の明示的な承認後に手動で実行します。独自ドメインは未設定です。

---

## 目次

1. [概要](#概要)
2. [技術構成](#技術構成)
3. [サイト構成](#サイト構成)
4. [ディレクトリ構成](#ディレクトリ構成)
5. [ローカル開発](#ローカル開発)
6. [コンテンツの更新方法](#コンテンツの更新方法)
7. [ロゴ・画像・映像の追加方法](#ロゴ画像映像の追加方法)
8. [デザインシステム](#デザインシステム)
9. [GitHub Pages への公開方法](#github-pages-への公開方法)
10. [独自ドメインの設定方法](#独自ドメインの設定方法)
11. [別のホスティング環境への移行方法](#別のホスティング環境への移行方法)
12. [未確認事項](#未確認事項)
13. [品質検証](#品質検証)
14. [お問い合わせ・著作権](#お問い合わせ)

---

## 概要

REAL-E Group は、二輪車整備、映像制作、調査・考察および情報発信の3つの事業ブランドを統括する、個人事業主のブランドです。本サイトは、各事業の概要、実績、活動情報および問い合わせ先を掲載する公式Webサイトです。

| ブランド | 事業区分 | 内容 |
| --- | --- | --- |
| 北摂二輪興業 | MOTORCYCLE ENGINEERING | 兵庫県南部、大阪府北部を拠点とし、原動機付自転車を含む自動二輪車の整備および改造をはじめ、部品の加工・交換・取付等の業務を手掛けるほか、各種電装品・車載映像記録装置の装着を行います。 |
| REAL GRAPHY | VISUAL PRODUCTION | 自然風景や各地の名所を収めた映像を制作します。ご依頼に合わせてご要望や用途に合わせた企画撮影から映像編集まで行います。 |
| REAL note | RESEARCH & MEDIA | メディアプラットフォーム「note」を中心に、事業の市場調査や考察、裏社会および組織論に関する記事の執筆および情報発信を行います。 |

具体的な作業範囲、資格、認証および許認可は確認後に掲載します。

---

## 技術構成

| 項目 | 技術・方針 |
| --- | --- |
| フレームワーク | [Astro](https://astro.build/) 7（静的サイト生成） |
| 言語 | TypeScript（strict） / HTML / CSS |
| コンテンツ管理 | TypeScript 設定ファイル（`src/config/`） / Markdown（Content Collections） |
| フォント | 首相官邸サイト（日本語版・英語版）に準拠：本文 Noto Sans JP・見出し Noto Serif JP、英語は Noto Sans・Noto Serif（セルフホスト。`src/styles/fonts.css`） |
| JavaScript | 最小限（テーマ切り替え・実績の絞り込み・アドレスのコピー・動画の読み込み）。いずれも JS 無効でも閲覧可能 |
| 外部ライブラリ | Astro、@astrojs/sitemap、@fontsource のみ（UI フレームワーク・CSS フレームワークなし） |
| バージョン管理 | Git / GitHub |
| CI/CD | GitHub Actions（PR 時の自動検証、手動承認による公開） |
| ホスティング | GitHub Pages を候補として設定済み（[利用条件](#github-pages-の利用条件の確認結果)を確認のうえ決定） |
| アクセス解析 | なし（導入時はプライバシーポリシーの改定が必要） |

Node.js **22.23.4 以上**（推奨：24 LTS。`.nvmrc` 参照）と npm が必要です。

---

## サイト構成

| URL（サイトルート相対） | ページ | ファイル |
| --- | --- | --- |
| `/` | HOME | `src/pages/index.astro` |
| `/business/` | 事業紹介 | `src/pages/business/index.astro` |
| `/business/hokusetsu/` | 北摂二輪興業 | `src/pages/business/hokusetsu.astro` |
| `/business/real-graphy/` | REAL GRAPHY | `src/pages/business/real-graphy.astro` |
| `/business/real-note/` | REAL note | `src/pages/business/real-note.astro` |
| `/about/` | 事業者概要 | `src/pages/about.astro` |
| `/works/` | 活動実績 | `src/pages/works/index.astro` |
| `/works/<id>/` | 実績の詳細（登録時のみ生成） | `src/pages/works/[id].astro` |
| `/news/` | お知らせ | `src/pages/news/index.astro` |
| `/news/<id>/` | お知らせの詳細（登録時のみ生成） | `src/pages/news/[id].astro` |
| `/contact/` | お問い合わせ | `src/pages/contact.astro` |
| `/privacy/` | プライバシーポリシー（草案） | `src/pages/privacy.astro` |
| `/disclaimer/` | 免責事項（草案） | `src/pages/disclaimer.astro` |
| `/404.html` | エラーページ | `src/pages/404.astro` |
| `/sitemap-index.xml` | サイトマップ（自動生成） | `@astrojs/sitemap` |
| `/robots.txt` | robots.txt | `src/pages/robots.txt.ts` |
| `/site.webmanifest` | Web App Manifest | `src/pages/site.webmanifest.ts` |

GitHub Pages（プロジェクトサイト）では、すべての URL の前にベースパス `/REAL-E-Group/` が付きます。

---

## ディレクトリ構成

```
.
├── .github/workflows/
│   ├── ci.yml                  # PR・main への push 時のビルド検証
│   ├── deploy.yml              # GitHub Pages への公開（手動・確認入力必須）
│   └── sync-note.yml           # note の新着記事の自動登録・公開（3時間ごと）
├── assets-src/                 # 元画像の作業場所（.gitignore 対象・コミットしない）
├── docs/
│   └── DESIGN.md               # デザイン仕様（余白・グリッド・文字・操作要素・動き）
├── public/
│   ├── images/brands/          # ブランドロゴ（WebP・メタデータ除去済み）
│   ├── images/motorcycle/      # 施工事例の写真
│   ├── images/visual/          # 映像作品のサムネイル
│   ├── images/media/           # 記事のサムネイル
│   ├── og/                     # OGP 画像（1200×630）
│   ├── favicon.ico / favicon-32.png / apple-touch-icon.png / icons/
│   └── .nojekyll
├── scripts/
│   ├── optimize-images.mjs     # ロゴを WebP に最適化（npm run images）
│   ├── generate-icons.mjs      # favicon 等を生成（npm run icons）
│   ├── generate-og.mjs         # OGP 画像を生成（npm run og）
│   ├── check-links.mjs         # ビルド成果物の内部リンク検証（npm run check:links）
│   ├── check-design-tokens.mjs # デザイン仕様の検査（npm run check:design）
│   └── sync-note-articles.mjs  # note の新着記事を登録（npm run sync:note）
├── src/
│   ├── config/
│   │   ├── site.ts             # サイト全体の設定（名称・コピー・連絡先・SNS・SEO・公開先）
│   │   ├── brands.ts           # 事業ブランドの設定（名称・ロゴ・配色・事業内容・カテゴリー）
│   │   └── navigation.ts       # ナビゲーション
│   ├── content/
│   │   ├── news/               # お知らせ（Markdown）
│   │   ├── works/              # 施工事例・映像作品・制作実績（Markdown）
│   │   └── articles/           # REAL note の記事（Markdown のフロントマター）
│   ├── content.config.ts       # コンテンツのスキーマ（型検証）
│   ├── components/
│   │   ├── common/             # ロゴ・SEO・見出し・アイコン・問い合わせリンク等
│   │   ├── layout/             # ヘッダー・フッター・テーマ切り替え
│   │   └── brands/             # ブランドカード・ブランドヒーロー・一覧・動画埋め込み
│   ├── layouts/BaseLayout.astro
│   ├── lib/                    # URL（ベースパス）・mailto・日付・コンテンツ取得
│   ├── pages/
│   └── styles/
│       ├── tokens.css          # デザイントークン（色・文字・余白・寸法・動き。値の正本）
│       ├── global.css          # リセット・基本スタイル・共通部品
│       ├── components.css      # コンポーネント
│       └── brands/             # ブランド別スタイル（hokusetsu / real-graphy / real-note）
├── astro.config.mjs
├── AGENTS.md                   # Codex 等で更新する際のルール
├── package.json / package-lock.json
└── tsconfig.json
```

---

## ローカル開発

```bash
git clone https://github.com/yakuzaeng/REAL-E-Group.git
cd REAL-E-Group
npm ci          # package-lock.json に従ってインストール
npm run dev     # 開発サーバー
```

開発サーバーの URL はターミナルに表示されます。ベースパスがあるため、通常は **http://localhost:4321/REAL-E-Group/** を開きます。

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番用ファイルを `dist/` に出力 |
| `npm run preview` | ビルド結果をローカルで確認 |
| `npm run check` | 型検査（`astro check`） |
| `npm run check:links` | `dist/` の内部リンク・画像参照を検証 |
| `npm run verify` | 型検査 → ビルド → リンク検証をまとめて実行（コミット前に推奨） |
| `npm run images` | `assets-src/brands/` の元画像からロゴ WebP を生成 |
| `npm run icons` | 統括ブランドロゴから favicon 等を生成 |
| `npm run og` | OGP 画像を生成（Playwright が必要） |
| `npm run sync:note` | note の新着記事を `src/content/articles/` に登録 |

コンテンツが未登録のコレクションについて、ビルド時に `The collection "news" does not exist or is empty` という警告が表示されます。これは登録件数が 0 件であることを示すもので、エラーではありません。

---

## コンテンツの更新方法

同じ情報を複数のファイルで編集しなくて済むよう、表示内容は設定ファイルとコンテンツファイルに集約しています。変更は作業ブランチで行い、`npm run verify` と表示確認を経てプルリクエストでレビューしてください。

### サイト全体：`src/config/site.ts`

| 項目 | キー |
| --- | --- |
| 統括ブランド名・サイト名・運営形態・運営者名 | `name` / `title` / `legalForm` / `operator`（「〜が運営する独立組織です」の表記に使用） |
| メインコピー | `tagline.ja`（`tagline.lines` でトップページの改行位置を指定。`tagline.en` が `null` の場合は英語を表示しません） |
| ブランドステートメント | `statement.lead` / `statement.body` |
| 事業理念 | `philosophy` |
| 統括ブランドロゴ | `logo` |
| 代表者・開業年月日・所在地・活動地域 | `owner.*`（**未確定は `null`。`null` は表示されません**） |
| 問い合わせ先・カテゴリー・メール件名・本文の雛形 | `contact.email` / `contact.categories` |
| note・SNS のリンク | `social.*`（`null` は表示されません） |
| SEO（説明文・OGP 画像・インデックス可否） | `seo.*` |
| 独自ドメイン | `deployment.customDomain` |
| ホスティング事業者（プライバシーポリシーに表示） | `hosting` |
| プライバシーポリシー・免責事項の制定日 | `legal.*` |
| 表示設定（コピーライトの年、トップのお知らせ件数） | `display.*` |

### 事業ブランド：`src/config/brands.ts`

ブランド名、事業区分、事業内容、業務領域、対応地域、ロゴ、ブランドカラー、キャッチコピー、SEO 情報、REAL note の記事カテゴリー、お知らせのカテゴリーを管理します。カード・ナビゲーション・フッター・各ページはすべてこの設定を参照します。

### お知らせ：`src/content/news/`

**note の記事と REAL GRAPHY の動画は、お知らせに自動で掲載されます**（登録は不要です）。
- note の記事：note で公開した日付・記事タイトル・「REAL note」と「REAL noteが更新されました。」
- 動画のある実績：`date`（なければ `listedOn`＝本サイトに掲載した日）・作品タイトル・事業名と「REAL GRAPHYが更新されました。」
- 仕組みは `src/lib/content.ts` の `getNewsFeed()` です。下記の手動のお知らせと合わせて日付の新しい順に並びます。


`_template.md` をコピーして `2026-12-01-xxxx.md` のような名前で保存し、フロントマターを記入します。`draft: true` のままではビルドに含まれません。カテゴリーは `business`（事業関連）/ `website`（Webサイト更新）/ `activity`（活動報告）/ `service`（新規サービス）/ `article`（記事公開）です。

### 実績：`src/content/works/`

北摂二輪興業の施工事例（`kind: case`）、REAL GRAPHY の映像作品（`kind: film`）・制作実績（`kind: production`）を登録します。登録すると、ブランドページ・WORKS・トップページに自動で反映され、詳細ページ（`/works/<ファイル名>/`）が生成されます。

### REAL note の記事：`src/content/articles/`

**note の新着記事は自動で登録・公開されます。** GitHub Actions の「Sync note articles」（`.github/workflows/sync-note.yml`）が3時間ごとに note（`site.ts` の `social.note`）を確認し、未登録の記事があれば次の処理を行います。

1. `src/content/articles/<記事キー>.md` を作成します。タイトル・URL・公開日時は note のデータをそのまま使います。カテゴリーはハッシュタグから判定し（`src/config/brands.ts` の `noteCategoryRules`）、概要は記事冒頭の抜粋です。
2. 型検査・ビルド・リンク検証を行い、`main` にコミットします。
3. GitHub Pages に公開します。

- 新着記事がなければ何も変更せず、公開も行いません。登録済みのファイルは上書きしないため、カテゴリーや概要を手で直した内容は保持されます。
- GitHub の定期実行は混雑状況により遅れたり間引かれたりするため、実際の間隔は3時間より長くなることがあります（数時間〜半日程度）。
- すぐに反映したい場合は、Actions →「Sync note articles」→「Run workflow」で手動実行できます。ローカルでは `npm run sync:note`（確認のみは `npm run sync:note -- --dry-run`）を実行します。
- note で記事を削除・非公開にした場合、サイトからは自動では消えません（実行ログに警告が出ます）。該当ファイルを削除してください。
- 公開リポジトリでは、リポジトリに60日間更新がないと GitHub が定期実行を自動で停止します。停止された場合は、Actions 画面から再度有効化してください。
- 手動で登録することもできます（`_template.md` をコピーして作成します。サムネイルを設定できるのは手動登録のみです）。

フロントマターの形式が誤っている場合、ビルド時に型エラーとして通知されます。

> 架空のお知らせ・実績・記事・公開日は登録しないでください。

---

## ロゴ・画像・映像の追加方法

### ロゴの差し替え

1. 元画像を `assets-src/brands/` に次の名前で置きます（JPEG / PNG / WebP）。
   - `real-e-group-logo.*` / `hokusetsu-logo.*` / `real-graphy-logo.*` / `real-note-logo.*`
2. `npm run images` を実行すると、`public/images/brands/<名前>.webp`（1024px）と `-512` / `-192` の縮小版が生成されます。縮小のみで、切り抜き・変形・着色は行わず、EXIF 等のメタデータは除去されます。
3. 統括ブランドロゴを変えた場合は `npm run icons`（favicon）と `npm run og`（OGP 画像）も実行します。
4. 画像の縦横比が変わる場合は、`src/config/site.ts` / `brands.ts` の `width` / `height` を合わせます。

`assets-src/` は `.gitignore` 対象です。**元画像はリポジトリ外の安全な場所（ご自身のストレージ等）で保管してください。**

### REAL note のロゴについて

REAL note のロゴ画像には、キャラクターイラストと「note」の文字が含まれます。使用許可を確認済み（2026年11月）のため、他のブランドと同様に掲載しています。

- 元画像は Display P3 の色空間で作成されています。`npm run images` は sRGB に色変換して WebP を出力するため、どの環境でも元画像と同じ色で表示されます。
- クレジット表記は不要です（使用許可の条件として確認済み）。
- 使用許可の条件に変更があった場合は、`src/config/brands.ts` の REAL note の `logo.src` を `null` にすると、ブランド名のテキスト表示に戻ります。

### 実績写真

- 施工事例：`public/images/motorcycle/`、映像作品のサムネイル：`public/images/visual/`、記事のサムネイル：`public/images/media/`
- WebP、長辺 1600px 程度を目安に最適化してから配置してください。
- **ナンバープレート、顧客の顔・氏名・住所が分かる情報、撮影場所から自宅が特定される情報**が写り込んでいないか確認してください。
- コンテンツの `thumbnail` に `src`（`/images/...`）、`alt`、`width`、`height` を記入します。

### 映像

高容量の映像ファイルはリポジトリに置かず、YouTube または Vimeo に公開して、実績の `video` に動画 ID を記入します。埋め込み動画は、閲覧者が再生ボタンを押すまで外部サービスに接続しません（プライバシー・表示速度への配慮）。

---

## デザインシステム

- **デザイン仕様**：[docs/DESIGN.md](docs/DESIGN.md)。Apple Human Interface Guidelines を主軸に、Material Design 3・Fluent 2・IBM Carbon・Atlassian・Ant Design の余白・グリッド・文字・レスポンシブの規則を比較して定めた仕様です。余白は 4px 単位の単一スケール、画面幅の段階は 600 / 840 / 1200px、本文は 17px、操作要素は 44px 以上です。
- **コンセプト**：Premium Independent Multi-Brand Website。モノトーン（Pure Black / Graphite Gray / Pure White）を基調に、ヘアライン（1px の罫線）、等幅数字の通し番号、4 / 8 / 12 カラムのエディトリアルグリッドで「精密さ」を表現しています。
- **ロゴの扱い**：ロゴは画像の背景色と同じ「台座（plate）」に置き、テーマ切り替えで配色が変わらないようにしています。トップのヒーローとフッターは、ライトモードでも黒の面で表示します。
- **ブランド別テーマ**：`brands.ts` の `theme` が CSS 変数（`--brand-accent` 等）として各ページに注入されます。文字に使うアクセント色は、ダーク／ライト各テーマで WCAG AA（4.5:1）を満たす値を別に定義しています（例：北摂の Gold はライトモードの文字では `#7D5A0C`）。
  - 北摂二輪興業：黒と金。図面のような方眼、スペックシート風の情報表示。
  - REAL GRAPHY：シネマスコープ比率（2.39:1）のフレーム。マゼンタ→アンバーのグラデーションは細い線に限定。
  - REAL note：他の2事業と同じ構成（ロゴの背景色に合わせた白の帯・サイト共通の背景色と書体）で、ミュートピンクを差し色に使用。
- **書体**：首相官邸サイト（日本語版・英語版）に準拠しています。本文は Noto Sans JP（英語は Noto Sans）、見出しは Noto Serif JP（英語は Noto Serif）です。フォントはサイト内から配信し（外部サービスに接続しない）、表示を妨げないよう後から読み込みます。日本語フォントは文字種ごとに分割されており、ページで使われる文字の分だけ読み込まれます。
- **テーマ**：初期はダーク。切り替えはブラウザの localStorage に保存（外部送信なし）。
- **動き**：読み込み時の控えめな表示と、ホバーなどの状態変化のみ。「視差効果を減らす」設定（`prefers-reduced-motion`）では、移動をやめてフェードだけになります。
- 色・文字・余白・寸法・動きは `src/styles/tokens.css` で一元管理しています。コンポーネントでは変数だけを使い、`npm run check:design` で検査します。

---

## GitHub Pages への公開方法

### GitHub Pages の利用条件の確認結果

2026年11月時点で GitHub 公式ドキュメントを確認した結果は以下のとおりです（[GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)、[What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)）。

1. **プランとリポジトリの公開範囲**：GitHub Pages は、GitHub Free では**公開リポジトリのみ**で利用できます。**非公開リポジトリ**で利用するには GitHub Pro / Team / Enterprise が必要です。本リポジトリは 2026年11月に公開リポジトリへ変更済みのため、GitHub Free でも利用できます（ソースコードとコミット履歴は誰でも閲覧できる状態です）。
2. **商用利用の制限**：GitHub Pages は「オンラインビジネス、EC サイト、主に商取引の促進や商用 SaaS の提供を目的とするサイト」を運営するための無料ホスティングとして使うことを認めていません。本サイトは決済・予約・注文機能のない事業紹介サイトで、問い合わせもメールリンクのみです。**管理者が、この利用制限に当たらないことを確認済みです（2026年11月）。**
3. **その他の制限**：公開サイトの容量は 1GB まで、帯域は月 100GB（ソフトリミット）、デプロイは 10 分でタイムアウトします。本サイトの現在のビルドサイズは約 1MB で、十分に余裕があります。

→ 将来、サイトの内容や利用条件が変わり適合性に不安が生じた場合は、商用利用が可能な静的ホスティング（例：Cloudflare Pages、Netlify）への移行を検討してください。[別のホスティング環境への移行方法](#別のホスティング環境への移行方法)を参照してください。

### 公開手順（承認後に実施）

1. 上記の利用条件（プラン・リポジトリの公開範囲）を確認します。
2. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
3. （推奨）**Settings → Environments → github-pages** で **Required reviewers** に管理者を設定し、公開時に承認を必須にします（非公開リポジトリではプランにより利用できない場合があります）。
4. 公開する内容を `main` ブランチにマージします。
5. **Actions → Deploy to GitHub Pages → Run workflow** で、ブランチに `main` を選び、確認欄に `deploy` と入力して実行します。
6. 公開後の URL：`https://yakuzaeng.github.io/REAL-E-Group/`

`deploy.yml` は手動実行専用で、確認入力が `deploy` でない場合や `main` 以外のブランチからの実行は中止されます。自動で公開されるのは、管理者の承認を得た **note の新着記事の追加（`sync-note.yml`）のみ**です。

> 注：プロジェクトサイト（`/REAL-E-Group/`）では、検索エンジンはドメイン直下の robots.txt しか参照しないため、本サイトの robots.txt は独自ドメイン設定後に有効になります。

---

## 独自ドメインの設定方法

1. `src/config/site.ts` の `deployment.customDomain` に URL を設定します（例：`'https://www.example.jp'`）。ベースパスは自動で `/` になります。
2. ドメインの DNS を設定します（詳細は [GitHub 公式ドキュメント](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)で最新の値を確認してください）。
   - `www` などのサブドメイン：`CNAME` レコードを `yakuzaeng.github.io` に向けます。
   - Apex ドメイン（`example.jp`）：`A` レコードを GitHub Pages の IP アドレス（`185.199.108.153` / `185.199.109.153` / `185.199.110.153` / `185.199.111.153`）に向けます。
3. リポジトリの **Settings → Pages → Custom domain** にドメインを入力し、DNS の確認後 **Enforce HTTPS** を有効にします。GitHub Actions で公開する場合、`CNAME` ファイルは不要です。
4. ドメイン乗っ取り防止のため、アカウントの **Settings → Pages** でドメインの所有確認（Verify）を行うことを推奨します。
5. ビルドして公開します。canonical URL・OGP・サイトマップは新しいドメインで出力されます。

設定ファイルを変更せずに URL を切り替えたい場合は、GitHub の **Settings → Secrets and variables → Actions → Variables** に `SITE_URL`（例：`https://www.example.jp`）と `BASE_PATH`（例：`/`）を設定すると、公開ワークフローで優先されます。

---

## 別のホスティング環境への移行方法

本サイトは特定のホスティングに依存しない静的サイトです。ビルド時の環境変数で公開 URL とベースパスを指定できます。

| 設定 | 値 |
| --- | --- |
| ビルドコマンド | `npm run build`（検証込みなら `npm run verify`） |
| 出力ディレクトリ | `dist` |
| Node.js | 22.23.4 以上（推奨 24） |
| 環境変数 | `SITE_URL=https://<公開ドメイン>`、`BASE_PATH=/` |

- **Cloudflare Pages**：リポジトリを接続し、上記のビルド設定と環境変数を入力します。独自ドメインは Cloudflare のダッシュボードで設定します。
- **Netlify**：リポジトリを接続し、Build command と Publish directory、環境変数を設定します。
- いずれの場合も、プライバシーポリシーの「ホスティングサービス」の記載（`site.ts` の `hosting`）を移行先に合わせて更新してください。
- 移行後は GitHub Pages を無効化し、旧 URL の扱い（リダイレクト等）を確認してください。

各サービスの商用利用条件・無料プランの制限は、契約前に各社の最新の規約で確認してください。

---

## 未確認事項

以下を確認・決定してください。未確定の項目は推測で補完せず、`null` のままにしています。

**公開・運用**

- [x] リポジトリの公開範囲（公開リポジトリに変更済み。GitHub Free で Pages を利用可能）
- [x] GitHub Pages の利用条件への適合性（利用制限に当たらないことを管理者が確認済み）
- [x] 独自ドメイン：設定しない（`deployment.customDomain` は `null` のまま。URL は `https://yakuzaeng.github.io/REAL-E-Group/`）
- [x] ホスティング事業者の記載：プライバシーポリシーに事業者名を明記しない（`site.ts` の `hosting` は `null` のまま）
- [x] 初回公開の承認（2026年11月30日に GitHub Pages へ公開）
- [x] 公開時の承認者（Required reviewers）：設定しない

**事業者情報**

- [ ] 代表者情報の公開範囲（`owner.representative`）
- [ ] 事業者所在地の公開範囲（`owner.address`）
- [ ] 開業年月日（`owner.foundedOn`）
- [ ] 統括ブランドとしての活動地域（`owner.activityArea`）

**北摂二輪興業**

- [x] 作業範囲：確定（2026年11月。`brands.ts` の `services` / `scopeStatement`）
- [ ] 資格・認証・許認可の有無（特に分解整備等、法令上の認証が必要な作業の取り扱い）
- [ ] 料金・営業時間・受付方法・出張対応の有無（現在は掲載していません）
- [ ] 注意事項の文言

**素材・権利**

- [x] REAL note のロゴ画像の使用許可（2026年11月に確認済み・掲載中）
- [x] REAL note のロゴのクレジット表記：不要（確認済み）
- [x] REAL note のロゴの使用許可の範囲（サイト上のロゴ表示・OGP 画像）：確認済み
- [x] REAL GRAPHY のロゴに使用しているイラスト等の利用条件：使用許可を確認済み
- [x] 北摂二輪興業のロゴに使用している書体の利用条件：使用許可を確認済み
- [x] 実績写真・映像素材の公開利用権：使用許可を確認済み。登録時は、個人情報・ナンバープレート等の写り込みがないかを都度確認してください

**文書**

- [ ] プライバシーポリシー・免責事項（草案）の内容確認と制定日の設定（`legal.*`）。必要に応じて専門家の確認を受けてください
- [ ] ソースコードのライセンス

**表示**

- [x] favicon の視認性：改善案3を採用（下記参照）
- [ ] 各ページの文言の最終確認

### favicon について

当初は統括ブランドロゴを縮小しただけの favicon でしたが、16px（ブラウザのタブ）では数字や線がほぼ判別できなかったため、管理者の承認を得て次の改善案3を採用しています（`npm run icons` で生成）。

| サイズ | 内容 |
| --- | --- |
| 16px（`favicon-16.png`、`favicon.ico` 内） | 数字を省き、シフトゲートの線だけを 1px の白線で描いた簡略版。線の位置はロゴの実測値（円の幅の 18% / 39% / 61% / 81%）に合わせています |
| 32px 以上（`favicon-32.png`、`favicon.ico` 内の 32 / 48px、アプリアイコン） | ロゴの黒い余白を除き、グレーの円がアイコンいっぱいになるよう縮小したもの（図柄・色は変更なし） |

検討した改善案は次の3つです。

1. 黒の余白を除き、グレーの円が画面いっぱいになるよう配置した favicon 専用版
2. 数字を省き、シフトゲートの線のみを太くした簡略版（小サイズ専用）
3. 1・2 を組み合わせ、32px 以上では案1、16px のみ案2を使用（**採用**）

これらは favicon・アプリアイコン専用の派生デザインです。ヘッダーやページ内のロゴ表示には、提供されたロゴをそのまま使用します。

---

## 品質検証

コミット前に `npm run verify` を実行してください（CI でも同じ検証を行います）。

- デザイン仕様の検査（`scripts/check-design-tokens.mjs`）：余白・文字・行間・太さ・字間・角丸・動き・ブレークポイント・色が `tokens.css` の変数だけで書かれていること、未定義の変数を参照していないこと
- 型検査（`astro check`）：エラー 0
- ビルド：静的 HTML 12 ページ
- 内部リンク・画像参照：`scripts/check-links.mjs` で全件検証
- 実装時に、375px / 768px / 1440px × ダーク／ライトの全ページで表示確認、axe-core による自動アクセシビリティ検査（WCAG 2.2 AA）、キーボード操作（スキップリンク・サブメニュー・モバイルメニュー）の確認を実施しています。

---

## お問い合わせ

- 運営ブランド：REAL-E Group
- 運営形態：個人事業主
- Email：realeng@ymail.ne.jp
- note：https://note.com/ykzeng

## 著作権・ライセンス

© REAL-E Group

ソースコードのライセンスは未確定です。リポジトリの公開は、ソースコード、ブランドロゴ、画像、映像および文章の自由な再利用を許諾するものではありません。第三者の著作物・商標等の権利は各権利者に帰属します。
