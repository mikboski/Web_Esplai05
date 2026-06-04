import { z } from "zod";

export const inviteAdminBodySchema = z.object({
  email: z.string().email()
});

export type InviteAdminBody = z.infer<typeof inviteAdminBodySchema>;
