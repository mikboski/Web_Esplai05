import type { FastifyPluginAsync } from "fastify";

import { parseBody, parseParams, sendCreated, sendNoContent } from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import {
  createSectionDocumentBodySchema,
  createSectionBodySchema,
  sectionDocumentParamsSchema,
  sectionParamsSchema,
  updateSectionDocumentBodySchema,
  updateSectionBodySchema
} from "./sections.schemas.js";
import {
  createSection,
  createSectionDocument,
  deleteSection,
  deleteSectionDocument,
  getSection,
  listPublicSections,
  listSections,
  updateSection,
  updateSectionDocument
} from "./sections.service.js";

export const sectionsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/public", async () => ({
    sections: await listPublicSections()
  }));

  app.get("/", async (request) => {
    await requireAdmin(request);

    return {
      sections: await listSections()
    };
  });

  app.post("/", async (request, reply) => {
    await requireAdmin(request);
    const body = parseBody(request, createSectionBodySchema);
    const section = await createSection(body);

    return sendCreated(reply, { section });
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionParamsSchema);

    return {
      section: await getSection(params.id)
    };
  });

  app.patch("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionParamsSchema);
    const body = parseBody(request, updateSectionBodySchema);

    return {
      section: await updateSection(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionParamsSchema);
    await deleteSection(params.id);

    return sendNoContent(reply);
  });

  app.post("/:id/documents", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionParamsSchema);
    const body = parseBody(request, createSectionDocumentBodySchema);
    const document = await createSectionDocument(params.id, body);

    return sendCreated(reply, { document });
  });

  app.patch("/:sectionId/documents/:documentId", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionDocumentParamsSchema);
    const body = parseBody(request, updateSectionDocumentBodySchema);
    const document = await updateSectionDocument(
      params.sectionId,
      params.documentId,
      body
    );

    return { document };
  });

  app.delete("/:sectionId/documents/:documentId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, sectionDocumentParamsSchema);
    await deleteSectionDocument(params.sectionId, params.documentId);

    return sendNoContent(reply);
  });
};
