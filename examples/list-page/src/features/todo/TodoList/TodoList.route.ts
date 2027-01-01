/**
 * Route: URL と Container を結び付ける。
 *
 * やること
 * - パスと Container を書く。`src/router.ts` に 1 行足して登録する。
 *
 * やらないこと
 * - `loader` を書かない。データを取得するのは container hook。
 * - `root.route.tsx` から、このファイルを取り込まない。向きはこのファイルから `rootRoute` へ。
 */
import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../../../root.route";
import { TodoListContainer } from "./TodoList.container";

export const todoListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: TodoListContainer,
});
