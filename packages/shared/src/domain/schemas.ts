import { z } from "zod";
import { STAGES } from "./stages";

export const stageSchema = z.enum(STAGES);

export const serviceLineSchema = z.object({
  id: z.string(),
  descriptionAr: z.string(),
  descriptionEn: z.string(),
  type: z.enum(["LABOUR", "PART"]),
  qty: z.number().int().min(1),
  unitPriceHalalas: z.number().int().min(0),
});

export const historyEntrySchema = z.object({
  stage: stageSchema,
  at: z.string().datetime({ offset: true }),
});

export const customerSchema = z.object({
  nameAr: z.string(),
  nameEn: z.string(),
  phone: z.string(),
});

export const carSchema = z.object({
  make: z.string(),
  model: z.string(),
  year: z.number().int(),
});

export const jobCardSchema = z.object({
  id: z.string(),
  jobNumber: z.string(),
  plate: z.string(),
  stage: stageSchema,
  customer: customerSchema,
  car: carSchema,
  technician: z.string(),
  technicianAr: z.string().optional(),
  workshop: z.string(),
  workshopAr: z.string().optional(),
  lines: z.array(serviceLineSchema),
  history: z.array(historyEntrySchema),
  quoteDecision: z.literal("REJECTED").optional(),
});

export type ServiceLine = z.infer<typeof serviceLineSchema>;
export type HistoryEntry = z.infer<typeof historyEntrySchema>;
export type Customer = z.infer<typeof customerSchema>;
export type Car = z.infer<typeof carSchema>;
export type JobCard = z.infer<typeof jobCardSchema>;

export const jobCardListSchema = z.array(jobCardSchema);

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string().optional(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
