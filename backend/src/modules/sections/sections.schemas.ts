import { z } from "zod";

export const sectionParamsSchema = z.object({
  id: z.string().min(1)
});

export const sectionDocumentParamsSchema = z.object({
  sectionId: z.string().min(1),
  documentId: z.string().min(1)
});

export const createSectionBodySchema = z.object({
  key: z.string().min(1).max(80),
  title: z.string().min(1).max(160),
  slug: z.string().min(1).max(160),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  summary: z.string().max(500).nullable().optional(),
  content: z.string().nullable().optional(),
  registrationFormId: z.string().min(1).nullable().optional()
});

export const updateSectionBodySchema = createSectionBodySchema
  .omit({
    key: true
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided"
  });

export const createSectionDocumentBodySchema = z.object({
  title: z.string().min(1).max(160),
  fileUrl: z.string().min(1),
  fileName: z.string().max(255).nullable().optional(),
  sortOrder: z.number().int().optional()
});

export const updateSectionDocumentBodySchema =
  createSectionDocumentBodySchema.partial().refine(
    (value) => Object.keys(value).length > 0,
    {
      message: "At least one field must be provided"
    }
  );

export type SectionParams = z.infer<typeof sectionParamsSchema>;
export type SectionDocumentParams = z.infer<
  typeof sectionDocumentParamsSchema
>;
export type CreateSectionBody = z.infer<typeof createSectionBodySchema>;
export type UpdateSectionBody = z.infer<typeof updateSectionBodySchema>;
export type CreateSectionDocumentBody = z.infer<
  typeof createSectionDocumentBodySchema
>;
export type UpdateSectionDocumentBody = z.infer<
  typeof updateSectionDocumentBodySchema
>;
