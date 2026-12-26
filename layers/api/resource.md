# API / リソース

いつ使うか: 一覧の取得と追加だけがあるリソース。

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

理由:

- すべての呼び出しが `src/lib/api-client` の `api` を通る。`api` は成功したレスポンスを契約に照らして検証するので、関数はデータをそのまま返す。
- 型は `src/lib/api.gen` から取り込み、同じ名前で再エクスポートする。生成されたモジュールを取り込むのはこのファイルだけで、ほかのファイルは `Todo.api` から型を受け取る。
- パスは契約（`src/openapi.yaml`）に書いた文字列そのまま。
- React もクエリキーも持たない、関数だけのオブジェクト。キーは Queries が持つ。
