import type { FastifyPluginAsync } from "fastify";

import {
  parseBody,
  parseParams,
  sendCreated,
  sendNoContent
} from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import {
  createMonitorAssignmentBodySchema,
  createMonitorBodySchema,
  monitorAssignmentParamsSchema,
  monitorParamsSchema,
  updateMonitorBodySchema
} from "./monitors.schemas.js";
import {
  createMonitor,
  createMonitorAssignment,
  deleteMonitor,
  deleteMonitorAssignment,
  getMonitor,
  listMonitors,
  listPublicMonitors,
  updateMonitor
} from "./monitors.service.js";

export const monitorsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/public", async () => ({
    monitors: await listPublicMonitors()
  }));

  app.get("/", async (request) => {
    await requireAdmin(request);

    return {
      monitors: await listMonitors()
    };
  });

  app.post("/", async (request, reply) => {
    await requireAdmin(request);
    const body = parseBody(request, createMonitorBodySchema);
    const monitor = await createMonitor(body);

    return sendCreated(reply, { monitor });
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, monitorParamsSchema);

    return {
      monitor: await getMonitor(params.id)
    };
  });

  app.patch("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, monitorParamsSchema);
    const body = parseBody(request, updateMonitorBodySchema);

    return {
      monitor: await updateMonitor(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, monitorParamsSchema);
    await deleteMonitor(params.id);

    return sendNoContent(reply);
  });

  app.post("/:id/assignments", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, monitorParamsSchema);
    const body = parseBody(request, createMonitorAssignmentBodySchema);
    const assignment = await createMonitorAssignment(params.id, body);

    return sendCreated(reply, { assignment });
  });

  app.delete("/:monitorId/assignments/:assignmentId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, monitorAssignmentParamsSchema);
    await deleteMonitorAssignment(params.monitorId, params.assignmentId);

    return sendNoContent(reply);
  });
};
