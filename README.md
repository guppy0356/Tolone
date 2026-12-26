# Tolone

1 つの React アーキテクチャ（Container + Presentational Component）を、実際に作りながら
詰めていくための pnpm monorepo。

**成果物はアプリではなくガイド（[architecture.md](./architecture.md) と [layers/](./layers)）。**
`playgrounds/` の下の playground は、どれもガイドを試すために作る小さな
アプリケーションだ。たとえば、フィルタが URL にある一覧、保存すると別の画面へ移る
フォーム、2 つのリソースを同時に読むページがある。作っている途中で手が止まった所は、
ガイドがはっきりしていなかった所だ。そこでガイドを直し、ときには決まりを取り下げる。

ここから 2 つのことが決まる。

- **どの playground もガイドより遅れている。いちばん新しいものも同じ。** どれも
  作った時点のガイドのスナップショットだ。ガイドを元に作り、playground は写さない。
- **作っている途中で見つけたガイドの抜けはガイドに書く。** コメントや注意書きには書かない。

## アーキテクチャ

```
API → Queries → Container (+ container hook) → Component (+ component hook)
```

レイヤーの表とデータの流れは [architecture.md](./architecture.md) にある。レイヤーごとの
Good サンプルは [layers/](./layers) にある。

## 構成

```
.
├── .claude/skills/           # このリポジトリの作業手順。必要なときに読み込まれる
├── AGENTS.md                 # コーディングエージェント向けの指示
├── architecture.md           # ガイド。レイヤーと、データがその間をどう流れるか
├── layers/                   # ガイド。レイヤーごとの Good サンプル
├── playgrounds/              # 実験ごとに 1 つのアプリ (todo, blog, incident-board, …)
└── scripts/new-playground.mjs
```

## セットアップ

```bash
pnpm install
```

このコマンドは npm の依存をインストールする。続いてルートの `postinstall` が MSW の
`mockServiceWorker.js` を各 playground の `public/` にコピーし、インストールされた
Playwright が必要とする Chromium を `~/Library/Caches/ms-playwright/`（または OS ごとの
キャッシュ）にダウンロードする。この Chromium はブラウザモードのテストで使う。
lockfile の変更を pull した後は、もう一度実行する。Playwright のバージョンが上がると
新しい Chromium が必要になり、インストール時に取得される。

## コマンド

```bash
pnpm --filter @tolone/<name> dev         # 開発サーバー → http://localhost:5173
pnpm --filter @tolone/<name> storybook   # story のカタログ → http://localhost:6006
pnpm --filter @tolone/<name> test        # playground 1 つ
pnpm test                                # すべての playground
pnpm --filter @tolone/<name> typecheck   # 型検査
pnpm lint <name>                         # lint
pnpm --filter @tolone/<name> build       # ビルド
pnpm preflight <name>                    # 型検査、lint、ビルドを順に実行する
pnpm new:playground <name>               # 新しい playground の雛形を作る
```

lint は oxlint で、React の hooks のルール 2 つ（`rules-of-hooks` と `exhaustive-deps`）
だけを検査する。コミット時には、コミットに含まれる playground の `.ts` と `.tsx` に
かかる。古い playground には `[mutation.mutateAsync]` を依存配列に書いた箇所が残って
いて、`pnpm lint` で `exhaustive-deps` の違反として出る。

`new:playground` は、Vite アプリ、Storybook のプロジェクト 1 つ、最初の story、
パスがまだ無い `src/openapi.yaml`、`src/lib/api-client.ts` に組み込んだ生成済みの
クライアントを書き出す。あえて用意せず、作る側に任せているものが 2 つある。Vitest の
`unit` プロジェクトと `react-hook-form` だ。

## Claude へのプロンプト例

### 新しい playground を作る

```
ブックマーク管理の playground を作成してください。

機能:
- ブックマークの一覧、追加、削除
- タグで絞り込み

`pnpm new:playground bookmark` で雛形を作り、openapi.yaml を定義して、
architecture.md と layers/ に従って実装してください。
```

## 技術スタック

- React 19 + TypeScript
- TanStack Query 5 + TanStack Router 1
- Vite + TailwindCSS v4
- MSW v3（モックのハンドラは、手書きの `typed-http` ヘルパーで契約に合わせて型を付ける）
- typed-openapi（`src/openapi.yaml` → zod スキーマと、検証付きのクライアント `src/lib/api.gen.ts`）
- vite-plugin-checker（開発サーバーでの型検査）
- oxlint（React の hooks のルール 2 つだけを検査する）
- ky（生成されたクライアントが HTTP 通信に使う）
- react-hook-form + zod（フォームの検証）
- Vitest（@storybook/addon-vitest と vitest-browser-react によるブラウザモード。jsdom は使わない）
- Storybook 11 + Playwright（見た目のカタログ。各 story は `@storybook/addon-vitest` により、Chromium での描画スモークテストとしても走る）
