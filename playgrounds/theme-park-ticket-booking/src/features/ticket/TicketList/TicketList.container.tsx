import { useSearch } from "@tanstack/react-router";
import { useTicketListContainer } from "./TicketList.container.hook";
import { TicketListComponent } from "./TicketList.component";
export function TicketListContainer() {
  const search = useSearch({ from: "/tickets" });
  const {
    tickets,
    today,
    lastVisitDate,
    date,
    detail,
    listPending,
    listError,
    retryList,
    calendarPending,
    calendarError,
    retryCalendar,
    detailPending,
    detailError,
    retryDetail,
    booking,
    booked,
    bookingError,
    clearResult,
    createReservation,
  } = useTicketListContainer(search);
  return (
    <TicketListComponent
      search={search}
      tickets={tickets}
      today={today}
      lastVisitDate={lastVisitDate}
      date={date}
      detail={detail}
      listPending={listPending}
      listError={listError}
      retryList={retryList}
      calendarPending={calendarPending}
      calendarError={calendarError}
      retryCalendar={retryCalendar}
      detailPending={detailPending}
      detailError={detailError}
      retryDetail={retryDetail}
      booking={booking}
      booked={booked}
      bookingError={bookingError}
      clearResult={clearResult}
      createReservation={createReservation}
    />
  );
}
