import { z } from "zod";

export const STATUSES = ["new", "contacted", "quoted", "accepted", "building", "live", "declined"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  new: "New", contacted: "In discussion", quoted: "Quote sent", accepted: "Accepted",
  building: "Building", live: "Live", declined: "Closed",
};

export const KINDS = ["one_page", "business_site", "online_shop", "web_app"] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_LABEL: Record<Kind, string> = {
  one_page: "One-page site", business_site: "Business website", online_shop: "Online shop", web_app: "Web app",
};

const NEXT: Record<Status, readonly Status[]> = {
  new: ["contacted", "declined"],
  contacted: ["quoted", "declined"],
  quoted: ["accepted", "declined"],
  accepted: ["building", "declined"],
  building: ["live"],
  live: [],
  declined: ["contacted"],
};

export const nextStatuses = (from: Status) => NEXT[from];

/** Returns why a move is not allowed, or null when it is. */
export function moveError(from: Status, to: Status, quoteCents: number | null): string | null {
  if (!NEXT[from].includes(to)) return `A request can't go from "${STATUS_LABEL[from]}" to "${STATUS_LABEL[to]}".`;
  if (to === "quoted" && !quoteCents) return "Add a quote amount before sending the quote.";
  return null;
}

/** 50% upfront, 50% before launch. The balance absorbs any odd cent. */
export function splitPayment(totalCents: number) {
  const deposit = Math.floor(totalCents / 2);
  return { deposit, balance: totalCents - deposit };
}

export const rand = (cents: number) =>
  "R" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 }).replace(/,/g, " ");

export const requestSchema = z.object({
  business: z.string().trim().min(2, "Enter your business name.").max(100),
  contactName: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com.")),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, "Use only numbers, spaces and +.").optional().default(""),
  kind: z.enum(KINDS, "Choose what you need."),
  details: z.string().trim().min(20, "Tell us a little more, at least 20 characters.").max(2000),
});
export type RequestInput = z.infer<typeof requestSchema>;

export const quoteSchema = z.coerce.number("Enter an amount in rand.").positive("Enter an amount above zero.").max(5_000_000)
  .transform((r) => Math.round(r * 100));
