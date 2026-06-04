import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    activity: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    activityDocument: {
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
  createActivity,
  createActivityDocument,
  deleteActivity,
  deleteActivityDocument,
  getActivity,
  listActivities,
  listPublicActivities,
  updateActivity,
  updateActivityDocument
} = await import("../src/modules/activities/activities.service.js");

describe("activities service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists published public activities by type", async () => {
    mocks.prisma.activity.findMany.mockResolvedValueOnce([]);

    await listPublicActivities({ type: "SUMMER_CAMP" });

    expect(mocks.prisma.activity.findMany).toHaveBeenCalledWith({
      where: {
        isPublished: true,
        type: "SUMMER_CAMP"
      },
      orderBy: [{ startsAt: "asc" }, { createdAt: "asc" }],
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        },
        academicYear: true,
        registrationForm: true
      }
    });
  });

  it("lists admin activities with filters", async () => {
    mocks.prisma.activity.findMany.mockResolvedValueOnce([]);

    await listActivities({
      type: "PASTORETS",
      academicYearId: "year-1"
    });

    expect(mocks.prisma.activity.findMany).toHaveBeenCalledWith({
      where: {
        type: "PASTORETS",
        academicYearId: "year-1"
      },
      orderBy: [{ startsAt: "asc" }, { createdAt: "asc" }],
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        },
        academicYear: true,
        registrationForm: true
      }
    });
  });

  it("returns an activity by id", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      id: "activity-1"
    });

    await expect(getActivity("activity-1")).resolves.toEqual({
      id: "activity-1"
    });
  });

  it("throws when an activity does not exist", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce(null);

    await expect(getActivity("missing")).rejects.toThrow("Activity not found");
  });

  it("creates an activity with normalized slug and dates", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce(null);
    mocks.prisma.activity.create.mockResolvedValueOnce({
      id: "activity-1"
    });

    await createActivity({
      academicYearId: "year-1",
      type: "SUMMER_CAMP",
      title: "Colònies",
      slug: " Colonies ",
      startsAt: "2026-07-12T00:00:00.000Z",
      endsAt: "2026-07-19T00:00:00.000Z",
      isPublished: true
    });

    expect(mocks.prisma.activity.create).toHaveBeenCalledWith({
      data: {
        academicYearId: "year-1",
        type: "SUMMER_CAMP",
        title: "Colònies",
        slug: "colonies",
        description: undefined,
        startsAt: new Date("2026-07-12T00:00:00.000Z"),
        endsAt: new Date("2026-07-19T00:00:00.000Z"),
        isPublished: true,
        registrationOpen: false,
        registrationFormId: undefined
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        },
        academicYear: true,
        registrationForm: true
      }
    });
  });

  it("rejects duplicated activity slugs", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      id: "existing"
    });

    await expect(
      createActivity({
        academicYearId: "year-1",
        type: "EXTRA",
        title: "Extra",
        slug: "extra"
      })
    ).rejects.toThrow("Activity slug already exists");
  });

  it("updates an activity after checking slug conflicts", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      id: "activity-1"
    });
    mocks.prisma.activity.findFirst.mockResolvedValueOnce(null);
    mocks.prisma.activity.update.mockResolvedValueOnce({
      id: "activity-1",
      title: "Updated"
    });

    await updateActivity("activity-1", {
      title: "Updated",
      slug: " Updated "
    });

    expect(mocks.prisma.activity.update).toHaveBeenCalledWith({
      where: { id: "activity-1" },
      data: {
        title: "Updated",
        slug: "updated",
        startsAt: undefined,
        endsAt: undefined
      },
      include: {
        documents: {
          orderBy: {
            sortOrder: "asc"
          }
        },
        academicYear: true,
        registrationForm: true
      }
    });
  });

  it("deletes an existing activity", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      id: "activity-1"
    });
    mocks.prisma.activity.delete.mockResolvedValueOnce({
      id: "activity-1"
    });

    await deleteActivity("activity-1");

    expect(mocks.prisma.activity.delete).toHaveBeenCalledWith({
      where: { id: "activity-1" }
    });
  });

  it("creates an activity document", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      id: "activity-1"
    });
    mocks.prisma.activityDocument.create.mockResolvedValueOnce({
      id: "doc-1"
    });

    await createActivityDocument("activity-1", {
      title: "PDF",
      fileUrl: "/files/info.pdf"
    });

    expect(mocks.prisma.activityDocument.create).toHaveBeenCalledWith({
      data: {
        activityId: "activity-1",
        title: "PDF",
        fileUrl: "/files/info.pdf",
        fileName: undefined,
        sortOrder: 0
      }
    });
  });

  it("updates an activity document", async () => {
    mocks.prisma.activityDocument.findFirst.mockResolvedValueOnce({
      id: "doc-1"
    });
    mocks.prisma.activityDocument.update.mockResolvedValueOnce({
      id: "doc-1",
      title: "Updated PDF"
    });

    await updateActivityDocument("activity-1", "doc-1", {
      title: "Updated PDF"
    });

    expect(mocks.prisma.activityDocument.update).toHaveBeenCalledWith({
      where: { id: "doc-1" },
      data: {
        title: "Updated PDF"
      }
    });
  });

  it("deletes an activity document", async () => {
    mocks.prisma.activityDocument.findFirst.mockResolvedValueOnce({
      id: "doc-1"
    });
    mocks.prisma.activityDocument.delete.mockResolvedValueOnce({
      id: "doc-1"
    });

    await deleteActivityDocument("activity-1", "doc-1");

    expect(mocks.prisma.activityDocument.delete).toHaveBeenCalledWith({
      where: { id: "doc-1" }
    });
  });
});
