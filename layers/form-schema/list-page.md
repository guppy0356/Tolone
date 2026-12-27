# Form schema / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- 追加フォームの検証スキーマ（`todoListFormSchema`）を zod で定義する（[空白は追加できない](../list-page.md#空白は追加できない)）。`trim()` で前後の空白を取り、`min(1)` で空を弾く。空白だけのタイトルは、空白を取ると空になるので弾かれる。
- 空で弾いたときのメッセージを、`min` の第 2 引数に書く（[空白のときはメッセージを出す](../list-page.md#空白のときはメッセージを出す)）。文言を持つのはスキーマで、表示するのは Component。
- フォーム値の型（`TodoListFormValues`）を `z.infer` でスキーマから作る。スキーマと型がずれない。

## このレイヤーでやらないこと

- `src/lib/api.gen` のスキーマを取り込まない。生成されたモジュールを取り込むのは `Todo.api` だけ。空白を取る、空を弾くといったフォームの決まりは契約に無いので、ここに書く。
- React も react-hook-form も取り込まない。スキーマを `useForm` に渡すのは component hook。

## Good

```ts
// src/features/todo/TodoList/TodoList.schema.ts
import { z } from "zod";

export const todoListFormSchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください"),
});

export type TodoListFormValues = z.infer<typeof todoListFormSchema>;
```
