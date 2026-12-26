# Container hook / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- Todo の一覧を `useQuery` で取得して返す（[リストと追加フォームを表示する](../list-page.md#リストと追加フォームを表示する)）。サーバー状態はここだけが持つ。`useQuery` と `useMutation` を呼ぶのはこのファイル。
- Todo を追加するアクション（`addTodo`）を `useMutation` で作って返す（[タイトルを入力して追加する](../list-page.md#タイトルを入力して追加する)）。
- 追加が終わったら、成功でも失敗でも一覧を無効化して取り直す（`onSettled`）。
- まだデータが 1 度も届いていない間は、`isPending` を `true` で返す（[読み込み中もフォームは使える](../list-page.md#読み込み中もフォームは使える)）。

## このレイヤーでやらないこと

- Component に `undefined` を渡さない。最初の取得が終わるまで `data` は `undefined` なので、`todos` は `data ?? []` にする。

## Good

```ts
// src/features/todo/TodoList/TodoList.container.hook.ts
import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { todoApi, type CreateTodoInput, type Todo } from "../../../api/Todo.api";
import { todoQueries } from "../../../api/Todo.queries";

export interface TodoListContainerState {
  todos: Todo[];
  isPending: boolean;
  addTodo: (input: CreateTodoInput) => Promise<void>;
}

export function useTodoListContainer(): TodoListContainerState {
  const queryClient = useQueryClient();
  const listQuery = todoQueries.list();
  const { data, isPending } = useQuery(listQuery);

  const { mutateAsync } = useMutation({
    mutationFn: (input: CreateTodoInput) => todoApi.create(input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: listQuery.queryKey }),
  });

  const addTodo = useCallback(
    async (input: CreateTodoInput) => {
      await mutateAsync(input);
    },
    [mutateAsync],
  );

  return { todos: data ?? [], isPending, addTodo };
}
```

補足:

- キーは `listQuery.queryKey` から読む。`useQuery` と無効化が同じ定義を使うので、キーがずれない。
- `mutateAsync` は `useMutation` の戻り値から分割代入で取り出す。`mutateAsync` の参照は変わらないので、`addTodo` の参照も変わらない。依存配列に `mutation.mutateAsync` と書くと lint が通らない。
- 戻り値の型は、名前を付けた `TodoListContainerState`。Component の props の型にもなる。
