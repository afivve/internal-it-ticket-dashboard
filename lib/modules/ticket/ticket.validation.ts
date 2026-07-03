import { z } from "zod";

export const createTicketSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long"),
  category: z.string().min(1, "Category is required").max(100, "Category is too long"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"], {
    message: "Priority is required",
  }),
  notes: z.string().max(1000, "Notes are too long").optional(),
  assignedToId: z.string().nullable().optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;

export const updateTicketSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long").optional(),
  category: z.string().min(1, "Category is required").max(100, "Category is too long").optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  notes: z.string().max(1000, "Notes are too long").optional().nullable(),
  assignedToId: z.string().nullable().optional(),
});

export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;

export const updateTicketStatusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"], {
    message: "Invalid status value",
  }),
});

export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;
