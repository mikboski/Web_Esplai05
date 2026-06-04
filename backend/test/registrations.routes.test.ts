import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  createPublicRegistration: vi.fn(),
  listRegistrations: vi.fn(),
  getRegistration: vi.fn(),
  updateRegistrationStatus: vi.fn(),
  deleteRegistration: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/registrations/registrations.service.js", () => ({
  createPublicRegistration: mocks.createPublicRegistration,
  listRegistrations: mocks.listRegistrations,
  getRegistration: mocks.getRegistration,
  updateRegistrationStatus: mocks.updateRegistrationStatus,
  deleteRegistration: mocks.deleteRegistration
}));

const { registrationsRoutes } = await import(
  "../src/modules/registrations/registrations.routes.js"
);

async function buildTestApp() {
  const app = Fastify();
  await app.register(registrationsRoutes, { prefix: "/api/registrations" });
  return app;
}

const publicPayload = {
  activityId: "activity-1",
  family: {
    displayName: "Família Example",
    guardians: [
      {
        firstName: "Mare",
        lastName: "Example"
      }
    ]
  },
  child: {
    firstName: "Infant",
    lastName: "Example"
  },
  answers: []
};

describe("registrations routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a public registration without requiring admin", async () => {
    const app = await buildTestApp();
    mocks.createPublicRegistration.mockResolvedValueOnce({
      id: "registration-1"
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/registrations",
      payload: publicPayload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      registration: {
        id: "registration-1"
      }
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
    expect(mocks.createPublicRegistration).toHaveBeenCalledWith(publicPayload);

    await app.close();
  });

  it("lists registrations for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listRegistrations.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/registrations?activityId=activity-1&status=SUBMITTED"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      registrations: []
    });
    expect(mocks.listRegistrations).toHaveBeenCalledWith({
      activityId: "activity-1",
      status: "SUBMITTED"
    });

    await app.close();
  });

  it("returns a registration for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.getRegistration.mockResolvedValueOnce({
      id: "registration-1"
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/registrations/registration-1"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      registration: {
        id: "registration-1"
      }
    });

    await app.close();
  });

  it("updates registration status for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateRegistrationStatus.mockResolvedValueOnce({
      id: "registration-1",
      status: "CONFIRMED"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/registrations/registration-1/status",
      payload: {
        status: "CONFIRMED"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      registration: {
        id: "registration-1",
        status: "CONFIRMED"
      }
    });
    expect(mocks.updateRegistrationStatus).toHaveBeenCalledWith(
      "registration-1",
      {
        status: "CONFIRMED"
      }
    );

    await app.close();
  });

  it("deletes a registration for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteRegistration.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/registrations/registration-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteRegistration).toHaveBeenCalledWith("registration-1");

    await app.close();
  });
});
