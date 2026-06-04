import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    monitor: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    courseGroup: {
      findUnique: vi.fn()
    },
    monitorAssignment: {
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn()
    }
  }
}));

vi.mock("../src/shared/prisma.js", () => ({
  prisma: mocks.prisma
}));

const {
  createMonitor,
  createMonitorAssignment,
  deleteMonitor,
  deleteMonitorAssignment,
  getMonitor,
  listMonitors,
  listPublicMonitors,
  updateMonitor
} = await import("../src/modules/monitors/monitors.service.js");

describe("monitors service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists active public monitors", async () => {
    mocks.prisma.monitor.findMany.mockResolvedValueOnce([]);

    await listPublicMonitors();

    expect(mocks.prisma.monitor.findMany).toHaveBeenCalledWith({
      where: {
        isActive: true
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      include: expect.any(Object)
    });
  });

  it("lists all monitors for admins", async () => {
    mocks.prisma.monitor.findMany.mockResolvedValueOnce([]);

    await listMonitors();

    expect(mocks.prisma.monitor.findMany).toHaveBeenCalledWith({
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      include: expect.any(Object)
    });
  });

  it("returns a monitor by id", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce({
      id: "monitor-1"
    });

    await expect(getMonitor("monitor-1")).resolves.toEqual({
      id: "monitor-1"
    });
  });

  it("throws when a monitor does not exist", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce(null);

    await expect(getMonitor("missing")).rejects.toThrow("Monitor not found");
  });

  it("creates a monitor with defaults", async () => {
    mocks.prisma.monitor.create.mockResolvedValueOnce({
      id: "monitor-1"
    });

    await createMonitor({
      firstName: "Anna",
      lastName: "Example"
    });

    expect(mocks.prisma.monitor.create).toHaveBeenCalledWith({
      data: {
        firstName: "Anna",
        lastName: "Example",
        displayName: undefined,
        specialRole: undefined,
        isActive: true
      },
      include: expect.any(Object)
    });
  });

  it("updates an existing monitor", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce({
      id: "monitor-1"
    });
    mocks.prisma.monitor.update.mockResolvedValueOnce({
      id: "monitor-1",
      specialRole: "Responsable"
    });

    await updateMonitor("monitor-1", {
      specialRole: "Responsable"
    });

    expect(mocks.prisma.monitor.update).toHaveBeenCalledWith({
      where: { id: "monitor-1" },
      data: {
        specialRole: "Responsable"
      },
      include: expect.any(Object)
    });
  });

  it("deletes an existing monitor", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce({
      id: "monitor-1"
    });
    mocks.prisma.monitor.delete.mockResolvedValueOnce({
      id: "monitor-1"
    });

    await deleteMonitor("monitor-1");

    expect(mocks.prisma.monitor.delete).toHaveBeenCalledWith({
      where: { id: "monitor-1" }
    });
  });

  it("creates an assignment after checking monitor and group", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce({
      id: "monitor-1"
    });
    mocks.prisma.courseGroup.findUnique.mockResolvedValueOnce({
      id: "group-1"
    });
    mocks.prisma.monitorAssignment.findFirst.mockResolvedValueOnce(null);
    mocks.prisma.monitorAssignment.create.mockResolvedValueOnce({
      id: "assignment-1"
    });

    await createMonitorAssignment("monitor-1", {
      groupId: "group-1",
      role: "Monitor"
    });

    expect(mocks.prisma.monitorAssignment.create).toHaveBeenCalledWith({
      data: {
        monitorId: "monitor-1",
        groupId: "group-1",
        role: "Monitor"
      },
      include: expect.any(Object)
    });
  });

  it("rejects duplicated monitor assignments", async () => {
    mocks.prisma.monitor.findUnique.mockResolvedValueOnce({
      id: "monitor-1"
    });
    mocks.prisma.courseGroup.findUnique.mockResolvedValueOnce({
      id: "group-1"
    });
    mocks.prisma.monitorAssignment.findFirst.mockResolvedValueOnce({
      id: "assignment-1"
    });

    await expect(
      createMonitorAssignment("monitor-1", {
        groupId: "group-1"
      })
    ).rejects.toThrow("Monitor is already assigned to this group");
  });

  it("deletes an existing assignment", async () => {
    mocks.prisma.monitorAssignment.findFirst.mockResolvedValueOnce({
      id: "assignment-1"
    });
    mocks.prisma.monitorAssignment.delete.mockResolvedValueOnce({
      id: "assignment-1"
    });

    await deleteMonitorAssignment("monitor-1", "assignment-1");

    expect(mocks.prisma.monitorAssignment.delete).toHaveBeenCalledWith({
      where: { id: "assignment-1" }
    });
  });
});
