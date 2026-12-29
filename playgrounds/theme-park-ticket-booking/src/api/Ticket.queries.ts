import { queryOptions, skipToken } from "@tanstack/react-query";
import { ticketApi, type TicketFilters } from "./Ticket.api";
export const ticketQueries = {
  all: () => ["tickets"] as const,
  list: (filters: TicketFilters) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), "list", filters],
      queryFn: () => ticketApi.listTickets(filters),
      retry: false,
    }),
  detail: (id: string | null, date: string | null) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), "detail", id, date],
      queryFn: id && date ? () => ticketApi.getTicket(id, date) : skipToken,
      retry: false,
    }),
};
