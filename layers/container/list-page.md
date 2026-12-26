# Container / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- container hook を呼び、返ってきたフィールドを props として Component に渡す（[リストと追加フォームを表示する](../list-page.md#リストと追加フォームを表示する)）。container hook を呼ぶのはこのファイルだけ。そのおかげで Component は props だけで描画できる。
- フィールドを 1 つずつ取り出して、1 つずつ props に渡す。Component に何が届くかがここに書いてある。

## このレイヤーでやらないこと

- 状態も分岐も持たない。入力中の値は component hook が、読み込み中の表示は Component が持つ。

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

補足:

- このページでは URL から何も読まない。URL が `/todos` で固定だからだ。ID や絞り込みが URL にあるページでは、Container が `useParams` や `useSearch` で読む。
