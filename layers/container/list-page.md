# Container / 一覧ページ

いつ使うか: URL がパスだけのページ。

## Good

```tsx
// src/features/todo/TodoList/TodoList.container.tsx
import { useTodoListContainer } from "./TodoList.container.hook";
import { TodoListComponent } from "./TodoList.component";

export function TodoListContainer() {
  const { todos, isPending, addTodo } = useTodoListContainer();
  return <TodoListComponent todos={todos} isPending={isPending} addTodo={addTodo} />;
}
```

理由:

- container hook を呼ぶのはこのファイルだけ。そのおかげで Component は props だけで描画できる。
- フィールドを 1 つずつ取り出して、1 つずつ props に渡す。Component に何が届くかがここに書いてある。
- 状態も分岐も持たない。入力中の値は component hook が、読み込み中の表示は Component が持つ。
- このページでは URL から何も読まない。URL が `/todos` で固定だからだ。ID や絞り込みが URL にあるページでは、Container が `useParams` や `useSearch` で読む。
