import { z } from "zod";

const activityTypeSchema = z.enum([
  "SATURDAY_COURSE",
  "EXCURSION",
  "WEEKEND_CAMP",
  "SUMMER_CAMP",
  "PASTORETS",
  "EXTRA"
]);

export const activityParamsSchema = z.object({
  id: z.string().min(1)
});

export const activityDocumentParamsSchema = z.object({
  activityId: z.string().min(1),
  documentId: z.string().min(1)
});

export const publicActivitiesQuerySchema = z.object({
  type: activityTypeSchema.optional()
});

export const adminActivitiesQuerySchema = z.object({
  type: activityTypeSchema.optional(),
  academicYearId: z.string().min(1).optional()
});

export const createActivityBodySchema = z.object({
  academicYearId: z.string().min(1),
  type: activityTypeSchema,
  title: z.string().min(1).max(160),
  slug: z.string().min(1).max(160),
  description: z.string().nullable().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
  isPublished: z.boolean().optional(),
  registrationOpen: z.boolean().optional(),
  registrationFormId: z.string().min(1).nullable().optional()
});

export const updateActivityBodySchema = createActivityBodySchema
  .omit({
    academicYearId: true
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided"
  });

export const createActivityDocumentBodySchema = z.object({
  title: z.string().min(1).max(160),
  fileUrl: z.string().min(1),
  fileName: z.string().max(255).nullable().optional(),
  sortOrder: z.number().int().optional()
});

export const updateActivityDocumentBodySchema =
  createActivityDocumentBodySchema.partial().refine(
    (value) => Object.keys(value).length > 0,
    {
      message: "At least one field must be provided"
    }
  );

export type ActivityParams = z.infer<typeof activityParamsSchema>;
export type ActivityDocumentParams = z.infer<
  typeof activityDocumentParamsSchema
>;
export type PublicActivitiesQuery = z.infer<
  typeof publicActivitiesQuerySchema
>;
export type AdminActivitiesQuery = z.infer<typeof adminActivitiesQuerySchema>;
export type CreateActivityBody = z.infer<typeof createActivityBodySchema>;
export type UpdateActivityBody = z.infer<typeof updateActivityBodySchema>;
export type CreateActivityDocumentBody = z.infer<
  typeof createActivityDocumentBodySchema
>;
export type UpdateActivityDocumentBody = z.infer<
  typeof updateActivityDocumentBodySchema
>;
