import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listForms: vi.fn(),
  getForm: vi.fn(),
  getPublicForm: vi.fn(),
  createForm: vi.fn(),
  updateForm: vi.fn(),
  deleteForm: vi.fn(),
  createFormField: vi.fn(),
  updateFormField: vi.fn(),
  deleteFormField: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/forms/forms.service.js", () => ({
  listForms: mocks.listForms,
  getForm: mocks.getForm,
  getPublicForm: mocks.getPublicForm,
  createForm: mocks.createForm,
  updateForm: mocks.updateForm,
  deleteForm: mocks.deleteForm,
  createFormField: mocks.createFormField,
  updateFormField: mocks.updateFormField,
  deleteFormField: mocks.deleteFormField
}));

const { formsRoutes } = await import("../src/modules/forms/forms.routes.js");

async function buildTestApp() {
  const app = Fastify();
  await app.register(formsRoutes, { prefix: "/api/forms" });
  return app;
}

describe("forms routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a public active form without requiring admin", async () => {
    const app = await buildTestApp();
    mocks.getPublicForm.mockResolvedValueOnce({
      id: "form-1",
      name: "Inscripció"
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/forms/form-1/public"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      form: {
        id: "form-1",
        name: "Inscripció"
      }
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
    expect(mocks.getPublicForm).toHaveBeenCalledWith("form-1");

    await app.close();
  });

  it("lists forms for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listForms.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/forms"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ forms: [] });

    await app.close();
  });

  it("creates a form for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createForm.mockResolvedValueOnce({
      id: "form-1",
      name: "Inscripció"
    });

    const payload = {
      name: "Inscripció"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/forms",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      form: {
        id: "form-1",
        name: "Inscripció"
      }
    });
    expect(mocks.createForm).toHaveBeenCalledWith(payload);

    await app.close();
  });

  it("updates a form for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateForm.mockResolvedValueOnce({
      id: "form-1",
      isActive: false
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/forms/form-1",
      payload: {
        isActive: false
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      form: {
        id: "form-1",
        isActive: false
      }
    });
    expect(mocks.updateForm).toHaveBeenCalledWith("form-1", {
      isActive: false
    });

    await app.close();
  });

  it("deletes a form for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteForm.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/forms/form-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteForm).toHaveBeenCalledWith("form-1");

    await app.close();
  });

  it("creates a field for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createFormField.mockResolvedValueOnce({
      id: "field-1",
      key: "email"
    });

    const payload = {
      key: "email",
      label: "Email",
      type: "EMAIL"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/forms/form-1/fields",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      field: {
        id: "field-1",
        key: "email"
      }
    });
    expect(mocks.createFormField).toHaveBeenCalledWith("form-1", payload);

    await app.close();
  });

  it("updates a field for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateFormField.mockResolvedValueOnce({
      id: "field-1",
      label: "Updated"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/forms/form-1/fields/field-1",
      payload: {
        label: "Updated"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      field: {
        id: "field-1",
        label: "Updated"
      }
    });
    expect(mocks.updateFormField).toHaveBeenCalledWith(
      "form-1",
      "field-1",
      {
        label: "Updated"
      }
    );

    await app.close();
  });

  it("deletes a field for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteFormField.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/forms/form-1/fields/field-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteFormField).toHaveBeenCalledWith("form-1", "field-1");

    await app.close();
  });
});
