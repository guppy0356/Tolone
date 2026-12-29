import { z } from "zod";
import type { ReservationInput } from "../api/Reservation.api";
import type { Slot } from "../api/Ticket.api";
import { http } from "./typed-http";
import seed from "./seed.json";

const types = z.enum(["優先入場", "ショー指定席", "ガイドツアー", "食事付き"]);
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: seed.timeZone }).format(new Date());
const after = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);
const end = (time: string, minutes: number) =>
  new Date(Date.parse("2000-01-01T" + time + "Z") + minutes * 60000).toISOString().slice(11, 16);
const normalize = (value: string) => value.normalize("NFKC").toLowerCase();
const collator = new Intl.Collator("ja");
const childPrice = (adult: number) => Math.floor(adult / 20) * 10;
const invalid = (message: string) => ({ code: "INVALID_REQUEST", message }) as const;
const outOfRange = {
  code: "DATE_OUT_OF_RANGE",
  message: "利用日は今日から30日先までの日付を選んでください",
} as const;
const missing = { code: "TICKET_NOT_FOUND", message: "チケットが見つかりません" } as const;
const visitDate = z.iso.date("利用日には実在する日付をYYYY-MM-DD形式で指定してください");
const inputSchema = z.strictObject({
  ticketId: z.string("チケットを指定してください").min(1, "チケットを指定してください"),
  date: visitDate,
  startTime: z
    .string("開始時刻を指定してください")
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "開始時刻はHH:MM形式で指定してください"),
  adults: z.int("大人の人数は整数で指定してください"),
  children: z.int("子どもの人数は整数で指定してください"),
});
function queryError(query: URLSearchParams, allowed: string[]) {
  for (const key of query.keys()) {
    if (!allowed.includes(key)) return invalid(key + "は指定できません");
    if (query.getAll(key).length > 1) return invalid(key + "は1つだけ指定してください");
  }
}
const tickets = seed.tickets.map((ticket) => ({ ...ticket, type: types.parse(ticket.type) }));
type Ticket = (typeof tickets)[number];
type Booking = ReservationInput & { id: string; amount: number };
function sameSlot(
  a: ReservationInput,
  b: Pick<ReservationInput, "ticketId" | "date" | "startTime">,
) {
  return a.ticketId === b.ticketId && a.date === b.date && a.startTime === b.startTime;
}

