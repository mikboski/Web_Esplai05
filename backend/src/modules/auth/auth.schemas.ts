import { z } from "zod";

export const googleCallbackQuerySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1)
});

export const devLoginBodySchema = z.object({
  email: z.string().email()
});

export type GoogleCallbackQuery = z.infer<typeof googleCallbackQuerySchema>;
export type DevLoginBody = z.infer<typeof devLoginBodySchema>;
