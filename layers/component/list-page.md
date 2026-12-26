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
- component hook は、Container が描画するコンポーネント（`TodoListComponent`）で呼ぶ。入力中の値は、この hook が持つ。
- `addTodo` は component hook に渡す。入力中の値（`newTitle`）と組み合わせて使うからだ。画面の状態と組み合わせないアクションは、hook に渡さず、Component が直接呼ぶ。
- `isPending` が `true` の間は、行の代わりに「読み込み中」を表示する。コンポーネント全体を読み込み中にする必要はない。切り替えるのは、取得したデータを使う部分だけにする。
- 行は `TodoRows` に分けて `memo` で包む。入力欄に 1 文字打つたびに `TodoListComponent` は描き直されるが、`todos` が変わらない限り、`memo` が行の描き直しを飛ばす。
