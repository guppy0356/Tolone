# Component hook / 一覧ページ

いつ使うか: 一覧ページに、検証スキーマの要らない入力欄が 1 つあるとき。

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

- 入力中の値（`newTitle`）はローカルの UI 状態なので、ここで `useState` に持つ。
- `addTodo` は引数で受け取る。container hook を呼ばないので、この hook を呼ぶ Component は props だけで描画できる。
- `handleSubmit` が入力を `CreateTodoInput` に変える。前後の空白を取り、空なら何もしない。
- 追加が成功してから入力欄を空にする。失敗したときは入力が残る。
- 戻り値の型は、名前を付けた `TodoListComponentState`。
