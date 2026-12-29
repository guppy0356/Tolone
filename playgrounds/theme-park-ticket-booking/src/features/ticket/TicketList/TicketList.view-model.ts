import type { Slot, TicketDetail } from "../../../api/Ticket.api";
export type SlotRow = Slot & { label: string; disabled: boolean };
export function toSlots(detail: TicketDetail | null): SlotRow[] {
  return (detail?.slots ?? []).map((slot) => ({
    ...slot,
    label: slot.status === "soldOut" ? "売り切れ" : slot.status === "low" ? "残りわずか" : "",
    disabled: slot.status === "soldOut",
  }));
}
export function estimate(detail: TicketDetail | null, adults: number, children: number) {
  return detail ? detail.adultPrice * adults + detail.childPrice * children : 0;
}
