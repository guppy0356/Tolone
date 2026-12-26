# Container hook / 一覧ページ

いつ使うか: URL に状態を持たない一覧ページ。一覧を表示したまま行を追加する。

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

理由:

- サーバー状態はここだけが持つ。`useQuery` と `useMutation` を呼ぶのはこのファイル。
- キーは `listQuery.queryKey` から読む。`useQuery` と無効化が同じ定義を使うので、キーがずれない。
- 追加が終わったら、成功でも失敗でも一覧を無効化して取り直す（`onSettled`）。
- `mutateAsync` は `useMutation` の戻り値から分割代入で取り出す。`mutateAsync` の参照は変わらないので、`addTodo` の参照も変わらない。依存配列に `mutation.mutateAsync` と書くと lint が通らない。
- `todos` は `data ?? []`。最初の取得が終わるまで `data` は `undefined` で、Component には `undefined` を渡さない。
- 戻り値の型は、名前を付けた `TodoListContainerState`。Component の props の型にもなる。
