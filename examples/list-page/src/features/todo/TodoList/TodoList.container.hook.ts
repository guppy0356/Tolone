/**
 * Container hook: サーバーにあるデータと、それを変える操作を持つ。
 *
 * やること
 * - `useQuery` と `useMutation` を呼ぶ。呼ぶのはこのファイルだけ。
 * - 変更が終わったら、成功でも失敗でも一覧を取り直す（`onSettled`）。
 * - 返すものの型に名前を付ける。Component の props の型にもなる。
 *
 * やらないこと
 * - 入力中の値など、画面だけの状態を持たない。それは component hook が持つ。
 * - Component に `undefined` を渡さない。まだ届いていない一覧は、空の配列にする。
 */
import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { todoApi, type CreateTodoInput, type Todo } from "../../../api/Todo.api";
import { todoQueries } from "../../../api/Todo.queries";

export interface TodoListContainerState {
  todos: Todo[];
  isPending: boolean;
  addTodo: (input: CreateTodoInput) => Promise<void>;
  completeTodo: (todoId: string) => void;
}

export function useTodoListContainer(): TodoListContainerState {
  const queryClient = useQueryClient();
  const listQuery = todoQueries.list();
  const { data, isPending } = useQuery(listQuery);

  // キーは上の listQuery から読む。取得と無効化で、キーがずれない。
  const onSettled = () => queryClient.invalidateQueries({ queryKey: listQuery.queryKey });

  const { mutateAsync } = useMutation({ mutationFn: todoApi.create, onSettled });
  const { mutate: completeTodo } = useMutation({
    mutationFn: (todoId: string) => todoApi.update(todoId, { completed: true }),
    onSettled,
  });

  /** 終わるのを待てるように Promise を返す。フォームは、登録が終わってから入力欄を空にする。 */
  const addTodo = useCallback(
    async (input: CreateTodoInput) => {
      await mutateAsync(input);
    },
    [mutateAsync],
  );

  return { todos: data ?? [], isPending, addTodo, completeTodo };
}
