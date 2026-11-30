REAL-E Group | Official Website

技術、表現、知見。

Technology. Expression. Insight.

REAL-E Group公式Webサイトの開発・管理用リポジトリです。

開発状況：初期開発仕様策定段階。以下の技術構成、ディレクトリおよびコマンドは実装予定です。公開URLは未確定です。

概要

REAL-E Groupは、二輪車整備・カスタマイズ、映像制作、調査・考察および情報発信の3つの事業ブランドを統括する個人事業主のブランドです。

本サイトは、各事業の概要、実績、活動情報および問い合わせ先を掲載する公式Webサイトとして構築します。

事業内容

北摂二輪興業 — MOTORCYCLE ENGINEERING

兵庫県南部、大阪府北部を拠点とし、原動機付自転車を含む自動二輪車の整備および改造をはじめ、部品の加工・交換・取付等の業務を手掛けるほか、各種電装品・車載映像記録装置の装着を行います。

具体的な作業範囲、資格、認証および許認可は確認後に掲載します。

REAL GRAPHY — VISUAL PRODUCTION

CAPTURING YOUR REAL MEMORIES

自然風景や各地の名所を収めた映像を制作します。ご依頼に合わせてご要望や用途に合わせた企画撮影から映像編集まで一貫して行います。

REAL note — RESEARCH & MEDIA

メディアプラットフォーム「note」を中心に、事業の市場調査や考察、裏社会および組織論に関する論考などの記事執筆および情報発信を行います。

* note：https://note.com/ykzeng

技術構成（予定）

項目	技術・方針
フレームワーク	Astro（静的サイト生成）
言語	TypeScript / HTML / CSS
コンテンツ管理	Markdown / JSON / TypeScript設定ファイル
バージョン管理	Git / GitHub
開発支援	ChatGPT Codex
CI/CD	GitHub Actions
ホスティング	GitHub Pagesを候補とし、利用条件確認後に決定

レスポンシブデザイン、ライト・ダークモード、SEO、OGP、アクセシビリティおよび表示速度の最適化に対応する予定です。

サイト構成（予定）

パス（サイトルート相対）	ページ
/	HOME
/business/	事業一覧
/business/hokusetsu/	北摂二輪興業
/business/real-graphy/	REAL GRAPHY
/business/real-note/	REAL note
/about/	事業者概要
/works/	実績・活動
/news/	お知らせ
/contact/	お問い合わせ
/privacy/	プライバシーポリシー
/disclaimer/	免責事項
/404.html	エラーページ

実装時に実際のファイル構成に合わせて更新します。

ロゴ・画像素材

公開利用の権利が確認されたロゴのみ public/images/brands/ に配置します。

ブランド	提供ファイル名
REAL-E Group	real-e-group-logo.jpeg
北摂二輪興業	hokusetsu-logo.jpeg
REAL GRAPHY	real-graphy-logo.png
REAL note	real-note-logo.jpeg

* ロゴの配色、図柄およびアスペクト比を維持します。
* 必要に応じて同じベース名の .webp に変換し、参照パスを更新します。
* 素材がない場合はブランド名のテキスト表示で代替します。
* REAL noteの画像は第三者のイラスト・ロゴ等の利用権確認が完了するまでコミット・公開せず、テキストロゴを使用します。
* 未許諾素材、個人情報を含む画像、高容量の動画を不用意にコミットしません。

ローカル開発（実装後）

Node.js（採用するAstroの対応バージョン）、npm、Gitが必要です。実装後、リポジトリをクローンし、ルートディレクトリで以下を実行します。

npm ci
npm run dev

npm ci はロックファイルが存在する場合に使用します。初回の依存関係設定時には npm install を使用し、生成されたロックファイルを管理します。

開発サーバーのURLはターミナルに表示されます（通常 http://localhost:4321）。

npm run build
npm run preview

本番用静的ファイルは通常 dist/ に出力します。型検査・テストのコマンドは package.json に実装されたスクリプトに従います。

コンテンツ更新

サイト全体の情報は src/config/site.ts、事業ブランド情報は src/config/brands.ts、記事・実績・お知らせは src/content/ 以下で管理する予定です。

変更は作業ブランチで行い、ビルドと表示確認を経てプルリクエストでレビューします。未確定情報や架空の資格・実績・顧客評価は掲載しません。Codexで更新する場合は AGENTS.md に従います。

デプロイ・公開

GitHubでソースコードを管理し、ホスティング先は別途決定します。GitHub Pagesにはオンラインビジネスや主に商取引を促進するサイト等の利用制限があるため、事業サイトとしての適合性を確認するまでは公開しません。

GitHub Pagesを採用できる場合は、astro.config.mjs の site と必要に応じた base、GitHub Actionsの公開ワークフローを設定し、リポジトリの Settings → Pages で GitHub Actions を選択します。初回公開は管理者の明示的承認後に手動実行します。適合しない場合は、商用利用可能な静的ホスティングを選定します。

* GitHub Pagesの利用制限
* AstroのGitHub Pagesデプロイガイド

お問い合わせ

* 運営ブランド：REAL-E Group
* 運営形態：個人事業主
* Email：realeng@ymail.ne.jp
* note：https://note.com/ykzeng

著作権・ライセンス

© REAL-E Group

ソースコードのライセンスは未確定です。リポジトリの公開は、ソースコード、ブランドロゴ、画像、映像および文章の自由な再利用を許諾するものではありません。第三者の著作物・商標等の権利は各権利者に帰属します。
