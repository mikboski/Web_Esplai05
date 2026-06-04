import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    family: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    guardian: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    child: {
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
  createChild,
  createFamily,
  createGuardian,
  deleteChild,
  deleteFamily,
  deleteGuardian,
  getFamily,
  listFamilies,
  updateChild,
  updateFamily,
  updateGuardian
} = await import("../src/modules/families/families.service.js");

describe("families service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists families with guardians and children", async () => {
    mocks.prisma.family.findMany.mockResolvedValueOnce([]);

    await listFamilies();

    expect(mocks.prisma.family.findMany).toHaveBeenCalledWith({
      orderBy: [{ displayName: "asc" }],
      include: {
        guardians: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
        },
        children: {
          orderBy: [{ lastName: "asc" }, { firstName: "asc" }]
        }
      }
    });
  });

  it("returns a family by id", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce({
      id: "family-1"
    });

    await expect(getFamily("family-1")).resolves.toEqual({
      id: "family-1"
    });
  });

  it("throws when a family does not exist", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce(null);

    await expect(getFamily("missing")).rejects.toThrow("Family not found");
  });

  it("creates a family", async () => {
    mocks.prisma.family.create.mockResolvedValueOnce({
      id: "family-1"
    });

    await createFamily({
      displayName: "Família Example"
    });

    expect(mocks.prisma.family.create).toHaveBeenCalledWith({
      data: {
        displayName: "Família Example",
        bankAccountIban: undefined,
        notes: undefined
      },
      include: {
        guardians: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
        },
        children: {
          orderBy: [{ lastName: "asc" }, { firstName: "asc" }]
        }
      }
    });
  });

  it("updates an existing family", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce({
      id: "family-1"
    });
    mocks.prisma.family.update.mockResolvedValueOnce({
      id: "family-1",
      notes: "Updated"
    });

    await updateFamily("family-1", {
      notes: "Updated"
    });

    expect(mocks.prisma.family.update).toHaveBeenCalledWith({
      where: { id: "family-1" },
      data: {
        notes: "Updated"
      },
      include: {
        guardians: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }]
        },
        children: {
          orderBy: [{ lastName: "asc" }, { firstName: "asc" }]
        }
      }
    });
  });

  it("deletes an existing family", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce({
      id: "family-1"
    });
    mocks.prisma.family.delete.mockResolvedValueOnce({
      id: "family-1"
    });

    await deleteFamily("family-1");

    expect(mocks.prisma.family.delete).toHaveBeenCalledWith({
      where: { id: "family-1" }
    });
  });

  it("creates a guardian with normalized email", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce({
      id: "family-1"
    });
    mocks.prisma.guardian.create.mockResolvedValueOnce({
      id: "guardian-1"
    });

    await createGuardian("family-1", {
      firstName: "Mare",
      lastName: "Example",
      email: " Mare@Example.ORG ",
      isPrimary: true
    });

    expect(mocks.prisma.guardian.create).toHaveBeenCalledWith({
      data: {
        familyId: "family-1",
        firstName: "Mare",
        lastName: "Example",
        email: "mare@example.org",
        phone: undefined,
        isPrimary: true
      }
    });
  });

  it("updates an existing guardian", async () => {
    mocks.prisma.guardian.findFirst.mockResolvedValueOnce({
      id: "guardian-1"
    });
    mocks.prisma.guardian.update.mockResolvedValueOnce({
      id: "guardian-1"
    });

    await updateGuardian("family-1", "guardian-1", {
      email: "PARE@EXAMPLE.ORG"
    });

    expect(mocks.prisma.guardian.update).toHaveBeenCalledWith({
      where: { id: "guardian-1" },
      data: {
        email: "pare@example.org"
      }
    });
  });

  it("deletes an existing guardian", async () => {
    mocks.prisma.guardian.findFirst.mockResolvedValueOnce({
      id: "guardian-1"
    });
    mocks.prisma.guardian.delete.mockResolvedValueOnce({
      id: "guardian-1"
    });

    await deleteGuardian("family-1", "guardian-1");

    expect(mocks.prisma.guardian.delete).toHaveBeenCalledWith({
      where: { id: "guardian-1" }
    });
  });

  it("creates a child with parsed birth date", async () => {
    mocks.prisma.family.findUnique.mockResolvedValueOnce({
      id: "family-1"
    });
    mocks.prisma.child.create.mockResolvedValueOnce({
      id: "child-1"
    });

    await createChild("family-1", {
      firstName: "Infant",
      lastName: "Example",
      birthDate: "2018-05-01T00:00:00.000Z"
    });

    expect(mocks.prisma.child.create).toHaveBeenCalledWith({
      data: {
        familyId: "family-1",
        firstName: "Infant",
        lastName: "Example",
        birthDate: new Date("2018-05-01T00:00:00.000Z"),
        notes: undefined
      }
    });
  });

  it("updates an existing child", async () => {
    mocks.prisma.child.findFirst.mockResolvedValueOnce({
      id: "child-1"
    });
    mocks.prisma.child.update.mockResolvedValueOnce({
      id: "child-1"
    });

    await updateChild("family-1", "child-1", {
      notes: "Updated"
    });

    expect(mocks.prisma.child.update).toHaveBeenCalledWith({
      where: { id: "child-1" },
      data: {
        notes: "Updated",
        birthDate: undefined
      }
    });
  });

  it("deletes an existing child", async () => {
    mocks.prisma.child.findFirst.mockResolvedValueOnce({
      id: "child-1"
    });
    mocks.prisma.child.delete.mockResolvedValueOnce({
      id: "child-1"
    });

    await deleteChild("family-1", "child-1");

    expect(mocks.prisma.child.delete).toHaveBeenCalledWith({
      where: { id: "child-1" }
    });
  });
});
