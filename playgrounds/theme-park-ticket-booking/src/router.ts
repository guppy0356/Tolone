import { reservationListRoute } from "./features/reservation/ReservationList/ReservationList.route";
import { ticketListRoute } from "./features/ticket/TicketList/TicketList.route";
import { createRouter } from "@tanstack/react-router";
import { rootRoute, indexRoute } from "./root.route";

const routeTree = rootRoute.addChildren([indexRoute, ticketListRoute, reservationListRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
