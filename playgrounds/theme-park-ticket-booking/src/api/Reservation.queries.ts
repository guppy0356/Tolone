import { queryOptions } from "@tanstack/react-query";
import { reservationApi } from "./Reservation.api";
export const reservationQueries = {
  all: () => ["reservations"] as const,
  list: () =>
    queryOptions({
      queryKey: [...reservationQueries.all(), "list"],
      queryFn: reservationApi.listReservations,
      retry: false,
    }),
};
