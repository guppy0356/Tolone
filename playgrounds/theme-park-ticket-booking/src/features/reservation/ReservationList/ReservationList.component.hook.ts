import { useMemo } from "react";
import type { Reservation } from "../../../api/Reservation.api";
import { toRows, type ReservationRow } from "./ReservationList.view-model";
export function useReservationListComponent(
  reservations: Reservation[],
  today: string | null,
): ReservationRow[] {
  return useMemo(() => toRows(reservations, today), [reservations, today]);
}
