import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listPublicActivities: vi.fn(),
  listActivities: vi.fn(),
  getActivity: vi.fn(),
  createActivity: vi.fn(),
  updateActivity: vi.fn(),
  deleteActivity: vi.fn(),
  createActivityDocument: vi.fn(),
  updateActivityDocument: vi.fn(),
  deleteActivityDocument: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/activities/activities.service.js", () => ({
  listPublicActivities: mocks.listPublicActivities,
  listActivities: mocks.listActivities,
  getActivity: mocks.getActivity,
  createActivity: mocks.createActivity,
  updateActivity: mocks.updateActivity,
  deleteActivity: mocks.deleteActivity,
  createActivityDocument: mocks.createActivityDocument,
  updateActivityDocument: mocks.updateActivityDocument,
  deleteActivityDocument: mocks.deleteActivityDocument
}));

const { activitiesRoutes } = await import(
  "../src/modules/activities/activities.routes.js"
);

async function buildTestApp() {
  const app = Fastify();
  await app.register(activitiesRoutes, { prefix: "/api/activities" });
  return app;
}

describe("activities routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns public activities without requiring admin", async () => {
    const app = await buildTestApp();
    mocks.listPublicActivities.mockResolvedValueOnce([
      {
        id: "activity-1",
        title: "Colònies"
      }
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/activities/public?type=SUMMER_CAMP"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      activities: [
        {
          id: "activity-1",
          title: "Colònies"
        }
      ]
    });
    expect(mocks.listPublicActivities).toHaveBeenCalledWith({
      type: "SUMMER_CAMP"
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();

    await app.close();
  });

  it("returns all activities for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listActivities.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/activities?type=PASTORETS&academicYearId=year-1"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      activities: []
    });
    expect(mocks.listActivities).toHaveBeenCalledWith({
      type: "PASTORETS",
      academicYearId: "year-1"
    });

    await app.close();
  });

  it("creates an activity for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createActivity.mockResolvedValueOnce({
      id: "activity-1",
      title: "Excursió"
    });

    const payload = {
      academicYearId: "year-1",
      type: "EXCURSION",
      title: "Excursió",
      slug: "excursio"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/activities",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      activity: {
        id: "activity-1",
        title: "Excursió"
      }
    });
    expect(mocks.createActivity).toHaveBeenCalledWith(payload);

    await app.close();
  });

  it("updates an activity for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateActivity.mockResolvedValueOnce({
      id: "activity-1",
      isPublished: true
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/activities/activity-1",
      payload: {
        isPublished: true
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      activity: {
        id: "activity-1",
        isPublished: true
      }
    });
    expect(mocks.updateActivity).toHaveBeenCalledWith("activity-1", {
      isPublished: true
    });

    await app.close();
  });

  it("deletes an activity for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteActivity.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/activities/activity-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteActivity).toHaveBeenCalledWith("activity-1");

    await app.close();
  });

  it("creates an activity document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createActivityDocument.mockResolvedValueOnce({
      id: "doc-1",
      title: "Info",
      fileUrl: "/docs/info.pdf"
    });

    const payload = {
      title: "Info",
      fileUrl: "/docs/info.pdf"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/activities/activity-1/documents",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      document: {
        id: "doc-1",
        title: "Info",
        fileUrl: "/docs/info.pdf"
      }
    });
    expect(mocks.createActivityDocument).toHaveBeenCalledWith(
      "activity-1",
      payload
    );

    await app.close();
  });

  it("updates an activity document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateActivityDocument.mockResolvedValueOnce({
      id: "doc-1",
      title: "Updated"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/activities/activity-1/documents/doc-1",
      payload: {
        title: "Updated"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      document: {
        id: "doc-1",
        title: "Updated"
      }
    });
    expect(mocks.updateActivityDocument).toHaveBeenCalledWith(
      "activity-1",
      "doc-1",
      {
        title: "Updated"
      }
    );

    await app.close();
  });

  it("deletes an activity document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteActivityDocument.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/activities/activity-1/documents/doc-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteActivityDocument).toHaveBeenCalledWith(
      "activity-1",
      "doc-1"
    );

    await app.close();
  });
});
