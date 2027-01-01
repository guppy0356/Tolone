/**
 * Component: 画面を描く。
 *
 * やること
 * - props と、component hook が返すものだけで描く。だから story では、props を渡すだけで状態を作れる。
 * - 読み込み中の表示に替えるのは、届いたデータを使う部分だけにする。
 * - 描いている行の値だけで呼べる操作は、props から直接呼ぶ。
 *
 * やらないこと
 * - container hook を呼ばない。
 * - 並べ替えも検証もしない。順番は view model が、検証は form schema が決める。
 */
import type { TodoListContainerState } from "./TodoList.container.hook";
import { useTodoListComponent } from "./TodoList.component.hook";

export function TodoListComponent({
  todos,
  isPending,
  addTodo,
  completeTodo,
}: TodoListContainerState) {
  const { rows, register, handleSubmit, titleError } = useTodoListComponent({ todos, addTodo });

  return (
    <section className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">やることリスト</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-sm font-medium">
          タイトル
          <input
            className="mt-1 block w-full rounded border border-gray-400 px-3 py-2 text-base font-normal"
            {...register("title")}
          />
        </label>
        {titleError && (
          <p role="alert" className="text-sm text-red-700">
            {titleError}
          </p>
        )}
        <label className="block text-sm font-medium">
          内容
          <textarea
            rows={2}
            className="mt-1 block w-full rounded border border-gray-400 px-3 py-2 text-base font-normal"
            {...register("description")}
          />
        </label>
        <button type="submit" className="rounded bg-blue-700 px-4 py-2 text-white">
          登録
        </button>
      </form>

      {isPending ? (
        <p>読み込み中</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start gap-3 py-3">
              {/* min-w-0 が無いと、長いタイトルが行を押し広げて、truncate が効かない。 */}
              <div className="min-w-0 flex-1">
                <p className="truncate" title={row.title}>
                  {row.isDone ? <s>{row.title}</s> : row.title}
                </p>
                <p className="text-sm break-words whitespace-pre-wrap text-gray-600">
                  {row.description}
                </p>
              </div>
              {!row.isDone && (
                <button
                  type="button"
                  aria-label={`「${row.title}」を完了にする`}
                  onClick={() => completeTodo(row.id)}
                  className="shrink-0 rounded border border-gray-400 px-3 py-1 text-sm"
                >
                  完了
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
