import { createRouter } from "@tanstack/react-router";
import { rootRoute } from "./root.route";
import { todoListRoute } from "./features/todo/TodoList/TodoList.route";

const routeTree = rootRoute.addChildren([todoListRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
