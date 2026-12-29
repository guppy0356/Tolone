import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ticketQueries } from "../../../api/Ticket.queries";
import { reservationQueries } from "../../../api/Reservation.queries";
import { reservationApi, type ReservationInput } from "../../../api/Reservation.api";
import type { TicketDetail, TicketSummary } from "../../../api/Ticket.api";
import { failureMessage } from "../../../lib/api-client";
import { refreshAtMidnight } from "../../../lib/midnight";
import type { TicketSearch } from "./TicketList.search";

export interface TicketListContainerState {
  tickets: TicketSummary[];
  today: string | null;
  lastVisitDate: string | null;
  date: string | null;
  detail: TicketDetail | null;
  listPending: boolean;
  listError: string | null;
  retryList: () => void;
  calendarPending: boolean;
  calendarError: string | null;
  retryCalendar: () => void;
  detailPending: boolean;
  detailError: string | null;
  retryDetail: () => void;
  booking: boolean;
  booked: boolean;
  bookingError: string | null;
  clearResult: () => void;
  createReservation: (input: ReservationInput) => Promise<void>;
}
export function useTicketListContainer({
  ticketId,
  sort,
  ...filters
}: TicketSearch): TicketListContainerState {
  const client = useQueryClient();
  const refresh = useCallback(async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ticketQueries.all() }),
      client.invalidateQueries({ queryKey: reservationQueries.all() }),
    ]);
  }, [client]);
  useEffect(() => refreshAtMidnight(refresh), [refresh]);
  const calendar = useQuery(ticketQueries.list({}));
  const list = useQuery(
    ticketQueries.list(sort && sort !== "priceAsc" ? { ...filters, sort } : filters),
  );
  const date = list.data?.date ?? null;
  const detail = useQuery(ticketQueries.detail(ticketId ?? null, date));
  const { mutateAsync, isPending, isSuccess, error, reset, variables } = useMutation({
    mutationFn: reservationApi.createReservation,
    onSettled: refresh,
    retry: false,
  });
  const createReservation = useCallback(
    async (input: ReservationInput) => {
      await mutateAsync(input);
    },
    [mutateAsync],
  );
  const current = variables?.ticketId === ticketId && variables?.date === date;
  return {
    tickets: list.data?.tickets ?? [],
    today: calendar.data?.today ?? null,
    lastVisitDate: calendar.data?.lastVisitDate ?? null,
    date,
    listPending: list.isPending,
    listError: failureMessage(list.error),
    retryList: list.refetch,
    calendarPending: calendar.isPending,
    calendarError: failureMessage(calendar.error),
    retryCalendar: calendar.refetch,
    detail: detail.data ?? null,
    detailPending: Boolean(ticketId && date && detail.isPending),
    detailError: failureMessage(detail.error),
    retryDetail: detail.refetch,
    booking: isPending,
    booked: current && isSuccess,
    bookingError: current ? failureMessage(error) : null,
    clearResult: reset,
    createReservation,
  };
}