export function createHandlers() {
  const origin = today();
  const at = (offset: number) => after(origin, offset);
  let next = seed.nextReservationNumber;
  const bookings: Booking[] = seed.reservations.map(({ dayOffset, ...row }) => ({
    ...row,
    date: at(dayOffset),
  }));
  function reservation(row: Booking, now: string) {
    const ticket = tickets.find((t) => t.id === row.ticketId)!;
    return {
      ...row,
      ticketName: ticket.name,
      endTime: end(row.startTime, ticket.durationMinutes),
      cancellable: row.date > now,
    };
  }
  function slots(ticket: Ticket, date: string): Slot[] {
    if (seed.closedDays.some((d) => d.ticketId === ticket.id && at(d.dayOffset) === date))
      return [];
    return seed.dailySlots
      .filter((s) => s.ticketId === ticket.id)
      .map(({ ticketId, startTime, capacity, otherGuests }): Slot => {
        const override = seed.otherGuestOverrides.find(
          (o) => o.ticketId === ticketId && o.startTime === startTime && at(o.dayOffset) === date,
        );
        const used = bookings
          .filter((b) => sameSlot(b, { ticketId, date, startTime }))
          .reduce((n, b) => n + b.adults + b.children, 0);
        const remaining = capacity - (override?.otherGuests ?? otherGuests) - used;
        return {
          startTime,
          endTime: end(startTime, ticket.durationMinutes),
          capacity,
          remaining,
          status: remaining === 0 ? "soldOut" : remaining <= 5 ? "low" : "available",
        };
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  return [
    http.get("/api/tickets", ({ request, response }) => {
      const query = new URL(request.url).searchParams;
      const error = queryError(query, ["type", "sort", "date", "q", "maxAdultPrice"]);
      if (error) return response(400).json(error);
      const now = today(),
        lastVisitDate = after(now, seed.lastDayOffset);
      const date = query.get("date") ?? now;
      const parsed = visitDate.safeParse(date);
      if (!parsed.success) return response(400).json(invalid(parsed.error.issues[0].message));
      const sort = query.get("sort") ?? "priceAsc",
        type = query.get("type"),
        max = query.get("maxAdultPrice");
      if (type !== null && !types.safeParse(type).success)
        return response(400).json(invalid("種類を正しく指定してください"));
      if (!["priceAsc", "priceDesc", "nameAsc"].includes(sort))
        return response(400).json(invalid("並び順を正しく指定してください"));
      if (max !== null && (!/^\d+$/.test(max) || !Number.isSafeInteger(Number(max))))
        return response(400).json(invalid("料金上限は0以上の整数で指定してください"));
      if (date < now || date > lastVisitDate) return response(422).json(outOfRange);
      const q = normalize((query.get("q") ?? "").trim());
      const matches = tickets.flatMap((ticket) => {
        const { description, notes, ...summary } = ticket;
        if (
          (type && type !== ticket.type) ||
          (max !== null && ticket.adultPrice > Number(max)) ||
          ![ticket.name, description].some((s) => normalize(s).includes(q))
        )
          return [];
        const times = slots(ticket, date);
        return times.length ? [{ ...summary, soldOut: times.every((s) => s.remaining === 0) }] : [];
      });
      const direction = sort === "priceAsc" ? 1 : sort === "priceDesc" ? -1 : 0;
      matches.sort(
        (a, b) =>
          direction * (a.adultPrice - b.adultPrice) ||
          collator.compare(a.name, b.name) ||
          a.id.localeCompare(b.id),
      );
      return response(200).json({ today: now, lastVisitDate, date, tickets: matches });
    }),
    http.get("/api/tickets/{ticketId}", ({ request, params, response }) => {
      const query = new URL(request.url).searchParams;
      const error = queryError(query, ["date"]);
      if (error) return response(400).json(error);
      const parsed = visitDate.safeParse(query.get("date"));
      if (!parsed.success) return response(400).json(invalid(parsed.error.issues[0].message));
      const date = parsed.data,
        now = today();
      if (date < now || date > after(now, seed.lastDayOffset))
        return response(422).json(outOfRange);
      const ticket = tickets.find((t) => t.id === params.ticketId);
      if (!ticket) return response(404).json(missing);
      return response(200).json({
        ...ticket,
        date,
        childPrice: childPrice(ticket.adultPrice),
        slots: slots(ticket, date),
      });
    }),
    http.get("/api/reservations", ({ response }) => {
      const now = today();
      const reservations = bookings
        .map((b) => reservation(b, now))
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
      return response(200).json({
        reservations,
        totalAmount: reservations.reduce((sum, b) => sum + b.amount, 0),
      });
    }),
    http.post("/api/reservations", async ({ request, response }) => {
      const body = await request.text();
      if (
        body &&
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
          "application/json"
      )
        return response(415).json({ code: "JSON_REQUIRED", message: "JSON形式で送信してください" });
      const error = queryError(new URL(request.url).searchParams, []);
      if (error) return response(400).json(error);
      let data: unknown;
      try {
        data = JSON.parse(body);
      } catch {
        return response(400).json(invalid("予約内容をJSON形式で指定してください"));
      }
      const parsed = inputSchema.safeParse(data);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        return response(400).json(
          invalid(
            issue.code === "unrecognized_keys"
              ? issue.keys.join("、") + "は指定できません"
              : issue.path.length
                ? issue.message
                : "予約内容を指定してください",
          ),
        );
      }
      const { ticketId, date, startTime, adults, children } = parsed.data,
        now = today();
      if (date < now || date > after(now, seed.lastDayOffset))
        return response(422).json(outOfRange);
      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket) return response(404).json(missing);
      const slot = slots(ticket, date).find((s) => s.startTime === startTime);
      if (!slot)
        return response(404).json({
          code: "SLOT_NOT_FOUND",
          message: "指定した利用日にその時間帯はありません",
        });
      const count = adults + children;
      if (adults < 0 || children < 0 || count < 1 || count > 6)
        return response(422).json({
          code: "INVALID_PARTY_SIZE",
          message: "人数はそれぞれ0人以上、大人と子どもを合わせて1〜6人にしてください",
        });
      if (!adults)
        return response(422).json({ code: "ADULT_REQUIRED", message: "大人が1人以上必要です" });
      if (bookings.some((b) => sameSlot(b, parsed.data)))
        return response(409).json({
          code: "DUPLICATE_RESERVATION",
          message: "このチケットの同じ日時はすでに予約しています",
        });
      if (
        bookings.some(
          (b) =>
            b.date === date &&
            b.startTime < slot.endTime &&
            startTime < reservation(b, now).endTime,
        )
      )
        return response(409).json({
          code: "TIME_OVERLAP",
          message: "同じ時間に別の予約があります",
        });
      if (bookings.length >= 10)
        return response(409).json({ code: "RESERVATION_LIMIT", message: "予約は10件までです" });
      const { remaining } = slot;
      if (count > remaining)
        return response(409).json({
          code: "INSUFFICIENT_CAPACITY",
          remaining,
          message: remaining ? "残りは " + remaining + " 人です" : "売り切れです",
        });
      const row = {
        ...parsed.data,
        id: "R" + next++,
        amount: ticket.adultPrice * adults + childPrice(ticket.adultPrice) * children,
      };
      bookings.push(row);
      return response(201).json(reservation(row, now));
    }),
    http.delete("/api/reservations/{reservationId}", ({ request, params, response }) => {
      const error = queryError(new URL(request.url).searchParams, []);
      if (error) return response(400).json(error);
      const { reservationId } = params;
      if (!reservationId) return response(400).json(invalid("予約IDを指定してください"));
      const index = bookings.findIndex((b) => b.id === reservationId);
      if (index < 0)
        return response(404).json({
          code: "RESERVATION_NOT_FOUND",
          message: "予約が見つかりません",
        });
      const row = bookings[index],
        now = today();
      if (row.date <= now)
        return response(409).json({
          code: "CANCELLATION_CLOSED",
          message:
            row.date === now ? "当日の予約は取り消せません" : "利用日を過ぎた予約は取り消せません",
        });
      bookings.splice(index, 1);
      const ticket = tickets.find((t) => t.id === row.ticketId)!;
      const { remaining } = slots(ticket, row.date).find((s) => s.startTime === row.startTime)!;
      return response(200).json({ reservationId, remaining });
    }),
  ];
}
export const handlers = createHandlers();
