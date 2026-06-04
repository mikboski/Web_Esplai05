import type { FastifyPluginAsync } from "fastify";

import {
  parseBody,
  parseParams,
  sendCreated,
  sendNoContent
} from "../../shared/http/index.js";
import { requireAdmin } from "../auth/require-admin.js";
import {
  createFormBodySchema,
  createFormFieldBodySchema,
  formFieldParamsSchema,
  formParamsSchema,
  updateFormBodySchema,
  updateFormFieldBodySchema
} from "./forms.schemas.js";
import {
  createForm,
  createFormField,
  deleteForm,
  deleteFormField,
  getForm,
  getPublicForm,
  listForms,
  updateForm,
  updateFormField
} from "./forms.service.js";

export const formsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/:id/public", async (request) => {
    const params = parseParams(request, formParamsSchema);

    return {
      form: await getPublicForm(params.id)
    };
  });

  app.get("/", async (request) => {
    await requireAdmin(request);

    return {
      forms: await listForms()
    };
  });

  app.post("/", async (request, reply) => {
    await requireAdmin(request);
    const body = parseBody(request, createFormBodySchema);
    const form = await createForm(body);

    return sendCreated(reply, { form });
  });

  app.get("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, formParamsSchema);

    return {
      form: await getForm(params.id)
    };
  });

  app.patch("/:id", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, formParamsSchema);
    const body = parseBody(request, updateFormBodySchema);

    return {
      form: await updateForm(params.id, body)
    };
  });

  app.delete("/:id", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, formParamsSchema);
    await deleteForm(params.id);

    return sendNoContent(reply);
  });

  app.post("/:id/fields", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, formParamsSchema);
    const body = parseBody(request, createFormFieldBodySchema);
    const field = await createFormField(params.id, body);

    return sendCreated(reply, { field });
  });

  app.patch("/:formId/fields/:fieldId", async (request) => {
    await requireAdmin(request);
    const params = parseParams(request, formFieldParamsSchema);
    const body = parseBody(request, updateFormFieldBodySchema);
    const field = await updateFormField(params.formId, params.fieldId, body);

    return { field };
  });

  app.delete("/:formId/fields/:fieldId", async (request, reply) => {
    await requireAdmin(request);
    const params = parseParams(request, formFieldParamsSchema);
    await deleteFormField(params.formId, params.fieldId);

    return sendNoContent(reply);
  });
};
