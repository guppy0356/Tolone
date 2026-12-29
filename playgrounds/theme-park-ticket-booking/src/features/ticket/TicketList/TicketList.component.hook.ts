import { useEffect, useMemo, type BaseSyntheticEvent } from "react";
import { useForm, useWatch, type UseFormRegister, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  filterSchema,
  bookingSchema,
  type FilterValues,
  type BookingValues,
} from "./TicketList.schema";
import type { TicketSearch } from "./TicketList.search";
import type { TicketListContainerState } from "./TicketList.container.hook";
import { estimate, toSlots, type SlotRow } from "./TicketList.view-model";
type Params = Pick<
  TicketListContainerState,
  "today" | "lastVisitDate" | "detail" | "createReservation" | "clearResult"
> & {
  search: TicketSearch;
  apply: (search: TicketSearch) => void;
};
type Submit = (event?: BaseSyntheticEvent) => Promise<void>;
interface State {
  filter: UseFormRegister<FilterValues>;
  searchErrors: FieldErrors<FilterValues>;
  searchTickets: Submit;
  clear: () => void;
  book: UseFormRegister<BookingValues>;
  bookingErrors: FieldErrors<BookingValues>;
  reserve: Submit;
  slots: SlotRow[];
  amount: number;
}
function initial(search: TicketSearch, today: string | null): FilterValues {
  return {
    q: search.q ?? "",
    type: search.type ?? "",
    date: search.date ?? today ?? "",
    sort: search.sort ?? "priceAsc",
    maxAdultPrice: search.maxAdultPrice?.toString() ?? "",
  };
}
export function useTicketListComponent({
  today,
  lastVisitDate,
  detail,
  search,
  apply,
  createReservation,
  clearResult,
}: Params): State {
  const {
    register: filter,
    handleSubmit: validateSearch,
    reset: resetSearch,
    formState: { errors: searchErrors },
  } = useForm<FilterValues>({
    resolver: zodResolver(filterSchema(today, lastVisitDate)),
    values: initial(search, today),
  });
  const searchTickets = validateSearch(({ q, type, date, sort, maxAdultPrice }) =>
    apply({
      q: q || undefined,
      type: type || undefined,
      date: !search.date && date === today ? undefined : date,
      sort: sort === "priceAsc" ? undefined : sort,
      maxAdultPrice: maxAdultPrice === "" ? undefined : Number(maxAdultPrice),
    }),
  );
  function clear() {
    resetSearch(initial({}, today));
    apply({});
  }
  const {
    register: book,
    handleSubmit: validateBooking,
    reset,
    control,
    formState: { errors: bookingErrors },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { startTime: "", adults: 1, children: 0 },
  });
  const [adults, children] = useWatch({ control, name: ["adults", "children"] });
  const slots = useMemo(() => toSlots(detail), [detail]);
  const amount = useMemo(() => estimate(detail, adults, children), [detail, adults, children]);
  useEffect(() => {
    reset();
    clearResult();
  }, [detail?.id, detail?.date, reset, clearResult]);
  const reserve = validateBooking(async (values) => {
    if (!detail) return;
    try {
      await createReservation({ ticketId: detail.id, date: detail.date, ...values });
    } catch {
      return;
    } // The mutation exposes the error and preserves the entered party.
    reset();
  });
  return {
    filter,
    searchErrors,
    searchTickets,
    clear,
    book,
    bookingErrors,
    reserve,
    slots,
    amount,
  };
}
