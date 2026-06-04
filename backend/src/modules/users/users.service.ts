import { ConflictError } from "../../shared/errors/index.js";
import { normalizeEmail } from "../../shared/utils/index.js";

export async function listAdmins() {
  const { prisma } = await import("../../shared/prisma.js");

  return prisma.user.findMany({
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
}

export async function inviteAdmin(email: string, invitedById: string) {
  const normalizedEmail = normalizeEmail(email);
  const { prisma } = await import("../../shared/prisma.js");
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail }
  });

  if (existing?.role === "ADMIN") {
    throw new ConflictError("This email is already an admin");
  }

  if (existing) {
    return prisma.user.update({
      where: { id: existing.id },
      data: {
        role: "ADMIN",
        status: "INVITED",
        invitedById
      }
    });
  }

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      role: "ADMIN",
      status: "INVITED",
      invitedById
    }
  });
}
