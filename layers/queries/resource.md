# Queries / リソース

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- 一覧のクエリ（`list()`）を定義する（[リストと追加フォームを表示する](../list-page.md#リストと追加フォームを表示する)）。各項目は `queryOptions()` の呼び出し。キーと取得関数を 1 か所にまとめ、キーにデータの型を結び付ける。
- `list()` のキーは `["todos", "list"]` で、`all()` の `["todos"]` から始まる。詳細などのクエリを足すときも `["todos"]` から始めておけば、`all()` を指定するだけで、Todo のキャッシュすべてを無効化できる。
- 取得関数は `todoApi` の関数。このファイルは API を取り込み、API からは取り込まれない。

## このレイヤーでやらないこと

- `useQuery` は呼ばない。呼ぶのは各ページの container hook。

## Good

```ts
// src/api/Todo.queries.ts
import { queryOptions } from "@tanstack/react-query";
import { todoApi } from "./Todo.api";

export const todoQueries = {
  all: () => ["todos"] as const,
  list: () =>
    queryOptions({
      queryKey: [...todoQueries.all(), "list"],
      queryFn: todoApi.getAll,
    }),
};
```
