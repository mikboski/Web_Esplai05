import { z } from "zod";

const registrationStatusSchema = z.enum([
  "DRAFT",
  "SUBMITTED",
  "CONFIRMED",
  "CANCELLED"
]);

export const registrationParamsSchema = z.object({
  id: z.string().min(1)
});

export const registrationsQuerySchema = z.object({
  activityId: z.string().min(1).optional(),
  familyId: z.string().min(1).optional(),
  childId: z.string().min(1).optional(),
  status: registrationStatusSchema.optional()
});

export const publicGuardianSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(140),
  email: z.string().email().nullable().optional(),
  phone: z.string().max(40).nullable().optional(),
  isPrimary: z.boolean().optional()
});

export const publicFamilySchema = z.object({
  displayName: z.string().min(1).max(160),
  bankAccountIban: z.string().max(64).nullable().optional(),
  notes: z.string().nullable().optional(),
  guardians: z.array(publicGuardianSchema).min(1)
});

export const publicChildSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(140),
  birthDate: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional()
});

export const registrationAnswerSchema = z.object({
  fieldId: z.string().min(1),
  value: z.string().nullable().optional()
});

export const createPublicRegistrationBodySchema = z.object({
  activityId: z.string().min(1),
  family: publicFamilySchema,
  child: publicChildSchema,
  answers: z.array(registrationAnswerSchema).optional()
});

export const updateRegistrationStatusBodySchema = z.object({
  status: registrationStatusSchema
});

export type RegistrationParams = z.infer<typeof registrationParamsSchema>;
export type RegistrationsQuery = z.infer<typeof registrationsQuerySchema>;
export type PublicGuardian = z.infer<typeof publicGuardianSchema>;
export type PublicFamily = z.infer<typeof publicFamilySchema>;
export type PublicChild = z.infer<typeof publicChildSchema>;
export type RegistrationAnswer = z.infer<typeof registrationAnswerSchema>;
export type CreatePublicRegistrationBody = z.infer<
  typeof createPublicRegistrationBodySchema
>;
export type UpdateRegistrationStatusBody = z.infer<
  typeof updateRegistrationStatusBodySchema
>;
