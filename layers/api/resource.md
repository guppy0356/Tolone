# API / リソース

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- Todo の一覧を取得する関数（`getAll`）を持つ（[リストと追加フォームを表示する](../list-page.md#リストと追加フォームを表示する)）。
- Todo を追加する関数（`create`）を持つ（[タイトルを入力して追加する](../list-page.md#タイトルを入力して追加する)）。
- すべての呼び出しを `src/lib/api-client` の `api` に通す。`api` は成功したレスポンスを契約に照らして検証するので、関数はデータをそのまま返す。
- 型は `src/lib/api.gen` から取り込み、同じ名前で再エクスポートする。生成されたモジュールを取り込むのはこのファイルだけで、ほかのファイルは `Todo.api` から型を受け取る。

## このレイヤーでやらないこと

- React もクエリキーも持たない。関数だけのオブジェクトにする。キーは Queries が持つ。

## Good

```ts
// src/api/Todo.api.ts
import { api } from "../lib/api-client";
import type { CreateTodoInput, Todo } from "../lib/api.gen";

export type { CreateTodoInput, Todo };

export const todoApi = {
  getAll: (): Promise<Todo[]> => api.get("/api/todos"),
  create: (input: CreateTodoInput): Promise<Todo> => api.post("/api/todos", { body: input }),
};
```

補足:

- パスは契約（`src/openapi.yaml`）に書いた文字列そのまま。
