---
name: cloudscape-guidelines
description: Cloudscape Design System の公式ガイドライン（パターン・コンポーネント）を読んでから UI を作る手順。app/ 配下の画面やコンポーネントを新しく作るとき、構成や文言を変えるとき、既存画面をレビューするときに使う。既存画面をなぞって作る場合も対象。
---

# Cloudscape のガイドラインを読んでから UI を作る

画面や部品を作る前に、関係するパターンとコンポーネントの公式ページを読む。既存の画面はガイドラインに沿っているとは限らないため、参考にする場合も先にガイドラインを読む。

## 1. 読むページを決める

1. llms.txt を取得し、ページの一覧と URL を確認する。URL は推測せず、ここに載っているものを使う

   ```bash
   dir=$(mktemp -d)
   curl -sf https://cloudscape.design/llms.txt -o "$dir/llms.txt"
   ```

2. 作る画面の種類から、読むパターンを選ぶ

   | 画面・操作 | 読むパターン |
   |---|---|
   | リソースの一覧 | Table view、Empty states、Loading and refreshing、Global actions |
   | リソースの詳細 | Resource details と、Details page・Details page with tabs・Details page as a hub のうち該当するもの、In-context actions |
   | 作成 | Create resource と、Single page create・Multipage create のうち該当するもの、Validation、Communicating unsaved changes |
   | 編集 | Edit resource と、Page edit・Inline edit のうち該当するもの、Validation |
   | 削除 | Delete patterns と、One-click delete・Delete with simple confirmation・Delete with additional confirmation のうち該当するもの |
   | 操作結果の通知・エラー | Feedback mechanisms、Error messages |
   | 日時の表示 | Timestamps |

   表にない画面は llms.txt の Patterns から該当するものを選ぶ。

3. import する `@cloudscape-design/components/<name>` のすべてについて、コンポーネントのページ（`https://cloudscape.design/components/<name>/index.html.md`）を読む。既存の共通部品（ResourceTable、CreatePageForm など）を使う場合は、その部品が内部で使うコンポーネントのページも読む

## 2. ページを取得して読む

- Markdown 版（`index.html.md`）を取得する。HTML 版は Usage の部分が取得できない
- 1 で作った一時ディレクトリに保存し、Read ツールでファイル全体を読む

  ```bash
  curl -sf "https://cloudscape.design/patterns/resource-management/view/table-view/index.html.md" -o "$dir/table-view.md"
  ```

- 次の部分を確認する
  - Building blocks（画面の構成要素と、それぞれに使うコンポーネント）
  - General guidelines の Do・Don't
  - Writing guidelines（見出し・ボタン・エラーなどの文言の形式）
  - Accessibility guidelines
- 文言の規則は英語で書かれているので、意図を日本語に置き換えて当てはめる。たとえば device-independent language は「クリック」「押す」ではなく「選択」と書くことを指す

## 3. 作る

- 読んだ内容に沿って画面を組み立てる。既存画面の作りとガイドラインが食い違う場合は、ガイドラインに合わせる
- 既存画面を直す必要がある食い違いを見つけた場合は、今回の作業では直さずに報告する

## 4. 報告する

作業の終わりに次の内容を伝える。

- 読んだパターンとコンポーネントのページ
- ガイドラインに従って決めた点のうち、既存画面と異なるもの
- ガイドラインから外れたまま残した点と、その理由
- 既存画面で見つけたガイドラインとの食い違い
