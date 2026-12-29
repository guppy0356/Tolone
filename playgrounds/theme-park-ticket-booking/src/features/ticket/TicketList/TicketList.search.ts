import { stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";
export const ticketTypes = z.enum(["優先入場", "ショー指定席", "ガイドツアー", "食事付き"]);
export const sorts = z.enum(["priceAsc", "priceDesc", "nameAsc"]);
const schema = z.object({
  q: z.string().trim().min(1).optional().catch(undefined),
  type: ticketTypes.optional().catch(undefined),
  date: z.iso.date().optional().catch(undefined),
  maxAdultPrice: z.int().nonnegative().optional().catch(undefined),
  sort: sorts.optional().catch(undefined),
  ticketId: z.string().trim().min(1).optional().catch(undefined),
});
export type TicketSearch = z.infer<typeof schema>;
export const searchOptions = {
  validateSearch: (input: Record<string, unknown>) => schema.parse(input),
  search: {
    middlewares: [stripSearchParams<TicketSearch>({ sort: "priceAsc", q: "", ticketId: "" })],
  },
};
