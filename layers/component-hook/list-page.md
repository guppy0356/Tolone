# Component hook / 一覧ページ

いつ使うか: 一覧ページに入力欄が 1 つあり、空かどうかを確かめるだけで足りるとき。

## Good

```ts
// src/features/todo/TodoList/TodoList.component.hook.ts
import { useState } from "react";
import type { CreateTodoInput } from "../../../api/Todo.api";

export interface TodoListComponentParams {
  addTodo: (input: CreateTodoInput) => Promise<void>;
}

export interface TodoListComponentState {
  newTitle: string;
  setNewTitle: (value: string) => void;
  handleSubmit: () => Promise<void>;
}

export function useTodoListComponent({ addTodo }: TodoListComponentParams): TodoListComponentState {
  const [newTitle, setNewTitle] = useState("");

  const handleSubmit = async () => {
    const title = newTitle.trim();
    if (!title) return;
    await addTodo({ title });
    setNewTitle("");
  };

  return { newTitle, setNewTitle, handleSubmit };
}
```

理由:

- 入力中の値（`newTitle`）は、この hook が `useState` で持つ。サーバーには無い、この画面だけの値（ローカルの UI 状態）だからだ。
- `addTodo` は引数で受け取る。この hook は container hook を呼ばない。そのおかげで、Component は props だけで描画できる。
- `handleSubmit` が、入力中の値を `addTodo` に渡す形（`CreateTodoInput`）に変える。前後の空白を取り、空なら送らない。
- `await` で追加が終わるのを待ってから、入力欄を空にする。追加が失敗したときは次の行に進まないので、入力が残る。
- 受け取るものと返すものの型に、名前を付ける（`TodoListComponentParams` と `TodoListComponentState`）。関数の中を読まなくても、何を受け取り何を返すかが分かる。
