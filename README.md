# AWS Emulator Console

AWSエミュレーターをブラウザで操作する UI アプリケーション。

## 技術スタック

- [React 19](https://react.dev/) + [React Router 8](https://reactrouter.com/)
- [Cloudscape Design System](https://cloudscape.design/)
- [Vite](https://vite.dev/) + [Nitro 3](https://nitro.build/)（`nitro/vite` プラグインでフロントエンドと API を 1 つの開発サーバーで動かす）

## セットアップ

依存関係をインストールする。

```bash
npm install
```

AWSエミュレーターを起動する。`localhost:4566` で待ち受ける。

```bash
docker compose up -d
```

## 開発サーバー

`http://localhost:3000` で開発サーバーを起動する。

```bash
npm run dev
```

## その他のコマンド

```bash
# Lint
npm run lint

# 型チェック
npm run typecheck

# プロダクションビルド
npm run build

# プロダクションプレビュー
npm run preview
```

## ディレクトリ構成

| ディレクトリ | 役割 |
|---|---|
| [app/](app/) | フロントエンド（React コンポーネント、ページ） |
| [server/](server/) | バックエンド（Nitro サーバールート、API） |
| [shared/](shared/) | クライアント・サーバー共通の型定義 |
