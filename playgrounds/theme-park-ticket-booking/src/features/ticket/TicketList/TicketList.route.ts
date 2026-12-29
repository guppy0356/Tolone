import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../../../root.route";
import { TicketListContainer } from "./TicketList.container";
import { searchOptions } from "./TicketList.search";
export const ticketListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tickets",
  ...searchOptions,
  component: TicketListContainer,
});
