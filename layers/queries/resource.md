# Queries / リソース

いつ使うか: 一覧だけを読むリソース。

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

理由:

- 各項目は `queryOptions()` の呼び出し。キーと取得関数を 1 か所にまとめ、キーにデータの型を結び付ける。
- `list()` のキーは `["todos", "list"]` で、`all()` の `["todos"]` から始まる。詳細などのクエリを足すときも `["todos"]` から始めておけば、`all()` を指定するだけで、Todo のキャッシュすべてを無効化できる。
- 取得関数は `todoApi` の関数。このファイルは API を取り込み、API からは取り込まれない。
- `useQuery` は呼ばない。呼ぶのは各ページの container hook。
