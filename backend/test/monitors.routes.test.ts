import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listPublicMonitors: vi.fn(),
  listMonitors: vi.fn(),
  getMonitor: vi.fn(),
  createMonitor: vi.fn(),
  updateMonitor: vi.fn(),
  deleteMonitor: vi.fn(),
  createMonitorAssignment: vi.fn(),
  deleteMonitorAssignment: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/monitors/monitors.service.js", () => ({
  listPublicMonitors: mocks.listPublicMonitors,
  listMonitors: mocks.listMonitors,
  getMonitor: mocks.getMonitor,
  createMonitor: mocks.createMonitor,
  updateMonitor: mocks.updateMonitor,
  deleteMonitor: mocks.deleteMonitor,
  createMonitorAssignment: mocks.createMonitorAssignment,
  deleteMonitorAssignment: mocks.deleteMonitorAssignment
}));

const { monitorsRoutes } = await import(
  "../src/modules/monitors/monitors.routes.js"
);

async function buildTestApp() {
  const app = Fastify();
  await app.register(monitorsRoutes, { prefix: "/api/monitors" });
  return app;
}

describe("monitors routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns public monitors without requiring admin", async () => {
    const app = await buildTestApp();
    mocks.listPublicMonitors.mockResolvedValueOnce([
      {
        id: "monitor-1",
        firstName: "Anna"
      }
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/monitors/public"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      monitors: [
        {
          id: "monitor-1",
          firstName: "Anna"
        }
      ]
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();

    await app.close();
  });

  it("lists monitors for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listMonitors.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/monitors"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ monitors: [] });

    await app.close();
  });

  it("creates a monitor for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createMonitor.mockResolvedValueOnce({
      id: "monitor-1",
      firstName: "Anna"
    });

    const payload = {
      firstName: "Anna",
      lastName: "Example"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/monitors",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      monitor: {
        id: "monitor-1",
        firstName: "Anna"
      }
    });
    expect(mocks.createMonitor).toHaveBeenCalledWith(payload);

    await app.close();
  });

  it("updates a monitor for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateMonitor.mockResolvedValueOnce({
      id: "monitor-1",
      isActive: false
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/monitors/monitor-1",
      payload: {
        isActive: false
      }
    });

    expect(response.statusCode).toBe(200);
    expect(mocks.updateMonitor).toHaveBeenCalledWith("monitor-1", {
      isActive: false
    });

    await app.close();
  });

  it("deletes a monitor for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteMonitor.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/monitors/monitor-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteMonitor).toHaveBeenCalledWith("monitor-1");

    await app.close();
  });

  it("creates an assignment for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createMonitorAssignment.mockResolvedValueOnce({
      id: "assignment-1",
      groupId: "group-1"
    });

    const payload = {
      groupId: "group-1",
      role: "Monitor"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/monitors/monitor-1/assignments",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      assignment: {
        id: "assignment-1",
        groupId: "group-1"
      }
    });
    expect(mocks.createMonitorAssignment).toHaveBeenCalledWith(
      "monitor-1",
      payload
    );

    await app.close();
  });

  it("deletes an assignment for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteMonitorAssignment.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/monitors/monitor-1/assignments/assignment-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteMonitorAssignment).toHaveBeenCalledWith(
      "monitor-1",
      "assignment-1"
    );

    await app.close();
  });
});
