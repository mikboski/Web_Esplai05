import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listAdmins: vi.fn(),
  inviteAdmin: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/users/users.service.js", () => ({
  listAdmins: mocks.listAdmins,
  inviteAdmin: mocks.inviteAdmin
}));

const { usersRoutes } = await import("../src/modules/users/users.routes.js");

describe("users routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists admins for an authenticated admin", async () => {
    const app = Fastify();
    await app.register(usersRoutes, { prefix: "/api/users" });

    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listAdmins.mockResolvedValueOnce([
      {
        id: "admin-1",
        email: "admin@example.org"
      }
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/users/admins"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      admins: [
        {
          id: "admin-1",
          email: "admin@example.org"
        }
      ]
    });

    await app.close();
  });

  it("invites a new admin for an authenticated admin", async () => {
    const app = Fastify();
    await app.register(usersRoutes, { prefix: "/api/users" });

    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.inviteAdmin.mockResolvedValueOnce({
      id: "admin-2",
      email: "new.admin@example.org"
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/users/admins",
      payload: {
        email: "new.admin@example.org"
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      admin: {
        id: "admin-2",
        email: "new.admin@example.org"
      }
    });
    expect(mocks.inviteAdmin).toHaveBeenCalledWith(
      "new.admin@example.org",
      "admin-1"
    );

    await app.close();
  });
});
