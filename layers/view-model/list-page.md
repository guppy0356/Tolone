# View model / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- 契約の `Todo[]` を、画面に出す順に並んだ行（`TodoRow[]`）に変える（[完了した Todo は下に並べる](../list-page.md#完了した-todo-は下に並べる)）。未完了を先に、完了を後に置く。それぞれの中では、サーバーから届いた順を保つ。
- 純関数にする。引数だけで結果が決まるので、component hook が `useMemo` で結果を使い回せる。
- 行の型（`TodoRow`）をここで定義して公開する。Component が描画するのは、契約の `Todo` ではなくこの型。

## このレイヤーでやらないこと

- React を取り込まない。hook も状態も持たない。メモ化するのは、呼ぶ側の component hook。
- 判断が無い変換のためには作らない。フィールドをそのまま出すだけのページでは、Component が契約の型をそのまま描画する。このページで view model が要るのは、並べ替えという判断があるからだ。
- 受け取った配列を書き換えない。`todos` は Queries のキャッシュにあるデータそのものなので、新しい配列を作って返す。

## Good

```ts
// src/features/todo/TodoList/TodoList.view-model.ts
import type { Todo } from "../../../api/Todo.api";

export interface TodoRow {
  id: string;
  title: string;
  isDone: boolean;
}

export function toTodoRows(todos: Todo[]): TodoRow[] {
  const rows = todos.map((todo) => ({ id: todo.id, title: todo.title, isDone: todo.completed }));
  return [...rows.filter((row) => !row.isDone), ...rows.filter((row) => row.isDone)];
}
```

補足:

- `completed` は、契約（`src/openapi.yaml`）の `Todo` にあるフィールド。
