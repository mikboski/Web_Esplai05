import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";

import { registerErrorHandler } from "./shared/http/error-handler.js";
import { activitiesRoutes } from "./modules/activities/activities.routes.js";
import { familiesRoutes } from "./modules/families/families.routes.js";
import { formsRoutes } from "./modules/forms/forms.routes.js";
import { healthRoutes } from "./modules/health/health.routes.js";
import { monitorsRoutes } from "./modules/monitors/monitors.routes.js";
import { registrationsRoutes } from "./modules/registrations/registrations.routes.js";
import { env } from "./shared/config/env.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { sectionsRoutes } from "./modules/sections/sections.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "production" ? "info" : "debug"
    }
  });

  registerErrorHandler(app);

  void app.register(cors, {
    origin: env.CORS_ORIGIN ?? true,
    credentials: true
  });

  void app.register(cookie, {
    secret: env.AUTH_JWT_SECRET
  });

  void app.register(healthRoutes, { prefix: "/api/health" });
  void app.register(authRoutes, { prefix: "/api/auth" });
  void app.register(usersRoutes, { prefix: "/api/users" });
  void app.register(sectionsRoutes, { prefix: "/api/sections" });
  void app.register(activitiesRoutes, { prefix: "/api/activities" });
  void app.register(formsRoutes, { prefix: "/api/forms" });
  void app.register(familiesRoutes, { prefix: "/api/families" });
  void app.register(registrationsRoutes, { prefix: "/api/registrations" });
  void app.register(monitorsRoutes, { prefix: "/api/monitors" });

  return app;
}
