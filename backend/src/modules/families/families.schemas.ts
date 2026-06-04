import { z } from "zod";

export const familyParamsSchema = z.object({
  id: z.string().min(1)
});

export const guardianParamsSchema = z.object({
  familyId: z.string().min(1),
  guardianId: z.string().min(1)
});

export const childParamsSchema = z.object({
  familyId: z.string().min(1),
  childId: z.string().min(1)
});

export const createFamilyBodySchema = z.object({
  displayName: z.string().min(1).max(160),
  bankAccountIban: z.string().max(64).nullable().optional(),
  notes: z.string().nullable().optional()
});

export const updateFamilyBodySchema = createFamilyBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "At least one field must be provided"
  }
);

export const createGuardianBodySchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(140),
  email: z.string().email().nullable().optional(),
  phone: z.string().max(40).nullable().optional(),
  isPrimary: z.boolean().optional()
});

export const updateGuardianBodySchema =
  createGuardianBodySchema.partial().refine(
    (value) => Object.keys(value).length > 0,
    {
      message: "At least one field must be provided"
    }
  );

export const createChildBodySchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(140),
  birthDate: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional()
});

export const updateChildBodySchema = createChildBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "At least one field must be provided"
  }
);

export type FamilyParams = z.infer<typeof familyParamsSchema>;
export type GuardianParams = z.infer<typeof guardianParamsSchema>;
export type ChildParams = z.infer<typeof childParamsSchema>;
export type CreateFamilyBody = z.infer<typeof createFamilyBodySchema>;
export type UpdateFamilyBody = z.infer<typeof updateFamilyBodySchema>;
export type CreateGuardianBody = z.infer<typeof createGuardianBodySchema>;
export type UpdateGuardianBody = z.infer<typeof updateGuardianBodySchema>;
export type CreateChildBody = z.infer<typeof createChildBodySchema>;
export type UpdateChildBody = z.infer<typeof updateChildBodySchema>;
