import Fastify from "fastify";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listPublicSections: vi.fn(),
  listSections: vi.fn(),
  getSection: vi.fn(),
  createSection: vi.fn(),
  updateSection: vi.fn(),
  deleteSection: vi.fn(),
  createSectionDocument: vi.fn(),
  updateSectionDocument: vi.fn(),
  deleteSectionDocument: vi.fn()
}));

vi.mock("../src/modules/auth/require-admin.js", () => ({
  requireAdmin: mocks.requireAdmin
}));

vi.mock("../src/modules/sections/sections.service.js", () => ({
  listPublicSections: mocks.listPublicSections,
  listSections: mocks.listSections,
  getSection: mocks.getSection,
  createSection: mocks.createSection,
  updateSection: mocks.updateSection,
  deleteSection: mocks.deleteSection,
  createSectionDocument: mocks.createSectionDocument,
  updateSectionDocument: mocks.updateSectionDocument,
  deleteSectionDocument: mocks.deleteSectionDocument
}));

const { sectionsRoutes } = await import(
  "../src/modules/sections/sections.routes.js"
);

async function buildTestApp() {
  const app = Fastify();
  await app.register(sectionsRoutes, { prefix: "/api/sections" });
  return app;
}

describe("sections routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns public sections without requiring admin", async () => {
    const app = await buildTestApp();
    mocks.listPublicSections.mockResolvedValueOnce([
      {
        id: "section-1",
        title: "Inici"
      }
    ]);

    const response = await app.inject({
      method: "GET",
      url: "/api/sections/public"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      sections: [
        {
          id: "section-1",
          title: "Inici"
        }
      ]
    });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();

    await app.close();
  });

  it("returns all sections for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.listSections.mockResolvedValueOnce([]);

    const response = await app.inject({
      method: "GET",
      url: "/api/sections"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      sections: []
    });
    expect(mocks.requireAdmin).toHaveBeenCalledTimes(1);

    await app.close();
  });

  it("creates a section for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createSection.mockResolvedValueOnce({
      id: "section-1",
      key: "extra",
      title: "Extra",
      slug: "extra"
    });

    const payload = {
      key: "extra",
      title: "Extra",
      slug: "extra"
    };
    const response = await app.inject({
      method: "POST",
      url: "/api/sections",
      payload
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      section: {
        id: "section-1",
        key: "extra",
        title: "Extra",
        slug: "extra"
      }
    });
    expect(mocks.createSection).toHaveBeenCalledWith(payload);

    await app.close();
  });

  it("updates a section for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateSection.mockResolvedValueOnce({
      id: "section-1",
      isVisible: false
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/sections/section-1",
      payload: {
        isVisible: false
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      section: {
        id: "section-1",
        isVisible: false
      }
    });
    expect(mocks.updateSection).toHaveBeenCalledWith("section-1", {
      isVisible: false
    });

    await app.close();
  });

  it("deletes a section for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteSection.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/sections/section-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteSection).toHaveBeenCalledWith("section-1");

    await app.close();
  });

  it("creates a section document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.createSectionDocument.mockResolvedValueOnce({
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
      url: "/api/sections/section-1/documents",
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
    expect(mocks.createSectionDocument).toHaveBeenCalledWith(
      "section-1",
      payload
    );

    await app.close();
  });

  it("updates a section document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.updateSectionDocument.mockResolvedValueOnce({
      id: "doc-1",
      title: "Updated"
    });

    const response = await app.inject({
      method: "PATCH",
      url: "/api/sections/section-1/documents/doc-1",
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
    expect(mocks.updateSectionDocument).toHaveBeenCalledWith(
      "section-1",
      "doc-1",
      {
        title: "Updated"
      }
    );

    await app.close();
  });

  it("deletes a section document for admins", async () => {
    const app = await buildTestApp();
    mocks.requireAdmin.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
    mocks.deleteSectionDocument.mockResolvedValueOnce(undefined);

    const response = await app.inject({
      method: "DELETE",
      url: "/api/sections/section-1/documents/doc-1"
    });

    expect(response.statusCode).toBe(204);
    expect(mocks.deleteSectionDocument).toHaveBeenCalledWith(
      "section-1",
      "doc-1"
    );

    await app.close();
  });
});
