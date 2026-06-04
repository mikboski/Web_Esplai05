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
  activityDocumentParamsSchema,
  activityParamsSchema,
  adminActivitiesQuerySchema,
  createActivityBodySchema,
  createActivityDocumentBodySchema,
  publicActivitiesQuerySchema,
  updateActivityBodySchema,
  updateActivityDocumentBodySchema
} from "./activities.schemas.js";
import {
  createActivity,
  createActivityDocument,
  deleteActivity,
  deleteActivityDocument,
  getActivity,
  listActivities,
  listPublicActivities,
  updateActivity,
  updateActivityDocument
} from "./activities.service.js";

export const activitiesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/public", async (request) => {
    const query = parseQuery(request, publicActivitiesQuerySchema);

    return {
      activities: await listPublicActivities(query)
    };
  });

  app.get("/", async (request) => {
    await requireAdmin(request);
    const query = parseQuery(request, adminActivitiesQuerySchema);

    return {
      activities: await listActivities(query)
    };
  });

  app.post("/", async (request, reply) => {
    await requireAdmin(request);
    const body = parseBody(request, createActivityBodySchema);
    const activity = await createActivity(body);

    return sendCreated(reply, { activity });
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, activityParamsSchema);

    return {
      activity: await getActivity(params.id)
    };
  });

  app.patch("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, activityParamsSchema);
    const body = parseBody(request, updateActivityBodySchema);

    return {
      activity: await updateActivity(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, activityParamsSchema);
    await deleteActivity(params.id);

    return sendNoContent(reply);
  });

  app.post("/:id/documents", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, activityParamsSchema);
    const body = parseBody(request, createActivityDocumentBodySchema);
    const document = await createActivityDocument(params.id, body);

    return sendCreated(reply, { document });
  });

  app.patch("/:activityId/documents/:documentId", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, activityDocumentParamsSchema);
    const body = parseBody(request, updateActivityDocumentBodySchema);
    const document = await updateActivityDocument(
      params.activityId,
      params.documentId,
      body
    );

    return { document };
  });

  app.delete("/:activityId/documents/:documentId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, activityDocumentParamsSchema);
    await deleteActivityDocument(params.activityId, params.documentId);

    return sendNoContent(reply);
  });
};
