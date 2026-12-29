import { useReservationListContainer } from "./ReservationList.container.hook";
import { ReservationListComponent } from "./ReservationList.component";
export function ReservationListContainer() {
  const {
    reservations,
    totalAmount,
    today,
    listPending,
    listError,
    retryList,
    calendarPending,
    calendarError,
    retryCalendar,
    cancellingId,
    cancelled,
    cancelError,
    clearResult,
    cancelReservation,
  } = useReservationListContainer();
  return (
    <ReservationListComponent
      reservations={reservations}
      totalAmount={totalAmount}
      today={today}
      listPending={listPending}
      listError={listError}
      retryList={retryList}
      calendarPending={calendarPending}
      calendarError={calendarError}
      retryCalendar={retryCalendar}
      cancellingId={cancellingId}
      cancelled={cancelled}
      cancelError={cancelError}
      clearResult={clearResult}
      cancelReservation={cancelReservation}
    />
  );
}
