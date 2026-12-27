# Component hook / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- 表示する行（`rows`）を、view model の `toTodoRows` で `todos` から作る（[完了した Todo は下に並べる](../list-page.md#完了した-todo-は下に並べる)）。`useMemo` で包むので、`todos` が変わらない限り作り直さない。
- 入力中のタイトルを、react-hook-form の `useForm` で持つ（[タイトルを入力して追加する](../list-page.md#タイトルを入力して追加する)）。サーバーには無い、この画面だけの値（ローカルの UI 状態）だからだ。
- form schema を `zodResolver` で `useForm` に渡す（[空白は追加できない](../list-page.md#空白は追加できない)）。検証を通らなければ、`validate` に渡した関数は呼ばれず、`addTodo` も呼ばれない。
- 検証のメッセージ（`titleError`）を、`formState.errors` から取り出して返す（[空白のときはメッセージを出す](../list-page.md#空白のときはメッセージを出す)）。文言はスキーマに書いたもの。検証を通ると `undefined` になる。
- `addTodo` を `handleSubmit` で包む。渡すタイトルを、この hook のフォームが持っているからだ。届く `title` は、スキーマが前後の空白を取った後の値。
- 追加が終わるのを `await` で待ってから、`reset()` で入力欄を空にする（[追加したら入力欄が空になる](../list-page.md#追加したら入力欄が空になる)）。追加が失敗したときは次の行に進まないので、入力が残る。

## このレイヤーでやらないこと

- container hook を呼ばない。`todos` と `addTodo` は引数で受け取る。呼ぶと、Component が props だけで描画できなくなる。
- 並べ替えも検証もここに書かない。順番を決めるのは view model で、空白を取って空を弾くのは form schema。
- この hook が持つ入力中の値を使わずに呼べるアクションは包まない。たとえば行の削除は、描いている行の `row.id` を渡すだけなので、Component が直接呼ぶ。
- `handleSubmit` を `useCallback` で包まない。渡す先が `<form>` だけだからだ。

## Good

```ts
// src/features/todo/TodoList/TodoList.component.hook.ts
import { useMemo, type BaseSyntheticEvent } from "react";
import { useForm, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateTodoInput, Todo } from "../../../api/Todo.api";
import { todoListFormSchema, type TodoListFormValues } from "./TodoList.schema";
import { toTodoRows, type TodoRow } from "./TodoList.view-model";

export interface TodoListComponentParams {
  todos: Todo[];
  addTodo: (input: CreateTodoInput) => Promise<void>;
}

export interface TodoListComponentState {
  rows: TodoRow[];
  register: UseFormRegister<TodoListFormValues>;
  handleSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  titleError?: string;
}

export function useTodoListComponent({
  todos,
  addTodo,
}: TodoListComponentParams): TodoListComponentState {
  const rows = useMemo(() => toTodoRows(todos), [todos]);

  const {
    register,
    handleSubmit: validate,
    reset,
    formState: { errors },
  } = useForm<TodoListFormValues>({
    resolver: zodResolver(todoListFormSchema),
    defaultValues: { title: "" },
  });

  const handleSubmit = validate(async ({ title }) => {
    await addTodo({ title });
    reset();
  });

  return { rows, register, handleSubmit, titleError: errors.title?.message };
}
```

補足:

- 受け取るものと返すものの型に、名前を付けている（`TodoListComponentParams` と `TodoListComponentState`）。関数の中を読まなくても、何を受け取り何を返すかが分かる。
- `useForm` の `handleSubmit` は、`validate` という名前で受け取る。この hook が返す `handleSubmit` と名前が重なるからだ。
- `react-hook-form` と `@hookform/resolvers` は雛形に入っていない。playground の `package.json` に `catalog:` で足す。
