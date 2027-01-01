import type { HttpHandler } from "msw";
import type { Todo } from "../lib/api.gen";
import { http } from "./typed-http";

/**
 * 偽のサーバー。呼ぶたびに、渡した Todo から始まる別々のサーバーになる。
 * テストはこれを 1 つずつ作るので、ほかのテストが登録した Todo は混ざらない。
 */
export function todoHandlers(initial: Todo[]): HttpHandler[] {
  let todos = initial;
  return [
    http.get("/api/todos", ({ response }) => response(200).json(todos)),
    http.post("/api/todos", async ({ request, response }) => {
      const todo: Todo = { ...(await request.json()), id: crypto.randomUUID(), completed: false };
      todos = [...todos, todo];
      return response(201).json(todo);
    }),
    http.patch("/api/todos/{todoId}", async ({ params, request, response }) => {
      const current = todos.find((todo) => todo.id === params.todoId);
      if (!current) return response(404).json({ message: "その Todo はありません" });
      const updated: Todo = { ...current, ...(await request.json()) };
      todos = todos.map((todo) => (todo.id === updated.id ? updated : todo));
      return response(200).json(updated);
    }),
  ];
}

export const handlers = todoHandlers([
  { id: "1", title: "牛乳を買う", description: "", completed: true },
  { id: "2", title: "歯医者を予約する", description: "午前中に電話する", completed: false },
  {
    id: "3",
    title: "引っ越しの見積もりを 3 社から取って、いちばん安い会社に日程の候補を 2 つ伝える",
    description: "",
    completed: false,
  },
]);
