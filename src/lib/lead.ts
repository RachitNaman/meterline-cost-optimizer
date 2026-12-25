import { z } from "zod";

export const SPEND_BANDS = ["Under $500", "$500 to $5,000", "$5,000 to $25,000", "Over $25,000"] as const;

const optionalText = z.string().trim().max(120).optional();

export const leadSchema = z.object({
  reportId: z.string().regex(/^[\w-]{12}$/),
  kind: z.enum(["report", "price-alert"]),
  email: z.email().max(254),
  company: optionalText,
  role: optionalText,
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().default(false),
  /** Hidden from people. Bots that fill in every field give themselves away. */
  website: z.string().max(200).optional(),
});
export type Lead = z.infer<typeof leadSchema>;
