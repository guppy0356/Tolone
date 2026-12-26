# Component hook / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- 入力中のタイトル（`newTitle`）を `useState` で持つ（[タイトルを入力して追加する](../list-page.md#タイトルを入力して追加する)）。サーバーには無い、この画面だけの値（ローカルの UI 状態）だからだ。
- `addTodo` を `handleSubmit` で包む（[空白は追加できない](../list-page.md#空白は追加できない)）。渡すタイトル（`newTitle`）を、この hook が `useState` で持っているからだ。`handleSubmit` は前後の空白を取り、空なら `addTodo` を呼ばない。
- 追加が終わるのを `await` で待ってから、入力欄を空にする（[追加したら入力欄が空になる](../list-page.md#追加したら入力欄が空になる)）。追加が失敗したときは次の行に進まないので、入力が残る。

## このレイヤーでやらないこと

- container hook を呼ばない。`addTodo` は引数で受け取る。呼ぶと、Component が props だけで描画できなくなる。
- この hook が持っていない値で呼べるアクションは包まない。たとえば行の削除は、props にある `todo.id` を渡すだけなので、Component が直接呼ぶ。
- `handleSubmit` を `useCallback` で包まない。`newTitle` が変わるたびに作り直しになり、渡す先も `<form>` だけだからだ。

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

補足:

- 受け取るものと返すものの型に、名前を付けている（`TodoListComponentParams` と `TodoListComponentState`）。関数の中を読まなくても、何を受け取り何を返すかが分かる。
