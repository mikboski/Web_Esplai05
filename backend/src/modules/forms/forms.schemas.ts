import { z } from "zod";

const formFieldTypeSchema = z.enum([
  "TEXT",
  "TEXTAREA",
  "EMAIL",
  "PHONE",
  "NUMBER",
  "DATE",
  "BOOLEAN",
  "SELECT",
  "MULTISELECT",
  "FILE"
]);

export const formParamsSchema = z.object({
  id: z.string().min(1)
});

export const formFieldParamsSchema = z.object({
  formId: z.string().min(1),
  fieldId: z.string().min(1)
});

export const createFormBodySchema = z.object({
  name: z.string().min(1).max(160),
  description: z.string().max(500).nullable().optional(),
  version: z.number().int().positive().optional(),
  isActive: z.boolean().optional()
});

export const updateFormBodySchema = createFormBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "At least one field must be provided"
  }
);

export const createFormFieldBodySchema = z.object({
  key: z.string().min(1).max(80),
  label: z.string().min(1).max(160),
  type: formFieldTypeSchema,
  helpText: z.string().max(500).nullable().optional(),
  placeholder: z.string().max(160).nullable().optional(),
  isRequired: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  options: z.string().nullable().optional()
});

export const updateFormFieldBodySchema = createFormFieldBodySchema
  .omit({
    key: true
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided"
  });

export type FormParams = z.infer<typeof formParamsSchema>;
export type FormFieldParams = z.infer<typeof formFieldParamsSchema>;
export type CreateFormBody = z.infer<typeof createFormBodySchema>;
export type UpdateFormBody = z.infer<typeof updateFormBodySchema>;
export type CreateFormFieldBody = z.infer<typeof createFormFieldBodySchema>;
export type UpdateFormFieldBody = z.infer<typeof updateFormFieldBodySchema>;
