# Component / 一覧ページ

いつ使うか: URL に状態を持たない一覧ページ。追加フォームが付く。

## Good

```tsx
// src/features/todo/TodoList/TodoList.component.tsx
import { memo } from "react";
import type { Todo } from "../../../api/Todo.api";
import type { TodoListContainerState } from "./TodoList.container.hook";
import { useTodoListComponent } from "./TodoList.component.hook";

const TodoRows = memo(function TodoRows({ todos }: { todos: Todo[] }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  );
});

export function TodoListComponent({ todos, isPending, addTodo }: TodoListContainerState) {
  const { newTitle, setNewTitle, handleSubmit } = useTodoListComponent({ addTodo });

  return (
    <section>
      <h1>Todo</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <input
          aria-label="タイトル"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button type="submit">追加</button>
      </form>
      {isPending ? <p>読み込み中</p> : <TodoRows todos={todos} />}
    </section>
  );
}
```

理由:

- props の型は `TodoListContainerState` そのもの。container hook が返すフィールドをすべて使うので、型を書き直さない。
- component hook は `TodoListComponent` で呼ぶ。フォームは一覧の読み込み中も表示されたままで、入力中の値が消えない。
- 読み込み中の表示に替わるのは行だけ。見出しとフォームは最初から表示する。
- 行は `memo` した `TodoRows` に分ける。入力のたびに `TodoListComponent` は描き直されるが、`todos` が変わらない限り行は描き直されない。
