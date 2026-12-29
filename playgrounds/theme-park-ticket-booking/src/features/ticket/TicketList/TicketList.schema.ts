import { z } from "zod";
import { sorts, ticketTypes } from "./TicketList.search";
export const filterSchema = (today: string | null, last: string | null) =>
  z.object({
    q: z.string().trim(),
    type: z.union([ticketTypes, z.literal("")]),
    sort: sorts,
    date: z.iso
      .date("利用日を選んでください")
      .refine(
        (d) => today !== null && last !== null && d >= today && d <= last,
        "利用日は今日から30日先までの日付を選んでください",
      ),
    maxAdultPrice: z
      .string()
      .refine(
        (s) => s === "" || (/^\d+$/.test(s) && Number.isSafeInteger(Number(s))),
        "料金上限は0以上の整数で指定してください",
      ),
  });
export type FilterValues = z.infer<ReturnType<typeof filterSchema>>;
const count = z.int("人数を選んでください").nonnegative("人数は0人以上です");
export const bookingSchema = z
  .object({
    startTime: z.string("時間帯を選んでください").min(1, "時間帯を選んでください"),
    adults: count,
    children: count,
  })
  .refine((v) => v.adults + v.children >= 1 && v.adults + v.children <= 6, {
    path: ["children"],
    message: "大人と子どもを合わせて1〜6人にしてください",
  })
  .refine((v) => v.adults >= 1, { path: ["adults"], message: "大人が1人以上必要です" });
export type BookingValues = z.infer<typeof bookingSchema>;
