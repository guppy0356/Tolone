# アーキテクチャ

Container + Presentational Component。このファイルがガイドのすべて。

## 全体像

```
API → Queries → Container (+ container hook) → Component (+ component hook)
```

リソースごとに共有ファイルが 2 つある。その先はページごとに Container と Component が
あり、それぞれ hook を 1 つ持つ。container hook はサーバー状態を持つ。component hook は
ローカルの UI 状態を持つ。Container 自身は何も持たない。Component の外から container
hook を呼ぶためにあり、そのおかげで Component は props だけで描画できる。

## レイヤー

データが届く順に並べている。

| レイヤー | ファイル | 役割 |
|---|---|---|
| API | `src/api/{Resource}.api.ts` | HTTP 呼び出しと、OpenAPI から生成した契約の型 |
| Queries | `src/api/{Resource}.queries.ts` | `queryOptions()` のファクトリ。クエリごとにキー、取得関数、共有オプションをまとめる |
| Container hook | `{Page}.container.hook.ts` | サーバー状態。`useQuery` と `useMutation`。ページごとに 1 つ |
| Route | `{Page}.route.ts` | ページの URL。パス、スプレッドで渡す route options、Container。Container は最後に取り付ける |
| URL schema | `{Page}.search.ts` | ページの search params の zod スキーマ。既定値は URL から取り除く。URL に状態を持つページだけ |
| Container | `{Page}.container.tsx` | container hook を呼び、URL を読み、フィールドを props として Component に渡す |
| Component | `{Page}.component.tsx` | 描画、ローディング表示、ナビゲーション。component hook を呼ぶ |
| Component hook | `{Page}.component.hook.ts` | ローカルの UI 状態、ハンドラ、メモ化した view model |
| View model | `{Page}.view-model.ts` | 契約の型を表示用の形に変える純関数。変換に判断が含まれるときだけ |
| Form schema | `{Page}.schema.ts` | zod の検証スキーマとフォーム値の型。フォームを検証するページだけ |

API と Queries は `src/api/` にあり、すべてのページで共有する。残りは
`src/features/{feature}/{Page}/` にあり、そのページが持つ。

## データの流れ

```
read    server → API → Queries → container hook → Container → Component → component hook (+ view model) → screen
write   screen → component hook (+ form schema) → container-hook action → API → server
url     Component (navigate, Link) → URL → Container (useParams, useSearch) → container hook params
```

container hook のアクションは、Container を通って props として component hook に届く。
component hook は container hook を呼ばず、Component の中でだけ呼ばれる。
