/**
 * API: サーバーの呼び出しと、契約の型を持つ。
 *
 * やること
 * - リソースごとに、呼び出しの関数を 1 つのオブジェクトにまとめる。
 * - すべて `api` に通す。成功した応答は `api` が契約と照らすので、関数はそのまま返す。
 * - 型を生成されたモジュールから取り込み、同じ名前で出し直す。画面のコードは、型をここから受け取る。
 *
 * やらないこと
 * - React もクエリキーも持たない。キーは Queries が持つ。
 */
import { api } from "../lib/api-client";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "../lib/api.gen";

export type { CreateTodoInput, Todo, UpdateTodoInput };

export const todoApi = {
  getAll: (): Promise<Todo[]> => api.get("/api/todos"),
  create: (input: CreateTodoInput): Promise<Todo> => api.post("/api/todos", { body: input }),
  update: (todoId: string, input: UpdateTodoInput): Promise<Todo> =>
    api.patch("/api/todos/{todoId}", { path: { todoId }, body: input }),
};
