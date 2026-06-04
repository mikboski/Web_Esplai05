import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BACKEND_HOST: z.string().min(1).default("127.0.0.1"),
  BACKEND_PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  GOOGLE_REDIRECT_URI: z.string().url().optional(),
  AUTH_JWT_SECRET: z.string().min(32).optional(),
  AUTH_COOKIE_NAME: z.string().min(1).default("esplai05_admin_session"),
  FRONTEND_ADMIN_URL: z.string().url().default("http://127.0.0.1:3000/admin"),
  FRONTEND_LOGIN_URL: z
    .string()
    .url()
    .default("http://127.0.0.1:3000/admin/login"),
  INITIAL_ADMIN_EMAIL: z.string().email().optional()
});

export const env = envSchema.parse(process.env);

export type Env = typeof env;
