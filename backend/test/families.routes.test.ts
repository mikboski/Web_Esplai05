import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listFamilies: vi.fn(),
  getFamily: vi.fn(),
  createFamily: vi.fn(),
  updateFamily: vi.fn(),
  deleteFamily: vi.fn(),
  createGuardian: vi.fn(),
  updateGuardian: vi.fn(),
  deleteGuardian: vi.fn(),
  createChild: vi.fn(),
  updateChild: vi.fn(),
  deleteChild: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/families/families.service.js", () => ({
  listFamilies: mocks.listFamilies,
  getFamily: mocks.getFamily,
  createFamily: mocks.createFamily,
  updateFamily: mocks.updateFamily,
  deleteFamily: mocks.deleteFamily,
  createGuardian: mocks.createGuardian,
  updateGuardian: mocks.updateGuardian,
  deleteGuardian: mocks.deleteGuardian,
  createChild: mocks.createChild,
  updateChild: mocks.updateChild,
  deleteChild: mocks.deleteChild
}));

const { familiesRoutes } = await import(
  "../src/modules/families/families.routes.js"
);

async function buildTestApp() {
  const app = Fastify();
  await app.register(familiesRoutes, { prefix: "/api/families" });
  return app;
}

describe("families routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists families for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listFamilies.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/families"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ families: [] });

    await app.close();
  });

  it("creates a family for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createFamily.mockResolvedValueOnce({
      id: "family-1",
      displayName: "Família Example"
    });

    const payload = {
      displayName: "Família Example"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/families",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      family: {
        id: "family-1",
        displayName: "Família Example"
      }
    });
    expect(mocks.createFamily).toHaveBeenCalledWith(payload);

    await app.close();
  });

  it("updates a family for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateFamily.mockResolvedValueOnce({
      id: "family-1",
      notes: "Updated"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/families/family-1",
      payload: {
        notes: "Updated"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(mocks.updateFamily).toHaveBeenCalledWith("family-1", {
      notes: "Updated"
    });

    await app.close();
  });

  it("deletes a family for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteFamily.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/families/family-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteFamily).toHaveBeenCalledWith("family-1");

    await app.close();
  });

  it("creates a guardian for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createGuardian.mockResolvedValueOnce({
      id: "guardian-1"
    });

    const payload = {
      firstName: "Mare",
      lastName: "Example"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/families/family-1/guardians",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(mocks.createGuardian).toHaveBeenCalledWith("family-1", payload);

    await app.close();
  });

  it("updates a guardian for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateGuardian.mockResolvedValueOnce({
      id: "guardian-1"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/families/family-1/guardians/guardian-1",
      payload: {
        phone: "600000000"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(mocks.updateGuardian).toHaveBeenCalledWith(
      "family-1",
      "guardian-1",
      {
        phone: "600000000"
      }
    );

    await app.close();
  });

  it("deletes a guardian for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteGuardian.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/families/family-1/guardians/guardian-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteGuardian).toHaveBeenCalledWith(
      "family-1",
      "guardian-1"
    );

    await app.close();
  });

  it("creates a child for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createChild.mockResolvedValueOnce({
      id: "child-1"
    });

    const payload = {
      firstName: "Infant",
      lastName: "Example"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/families/family-1/children",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(mocks.createChild).toHaveBeenCalledWith("family-1", payload);

    await app.close();
  });

  it("updates a child for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateChild.mockResolvedValueOnce({
      id: "child-1"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/families/family-1/children/child-1",
      payload: {
        notes: "Updated"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(mocks.updateChild).toHaveBeenCalledWith("family-1", "child-1", {
      notes: "Updated"
    });

    await app.close();
  });

  it("deletes a child for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteChild.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/families/family-1/children/child-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteChild).toHaveBeenCalledWith("family-1", "child-1");

    await app.close();
  });
});
