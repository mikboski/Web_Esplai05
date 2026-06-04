import {
  ConflictError,
  NotFoundError
} from "../../shared/errors/index.js";
import type {
  CreateMonitorAssignmentBody,
  CreateMonitorBody,
  UpdateMonitorBody
} from "./monitors.schemas.js";

const monitorInclude = {
  assignments: {
    include: {
      group: {
        include: {
          academicYear: true
        }
      }
    }
  }
};

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

async function ensureMonitorExists(monitorId: string) {
  const prisma = await getPrisma();
  const monitor = await prisma.monitor.findUnique({
    where: { id: monitorId }
  });

  if (!monitor) {
    throw new NotFoundError("Monitor not found");
  }

  return monitor;
}

async function ensureAssignmentExists(monitorId: string, assignmentId: string) {
  const prisma = await getPrisma();
  const assignment = await prisma.monitorAssignment.findFirst({
    where: {
      id: assignmentId,
      monitorId
    }
  });

  if (!assignment) {
    throw new NotFoundError("Monitor assignment not found");
  }

  return assignment;
}

export async function listPublicMonitors() {
  const prisma = await getPrisma();

  return prisma.monitor.findMany({
    where: {
      isActive: true
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    include: monitorInclude
  });
}

export async function listMonitors() {
  const prisma = await getPrisma();

  return prisma.monitor.findMany({
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    include: monitorInclude
  });
}

export async function getMonitor(monitorId: string) {
  const prisma = await getPrisma();
  const monitor = await prisma.monitor.findUnique({
    where: { id: monitorId },
    include: monitorInclude
  });

  if (!monitor) {
    throw new NotFoundError("Monitor not found");
  }

  return monitor;
}

export async function createMonitor(body: CreateMonitorBody) {
  const prisma = await getPrisma();

  return prisma.monitor.create({
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      displayName: body.displayName,
      specialRole: body.specialRole,
      isActive: body.isActive ?? true
    },
    include: monitorInclude
  });
}

export async function updateMonitor(
  monitorId: string,
  body: UpdateMonitorBody
) {
  await ensureMonitorExists(monitorId);
  const prisma = await getPrisma();

  return prisma.monitor.update({
    where: { id: monitorId },
    data: body,
    include: monitorInclude
  });
}

export async function deleteMonitor(monitorId: string) {
  await ensureMonitorExists(monitorId);
  const prisma = await getPrisma();

  await prisma.monitor.delete({
    where: { id: monitorId }
  });
}

export async function createMonitorAssignment(
  monitorId: string,
  body: CreateMonitorAssignmentBody
) {
  await ensureMonitorExists(monitorId);
  const prisma = await getPrisma();
  const group = await prisma.courseGroup.findUnique({
    where: { id: body.groupId }
  });

  if (!group) {
    throw new NotFoundError("Course group not found");
  }

  const existing = await prisma.monitorAssignment.findFirst({
    where: {
      monitorId,
      groupId: body.groupId
    }
  });

  if (existing) {
    throw new ConflictError("Monitor is already assigned to this group");
  }

  return prisma.monitorAssignment.create({
    data: {
      monitorId,
      groupId: body.groupId,
      role: body.role
    },
    include: {
      group: {
        include: {
          academicYear: true
        }
      }
    }
  });
}

export async function deleteMonitorAssignment(
  monitorId: string,
  assignmentId: string
) {
  await ensureAssignmentExists(monitorId, assignmentId);
  const prisma = await getPrisma();

  await prisma.monitorAssignment.delete({
    where: { id: assignmentId }
  });
}
