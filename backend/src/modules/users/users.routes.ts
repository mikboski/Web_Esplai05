import type { FastifyPluginAsync } from "fastify";

import { parseBody, sendCreated } from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import { inviteAdminBodySchema } from "./users.schemas.js";
import { inviteAdmin, listAdmins } from "./users.service.js";

export const usersRoutes: FastifyPluginAsync = async (app) => {
  app.get("/admins", async (request) => {
    await requireAdmin(request);

    return {
      admins: await listAdmins()
    };
  });

  app.post("/admins", async (request, reply) => {
    const session = await requireAdmin(request);
    const body = parseBody(request, inviteAdminBodySchema);
    const admin = await inviteAdmin(body.email, session.userId);

    return sendCreated(reply, { admin });
  });
};
