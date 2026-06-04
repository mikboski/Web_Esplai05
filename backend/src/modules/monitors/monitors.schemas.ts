import { z } from "zod";

export const monitorParamsSchema = z.object({
  id: z.string().min(1)
});

export const monitorAssignmentParamsSchema = z.object({
  monitorId: z.string().min(1),
  assignmentId: z.string().min(1)
});

export const createMonitorBodySchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(140),
  displayName: z.string().max(160).nullable().optional(),
  specialRole: z.string().max(160).nullable().optional(),
  isActive: z.boolean().optional()
});

export const updateMonitorBodySchema = createMonitorBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "At least one field must be provided"
  }
);

export const createMonitorAssignmentBodySchema = z.object({
  groupId: z.string().min(1),
  role: z.string().max(160).nullable().optional()
});

export type MonitorParams = z.infer<typeof monitorParamsSchema>;
export type MonitorAssignmentParams = z.infer<
  typeof monitorAssignmentParamsSchema
>;
export type CreateMonitorBody = z.infer<typeof createMonitorBodySchema>;
export type UpdateMonitorBody = z.infer<typeof updateMonitorBodySchema>;
export type CreateMonitorAssignmentBody = z.infer<
  typeof createMonitorAssignmentBodySchema
>;
