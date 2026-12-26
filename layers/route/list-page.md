# Route / 一覧ページ

仕様: [一覧ページ](../list-page.md)

## このレイヤーでやること

- `/todos` というパスと Container を結び付ける。ファイルの中身はパスと Container だけ。
- `src/router.ts` に 1 行足して登録する。ページごとに 1 行。

## このレイヤーでやらないこと

- `loader` は書かない。データを取得するのは container hook。
- `root.route.tsx` からこのファイルは取り込まない。このファイルが、`getParentRoute` のために `rootRoute` を取り込む。

## Good

```ts
// src/features/todo/TodoList/TodoList.route.ts
import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../../../root.route";
import { TodoListContainer } from "./TodoList.container";

export const todoListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/todos",
  component: TodoListContainer,
});
```

```ts
// src/router.ts
import { createRouter } from "@tanstack/react-router";
import { rootRoute, indexRoute } from "./root.route";
import { todoListRoute } from "./features/todo/TodoList/TodoList.route";

const routeTree = rootRoute.addChildren([indexRoute, todoListRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
```

補足:

- search params が無いので、スプレッドで渡す route options は無い。
