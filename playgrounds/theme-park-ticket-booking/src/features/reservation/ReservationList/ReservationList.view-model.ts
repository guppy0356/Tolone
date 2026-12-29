import type { Reservation } from "../../../api/Reservation.api";
export type ReservationRow = Reservation & { reason: string | null };
export function toRows(reservations: Reservation[], today: string | null): ReservationRow[] {
  return reservations.map((row) => ({
    ...row,
    cancellable: row.cancellable && today !== null && row.date > today,
    reason:
      today === null
        ? null
        : row.date === today
          ? "当日の予約は取り消せません"
          : row.date < today
            ? "利用日を過ぎた予約は取り消せません"
            : null,
  }));
}
