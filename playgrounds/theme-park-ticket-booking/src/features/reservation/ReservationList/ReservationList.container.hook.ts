import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ticketQueries } from "../../../api/Ticket.queries";
import { reservationQueries } from "../../../api/Reservation.queries";
import { reservationApi, type Reservation } from "../../../api/Reservation.api";
import { failureMessage } from "../../../lib/api-client";
import { refreshAtMidnight } from "../../../lib/midnight";

export interface ReservationListContainerState {
  reservations: Reservation[];
  totalAmount: number;
  today: string | null;
  listPending: boolean;
  listError: string | null;
  retryList: () => void;
  calendarPending: boolean;
  calendarError: string | null;
  retryCalendar: () => void;
  cancellingId: string | null;
  cancelled: boolean;
  cancelError: string | null;
  clearResult: () => void;
  cancelReservation: (id: string) => void;
}
export function useReservationListContainer(): ReservationListContainerState {
  const client = useQueryClient();
  const refresh = useCallback(async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ticketQueries.all() }),
      client.invalidateQueries({ queryKey: reservationQueries.all() }),
    ]);
  }, [client]);
  useEffect(() => refreshAtMidnight(refresh), [refresh]);
  const calendar = useQuery(ticketQueries.list({}));
  const list = useQuery(reservationQueries.list());
  const { mutate, isPending, isSuccess, error, reset, variables } = useMutation({
    mutationFn: reservationApi.cancelReservation,
    onSettled: refresh,
    retry: false,
  });
  return {
    reservations: list.data?.reservations ?? [],
    totalAmount: list.data?.totalAmount ?? 0,
    today: calendar.data?.today ?? null,
    listPending: list.isPending,
    listError: failureMessage(list.error),
    retryList: list.refetch,
    calendarPending: calendar.isPending,
    calendarError: failureMessage(calendar.error),
    retryCalendar: calendar.refetch,
    cancellingId: isPending ? variables : null,
    cancelled: isSuccess,
    cancelError: failureMessage(error),
    clearResult: reset,
    cancelReservation: mutate,
  };
}
