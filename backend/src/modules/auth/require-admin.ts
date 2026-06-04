import type { FastifyRequest } from "fastify";

import { env } from "../../shared/config/env.js";
import {
  ForbiddenError,
  UnauthorizedError
} from "../../shared/errors/index.js";
import { verifyAdminJwt, type AdminSession } from "./auth.service.js";

export async function requireAdmin(
  request: FastifyRequest
): Promise<AdminSession> {
  const token = request.cookies[env.AUTH_COOKIE_NAME];

  if (!token) {
    throw new UnauthorizedError("Missing admin session");
  }

  const session = await verifyAdminJwt(token);

  if (session.role !== "ADMIN") {
    throw new ForbiddenError("Admin access required");
  }

  return session;
}
