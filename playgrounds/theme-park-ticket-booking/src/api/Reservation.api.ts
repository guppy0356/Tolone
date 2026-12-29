import { api } from "../lib/api-client";
import type {
  Reservation,
  ReservationInput,
  ReservationList,
  Cancellation,
  Id,
} from "../lib/api.gen";
export type {
  Reservation,
  ReservationInput,
  ReservationList,
  Cancellation,
  RequestError,
  MediaTypeError,
  BookingValidationError,
  ConflictError,
  CancellationError,
  NotFoundError,
} from "../lib/api.gen";
export const reservationApi = {
  listReservations: (): Promise<ReservationList> => api.get("/api/reservations"),
  createReservation: (body: ReservationInput): Promise<Reservation> =>
    api.post("/api/reservations", { body }),
  cancelReservation: (reservationId: Id): Promise<Cancellation> =>
    api.delete("/api/reservations/{reservationId}", { path: { reservationId } }),
};
