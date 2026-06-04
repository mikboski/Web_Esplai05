import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    websiteSection: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    sectionDocument: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

vi.mock("../src/shared/prisma.js", () => ({
  prisma: mocks.prisma
}));

const {
  createSection,
  createSectionDocument,
  deleteSection,
  deleteSectionDocument,
  getSection,
  listPublicSections,
  listSections,
  updateSection,
  updateSectionDocument
} = await import("../src/modules/sections/sections.service.js");

describe("sections service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists visible public sections ordered by sort order", async () => {
    mocks.prisma.websiteSection.findMany.mockResolvedValueOnce([]);

    await listPublicSections();

    expect(mocks.prisma.websiteSection.findMany).toHaveBeenCalledWith({
      where: {
        isVisible: true
      },
      orderBy: {
        sortOrder: "asc"
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("lists all sections for admins", async () => {
    mocks.prisma.websiteSection.findMany.mockResolvedValueOnce([]);

    await listSections();

    expect(mocks.prisma.websiteSection.findMany).toHaveBeenCalledWith({
      orderBy: {
        sortOrder: "asc"
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("returns a section by id", async () => {
    mocks.prisma.websiteSection.findUnique.mockResolvedValueOnce({
      id: "section-1"
    });

    await expect(getSection("section-1")).resolves.toEqual({
      id: "section-1"
    });
  });

  it("throws when a section does not exist", async () => {
    mocks.prisma.websiteSection.findUnique.mockResolvedValueOnce(null);

    await expect(getSection("missing")).rejects.toThrow("Section not found");
  });

  it("creates a section with normalized key and slug", async () => {
    mocks.prisma.websiteSection.findFirst.mockResolvedValueOnce(null);
    mocks.prisma.websiteSection.create.mockResolvedValueOnce({
      id: "section-1",
      key: "new-section",
      slug: "new-section"
    });

    await createSection({
      key: " New-Section ",
      title: "New section",
      slug: " New-Section "
    });

    expect(mocks.prisma.websiteSection.create).toHaveBeenCalledWith({
      data: {
        key: "new-section",
        title: "New section",
        slug: "new-section",
        isVisible: true,
        sortOrder: 0,
        summary: undefined,
        content: undefined,
        registrationFormId: undefined
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("rejects duplicated section key or slug", async () => {
    mocks.prisma.websiteSection.findFirst.mockResolvedValueOnce({
      id: "existing"
    });

    await expect(
      createSection({
        key: "home",
        title: "Home",
        slug: "home"
      })
    ).rejects.toThrow("Section key or slug already exists");
  });

  it("updates a section after checking slug conflicts", async () => {
    mocks.prisma.websiteSection.findUnique.mockResolvedValueOnce({
      id: "section-1"
    });
    mocks.prisma.websiteSection.findFirst.mockResolvedValueOnce(null);
    mocks.prisma.websiteSection.update.mockResolvedValueOnce({
      id: "section-1",
      title: "Updated"
    });

    await updateSection("section-1", {
      title: "Updated",
      slug: " Updated "
    });

    expect(mocks.prisma.websiteSection.update).toHaveBeenCalledWith({
      where: { id: "section-1" },
      data: {
        title: "Updated",
        slug: "updated"
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("deletes an existing section", async () => {
    mocks.prisma.websiteSection.findUnique.mockResolvedValueOnce({
      id: "section-1"
    });
    mocks.prisma.websiteSection.delete.mockResolvedValueOnce({
      id: "section-1"
    });

    await deleteSection("section-1");

    expect(mocks.prisma.websiteSection.delete).toHaveBeenCalledWith({
      where: { id: "section-1" }
    });
  });

  it("creates a section document", async () => {
    mocks.prisma.websiteSection.findUnique.mockResolvedValueOnce({
      id: "section-1"
    });
    mocks.prisma.sectionDocument.create.mockResolvedValueOnce({
      id: "doc-1"
    });

    await createSectionDocument("section-1", {
      title: "PDF",
      fileUrl: "/files/info.pdf"
    });

    expect(mocks.prisma.sectionDocument.create).toHaveBeenCalledWith({
      data: {
        sectionId: "section-1",
        title: "PDF",
        fileUrl: "/files/info.pdf",
        fileName: undefined,
        sortOrder: 0
      }
    });
  });

  it("updates a section document", async () => {
    mocks.prisma.sectionDocument.findFirst.mockResolvedValueOnce({
      id: "doc-1"
    });
    mocks.prisma.sectionDocument.update.mockResolvedValueOnce({
      id: "doc-1",
      title: "Updated PDF"
    });

    await updateSectionDocument("section-1", "doc-1", {
      title: "Updated PDF"
    });

    expect(mocks.prisma.sectionDocument.update).toHaveBeenCalledWith({
      where: { id: "doc-1" },
      data: {
        title: "Updated PDF"
      }
    });
  });

  it("deletes a section document", async () => {
    mocks.prisma.sectionDocument.findFirst.mockResolvedValueOnce({
      id: "doc-1"
    });
    mocks.prisma.sectionDocument.delete.mockResolvedValueOnce({
      id: "doc-1"
    });

    await deleteSectionDocument("section-1", "doc-1");

    expect(mocks.prisma.sectionDocument.delete).toHaveBeenCalledWith({
      where: { id: "doc-1" }
    });
  });
});
