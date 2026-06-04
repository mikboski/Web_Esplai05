import type { FastifyPluginAsync } from "fastify";

import {
  parseBody,
  parseParams,
  parseQuery,
  sendCreated,
  sendNoContent
} from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import {
  createPublicRegistrationBodySchema,
  registrationParamsSchema,
  registrationsQuerySchema,
  updateRegistrationStatusBodySchema
} from "./registrations.schemas.js";
import {
  createPublicRegistration,
  deleteRegistration,
  getRegistration,
  listRegistrations,
  updateRegistrationStatus
} from "./registrations.service.js";

export const registrationsRoutes: FastifyPluginAsync = async (app) => {
  app.post("/", async (request, reply) => {
    const body = parseBody(request, createPublicRegistrationBodySchema);
    const registration = await createPublicRegistration(body);

    return sendCreated(reply, { registration });
  });

  app.get("/", async (request) => {
    await requireAdmin(request);
    const query = parseQuery(request, registrationsQuerySchema);

    return {
      registrations: await listRegistrations(query)
    };
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, registrationParamsSchema);

    return {
      registration: await getRegistration(params.id)
    };
  });

  app.patch("/:id/status", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, registrationParamsSchema);
    const body = parseBody(request, updateRegistrationStatusBodySchema);

    return {
      registration: await updateRegistrationStatus(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, registrationParamsSchema);
    await deleteRegistration(params.id);

    return sendNoContent(reply);
  });
};
