/**
 * View model: サーバーのデータを、画面に出す形に変える。
 *
 * やること
 * - 受け取った Todo[] を、画面に出す順に並んだ行（TodoRow[]）にする。
 * - 行の型をここで決める。Component が描くのは Todo ではなく、この型。
 *
 * やらないこと
 * - React を使わない。結果の使い回し（useMemo）は、呼ぶ側の component hook がする。
 * - 受け取った配列を書き換えない。Queries のキャッシュにあるデータそのものだから。
 * - 変換に判断が無いなら、このファイルを作らない。Component が Todo をそのまま描く。
 */
import type { Todo } from "../../../api/Todo.api";

export interface TodoRow {
  id: string;
  title: string;
  description: string;
  isDone: boolean;
}

/** 完了したタスクを下に置く。未完了どうし、完了どうしは、届いた順のまま。 */
export function toTodoRows(todos: Todo[]): TodoRow[] {
  const rows = todos.map((todo) => ({
    id: todo.id,
    title: todo.title,
    description: todo.description,
    isDone: todo.completed,
  }));
  return [...rows.filter((row) => !row.isDone), ...rows.filter((row) => row.isDone)];
}
