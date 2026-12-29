import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../../../root.route";
import { ReservationListContainer } from "./ReservationList.container";
export const reservationListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reservations",
  component: ReservationListContainer,
});
