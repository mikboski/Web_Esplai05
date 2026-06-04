import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      create: vi.fn()
    }
  }
}));

vi.mock("../src/shared/prisma.js", () => ({
  prisma: mocks.prisma
}));

const { inviteAdmin, listAdmins } = await import(
  "../src/modules/users/users.service.js"
);

describe("users service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists admins ordered by creation date", async () => {
    mocks.prisma.user.findMany.mockResolvedValueOnce([
      {
        id: "admin-1",
        email: "admin@example.org"
      }
    ]);

    await expect(listAdmins()).resolves.toEqual([
      {
        id: "admin-1",
        email: "admin@example.org"
      }
    ]);

    expect(mocks.prisma.user.findMany).toHaveBeenCalledWith({
      where: {
        role: "ADMIN"
      },
      orderBy: {
        createdAt: "asc"
      },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        lastLoginAt: true,
        createdAt: true
      }
    });
  });

  it("creates an invited admin with a normalized email", async () => {
    mocks.prisma.user.findUnique.mockResolvedValueOnce(null);
    mocks.prisma.user.create.mockResolvedValueOnce({
      id: "admin-2",
      email: "new.admin@example.org",
      role: "ADMIN",
      status: "INVITED",
      invitedById: "admin-1"
    });

    await inviteAdmin(" New.Admin@Example.ORG ", "admin-1");

    expect(mocks.prisma.user.create).toHaveBeenCalledWith({
      data: {
        email: "new.admin@example.org",
        role: "ADMIN",
        status: "INVITED",
        invitedById: "admin-1"
      }
    });
  });

  it("promotes an existing normal user to admin", async () => {
    mocks.prisma.user.findUnique.mockResolvedValueOnce({
      id: "user-1",
      email: "user@example.org",
      role: "USER"
    });
    mocks.prisma.user.update.mockResolvedValueOnce({
      id: "user-1",
      email: "user@example.org",
      role: "ADMIN"
    });

    await inviteAdmin("user@example.org", "admin-1");

    expect(mocks.prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        role: "ADMIN",
        status: "INVITED",
        invitedById: "admin-1"
      }
    });
  });

  it("rejects an email that is already admin", async () => {
    mocks.prisma.user.findUnique.mockResolvedValueOnce({
      id: "admin-2",
      email: "admin2@example.org",
      role: "ADMIN"
    });

    await expect(inviteAdmin("admin2@example.org", "admin-1")).rejects.toThrow(
      "This email is already an admin"
    );
  });
});
