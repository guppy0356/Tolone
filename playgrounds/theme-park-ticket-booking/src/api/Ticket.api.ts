import { api } from "../lib/api-client";
import type { get_ListTickets, TicketList, TicketDetail, VisitDate, Id } from "../lib/api.gen";
export type {
  Ticket,
  TicketSummary,
  TicketDetail,
  TicketList,
  Slot,
  VisitDate,
  TicketType,
  TicketSort,
  Id,
  Keyword,
  LocalTime,
  Yen,
  RequestError,
  DateError,
  NotFoundError,
  get_ListTickets,
} from "../lib/api.gen";
export type TicketFilters = NonNullable<get_ListTickets["parameters"]["query"]>;
export const ticketApi = {
  listTickets: (query: TicketFilters): Promise<TicketList> => api.get("/api/tickets", { query }),
  getTicket: (ticketId: Id, date: VisitDate): Promise<TicketDetail> =>
    api.get("/api/tickets/{ticketId}", { path: { ticketId }, query: { date } }),
};
