# Component / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- Todo のリストと追加フォームを描画する（[リストと追加フォームを表示する](../list-page.md#リストと追加フォームを表示する)）。
- component hook は、Container が描画するコンポーネント（`TodoListComponent`）で呼ぶ。入力中の値は、この hook が持つ。
- `todos` は component hook に渡し、返ってきた行（`rows`）を描画する（[完了した Todo は下に並べる](../list-page.md#完了した-todo-は下に並べる)）。順番は view model が決めているので、届いた順に描く。完了した行（`isDone`）には取り消し線を引く。
- `addTodo` は component hook に渡す（[タイトルを入力して追加する](../list-page.md#タイトルを入力して追加する)）。渡すタイトルを、component hook のフォームが持っているからだ。
- 入力欄は `register("title")` でフォームにつなぐ。`<form>` の `onSubmit` には `handleSubmit` をそのまま渡す。`preventDefault` は `handleSubmit` が呼ぶ。
- `titleError` があるときだけ、メッセージを描画する（[空白のときはメッセージを出す](../list-page.md#空白のときはメッセージを出す)）。`role="alert"` を付けるので、スクリーンリーダーにも読み上げられる。
- `isPending` が `true` の間は、行の代わりに「読み込み中」を表示する（[読み込み中もフォームは使える](../list-page.md#読み込み中もフォームは使える)）。コンポーネント全体を読み込み中にする必要はない。切り替えるのは、取得したデータを使う部分だけにする。

## このレイヤーでやらないこと

- component hook が持つ入力中の値を使わずに呼べるアクションは、component hook に渡さない。たとえば行の削除は、描いている行の `row.id` を渡すだけなので、Component が直接呼ぶ。
- 行を `memo` で包まない。react-hook-form は入力中の値を state に置かないので、入力欄に 1 文字打っても `TodoListComponent` は描き直されない。描き直されるのは、メッセージが出るときや消えるとき。

## Good

```tsx
// src/features/todo/TodoList/TodoList.component.tsx
import type { TodoListContainerState } from "./TodoList.container.hook";
import { useTodoListComponent } from "./TodoList.component.hook";

export function TodoListComponent({ todos, isPending, addTodo }: TodoListContainerState) {
  const { rows, register, handleSubmit, titleError } = useTodoListComponent({ todos, addTodo });

  return (
    <section>
      <h1>Todo</h1>
      <form onSubmit={handleSubmit}>
        <input aria-label="タイトル" {...register("title")} />
        <button type="submit">追加</button>
        {titleError && <p role="alert">{titleError}</p>}
      </form>
      {isPending ? (
        <p>読み込み中</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li key={row.id}>{row.isDone ? <s>{row.title}</s> : row.title}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

補足:

- props の型は `TodoListContainerState` そのもの。container hook が返すフィールドをすべて使うので、型を書き直さない。
