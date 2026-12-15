import { z } from "zod";
import { CATEGORIES, PRIORITIES, STATUSES, LF_ITEM_CATEGORIES } from "./constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, "Enter your password"),
});

export const ticketSchema = z
  .object({
    category: z.string().refine((c) => c in CATEGORIES && c !== "Lost & Found", "Pick a category"),
    subcategory: z.string().min(1, "Pick a subcategory"),
    building: z.string().min(1, "Pick a building / lab"),
    room: z.string().trim().max(40).optional().default(""),
    title: z.string().trim().min(5, "Give a short title (5+ chars)").max(100),
    description: z.string().trim().min(10, "Describe the problem (10+ chars)").max(1000),
    priority: z.enum(PRIORITIES),
    isSafety: z.boolean().optional().default(false),
    imageUrl: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  })
  .refine((v) => (CATEGORIES[v.category] ?? []).includes(v.subcategory), {
    message: "Subcategory does not match category",
    path: ["subcategory"],
  });
export type TicketInput = z.infer<typeof ticketSchema>;

export const ticketUpdateSchema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignedDept: z.string().max(60).optional(),
  note: z.string().max(200).optional(),
});
export const bulkSchema = z.object({
  ids: z.array(z.string()).min(1).max(100),
  status: z.enum(STATUSES).optional(),
  assignedDept: z.string().max(60).optional(),
});

export const lostFoundSchema = z.object({
  type: z.enum(["LOST", "FOUND"]),
  title: z.string().trim().min(3, "Add a title").max(80),
  description: z.string().trim().min(5, "Add a few details").max(600),
  itemCategory: z.string().refine((c) => LF_ITEM_CATEGORIES.includes(c), "Pick an item type"),
  location: z.string().trim().min(2, "Where was it?").max(80),
  dateOccurred: z.string().min(1, "Pick a date"),
  contactNote: z.string().trim().max(120).optional().default(""),
});
export type LostFoundInput = z.infer<typeof lostFoundSchema>;
export const lfUpdateSchema = z.object({ status: z.enum(["OPEN", "CLAIMED", "RETURNED"]) });
