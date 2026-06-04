import type { FastifyPluginAsync } from "fastify";

import {
  parseBody,
  parseParams,
  sendCreated,
  sendNoContent
} from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import {
  childParamsSchema,
  createChildBodySchema,
  createFamilyBodySchema,
  createGuardianBodySchema,
  familyParamsSchema,
  guardianParamsSchema,
  updateChildBodySchema,
  updateFamilyBodySchema,
  updateGuardianBodySchema
} from "./families.schemas.js";
import {
  createChild,
  createFamily,
  createGuardian,
  deleteChild,
  deleteFamily,
  deleteGuardian,
  getFamily,
  listFamilies,
  updateChild,
  updateFamily,
  updateGuardian
} from "./families.service.js";

export const familiesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async (request) => {
    await requireAdmin(request);

    return {
      families: await listFamilies()
    };
  });

  app.post("/", async (request, reply) => {
    await requireAdmin(request);
    const body = parseBody(request, createFamilyBodySchema);
    const family = await createFamily(body);

    return sendCreated(reply, { family });
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, familyParamsSchema);

    return {
      family: await getFamily(params.id)
    };
  });

  app.patch("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, familyParamsSchema);
    const body = parseBody(request, updateFamilyBodySchema);

    return {
      family: await updateFamily(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, familyParamsSchema);
    await deleteFamily(params.id);

    return sendNoContent(reply);
  });

  app.post("/:id/guardians", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, familyParamsSchema);
    const body = parseBody(request, createGuardianBodySchema);
    const guardian = await createGuardian(params.id, body);

    return sendCreated(reply, { guardian });
  });

  app.patch("/:familyId/guardians/:guardianId", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, guardianParamsSchema);
    const body = parseBody(request, updateGuardianBodySchema);
    const guardian = await updateGuardian(
      params.familyId,
      params.guardianId,
      body
    );

    return { guardian };
  });

  app.delete("/:familyId/guardians/:guardianId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, guardianParamsSchema);
    await deleteGuardian(params.familyId, params.guardianId);

    return sendNoContent(reply);
  });

  app.post("/:id/children", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, familyParamsSchema);
    const body = parseBody(request, createChildBodySchema);
    const child = await createChild(params.id, body);

    return sendCreated(reply, { child });
  });

  app.patch("/:familyId/children/:childId", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, childParamsSchema);
    const body = parseBody(request, updateChildBodySchema);
    const child = await updateChild(params.familyId, params.childId, body);

    return { child };
  });

  app.delete("/:familyId/children/:childId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, childParamsSchema);
    await deleteChild(params.familyId, params.childId);

    return sendNoContent(reply);
  });
};
