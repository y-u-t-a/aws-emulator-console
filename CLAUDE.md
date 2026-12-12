# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

AWS S3 エミュレーター（Floci）向けのコンソール UI アプリケーション。React + Cloudscape のフロントエンドと Nitro 3 のバックエンドを Vite で 1 つにまとめた構成で、ローカルの S3 エミュレーターを操作するための Web UI を提供する。

## コマンド

```bash
# 依存関係インストール
npm install

# 開発サーバー起動（localhost:3000）
npm run dev

# Floci（S3 エミュレーター）起動（localhost:4566）
docker compose up -d

# Lint
npm run lint

# 型チェック
npm run typecheck

# プロダクションビルド
npm run build

# プロダクションプレビュー
npm run preview

# E2E テスト（Playwright）
npm run test:e2e
```

E2E テストの実行には Floci のコンテナが必須。起動していないと接続エラーではなくタイムアウトで失敗するため、E2E が失敗したらまずコンテナの起動状態を確認し、起動していなければその旨をユーザーに伝える。CI は lint と typecheck のみ実行する。

## アーキテクチャ

### ディレクトリ構成の役割

| ディレクトリ | 役割 |
|---|---|
| [app/](app/) | フロントエンド（React コンポーネント、ページ） |
| [server/](server/) | バックエンド（Nitro サーバールート、API） |
| [shared/](shared/) | クライアント・サーバー共通の型定義 |

### フロントエンド（`app/`）

- [index.html](index.html) が SPA の入口で、[app/main.tsx](app/main.tsx) を読み込む。Nitro がこの HTML を API 以外のすべてのパスに返す
- ルーティングは [app/router.tsx](app/router.tsx) に React Router（data mode）で定義する。ページを追加したらここに登録する
  - パンくずリストは各ルートの `handle.breadcrumb` から [app/components/common/AppShell.tsx](app/components/common/AppShell.tsx) が組み立てる
- UI は Cloudscape のコンポーネントを `@cloudscape-design/components/<name>` から個別にインポートして使う
  - Cloudscape のリンク系コンポーネント（`Link`, `BreadcrumbGroup`, `SideNavigation` など）には [useFollow](app/hooks/useFollow.ts) の戻り値を `onFollow` に渡し、ページ遷移を React Router に任せる
  - 操作結果の通知は [useNotify](app/components/common/Notifications.tsx) で Flashbar に出す
- API の呼び出しは [app/utils/api.ts](app/utils/api.ts) の `apiFetch`、一覧などの取得は [useFetch](app/hooks/useFetch.ts) を使う
- フォームの検証は [useValibotForm](app/hooks/useValibotForm.ts) に `shared/schema` のスキーマを渡して行う

### UI のルール

- UI は Cloudscape Design System のガイドライン（Components・Patterns）に従う。画面や部品を作る前に、該当するページを [llms.txt](https://cloudscape.design/llms.txt) から Markdown 版（`.../index.html.md`）でたどって読む。HTML 版のコンポーネントページは Usage の部分が取得できない
- 特に見落としやすい点
  - Flashbar の通知は自動で消さない
  - フォームの送信ボタンは無効にしない。検証は入力欄から離れたときと送信時に行う
  - `variant="primary"` のボタンは 1 ページに 1 つ
  - 入力項目が 2 つ以上の作成フォームは専用のページにする（モーダルは 1 項目まで）
- 削除などの確認モーダルは [ConfirmActionButton](app/components/common/ConfirmActionButton.tsx)、入力フォームのモーダルは [FormModal](app/components/common/FormModal.tsx)、作成ページは [CreatePageForm](app/components/common/CreatePageForm.tsx)、リソースの一覧画面は [ResourceTable](app/components/common/ResourceTable.tsx) を使う

### バックエンド（`server/`）

- [server/api/](server/api/) のファイルが `/api/*` エンドポイントとして公開される
  - ファイル名の規則: `<name>.<method>.ts`（例: `buckets.get.ts` → `GET /api/s3/buckets`）
- Nitro 3（h3 v2）には auto-import がないため、`defineHandler`・`HTTPError` は `nitro` から、`getRouterParam`・`readValidatedBody` などは `nitro/h3` から明示的にインポートする
  - エラーは `throw new HTTPError({ status, message })` で返す。`statusText` には ASCII 以外を入れられないため、日本語のメッセージは `message` に入れる
- [server/utils/aws-sdk-client.ts](server/utils/aws-sdk-client.ts) に S3Client のシングルトンインスタンスがある
  - エンドポイント: `http://localhost:4566`（Floci エミュレーター）
  - リージョン: `us-east-1`、ダミー認証情報を使用
- [server/utils/s3.ts](server/utils/s3.ts) に S3 操作のユーティリティ関数群（一覧取得、アップロード、削除など）

### 共通型定義（`shared/`）

- [shared/model/s3.ts](shared/model/s3.ts) に `S3Bucket`, `S3Object` 等の型を定義
- `#shared`・`#server` エイリアスは [package.json](package.json) の `imports` で定義している（`import type { S3Bucket } from '#shared/model/s3'`）

### 外部サービス

- **Floci**: S3 互換のローカルエミュレーター。[compose.yml](compose.yml) で管理し、`data/` ディレクトリにデータを永続化する
- アプリは `localhost:4566` を固定エンドポイントとして使用するため、開発時は必ず Docker で Floci を起動する
