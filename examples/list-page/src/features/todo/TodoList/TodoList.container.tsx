/**
 * Container: container hook と Component をつなぐ。
 *
 * やること
 * - container hook を呼ぶ。呼ぶのはこのファイルだけなので、Component は props だけで描ける。
 * - 返ってきたものを 1 つずつ props に渡す。Component に何が届くかが、ここを見れば分かる。
 * - URL に ID や絞り込みがあるページでは、`useParams` や `useSearch` をここで読む。
 *
 * やらないこと
 * - 状態も分岐も持たない。入力中の値は component hook が、読み込み中の表示は Component が持つ。
 */
import { useTodoListContainer } from "./TodoList.container.hook";
import { TodoListComponent } from "./TodoList.component";

export function TodoListContainer() {
  const { todos, isPending, addTodo, completeTodo } = useTodoListContainer();
  return (
    <TodoListComponent
      todos={todos}
      isPending={isPending}
      addTodo={addTodo}
      completeTodo={completeTodo}
    />
  );
}
