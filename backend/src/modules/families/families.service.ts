import { NotFoundError } from "../../shared/errors/index.js";
import { normalizeEmail } from "../../shared/utils/index.js";
import type {
  CreateChildBody,
  CreateFamilyBody,
  CreateGuardianBody,
  UpdateChildBody,
  UpdateFamilyBody,
  UpdateGuardianBody
} from "./families.schemas.js";

const familyInclude = {
  guardians: {
    orderBy: [{ isPrimary: "desc" as const }, { createdAt: "asc" as const }]
  },
  children: {
    orderBy: [{ lastName: "asc" as const }, { firstName: "asc" as const }]
  }
};

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

function toDate(value: string | null | undefined): Date | null | undefined {
  return value === undefined || value === null ? value : new Date(value);
}

async function ensureFamilyExists(familyId: string) {
  const prisma = await getPrisma();
  const family = await prisma.family.findUnique({
    where: { id: familyId }
  });

  if (!family) {
    throw new NotFoundError("Family not found");
  }

  return family;
}

async function ensureGuardianExists(familyId: string, guardianId: string) {
  const prisma = await getPrisma();
  const guardian = await prisma.guardian.findFirst({
    where: {
      id: guardianId,
      familyId
    }
  });

  if (!guardian) {
    throw new NotFoundError("Guardian not found");
  }

  return guardian;
}

async function ensureChildExists(familyId: string, childId: string) {
  const prisma = await getPrisma();
  const child = await prisma.child.findFirst({
    where: {
      id: childId,
      familyId
    }
  });

  if (!child) {
    throw new NotFoundError("Child not found");
  }

  return child;
}

export async function listFamilies() {
  const prisma = await getPrisma();

  return prisma.family.findMany({
    orderBy: [{ displayName: "asc" }],
    include: familyInclude
  });
}

export async function getFamily(familyId: string) {
  const prisma = await getPrisma();
  const family = await prisma.family.findUnique({
    where: { id: familyId },
    include: familyInclude
  });

  if (!family) {
    throw new NotFoundError("Family not found");
  }

  return family;
}

export async function createFamily(body: CreateFamilyBody) {
  const prisma = await getPrisma();

  return prisma.family.create({
    data: {
      displayName: body.displayName,
      bankAccountIban: body.bankAccountIban,
      notes: body.notes
    },
    include: familyInclude
  });
}

export async function updateFamily(familyId: string, body: UpdateFamilyBody) {
  await ensureFamilyExists(familyId);
  const prisma = await getPrisma();

  return prisma.family.update({
    where: { id: familyId },
    data: body,
    include: familyInclude
  });
}

export async function deleteFamily(familyId: string) {
  await ensureFamilyExists(familyId);
  const prisma = await getPrisma();

  await prisma.family.delete({
    where: { id: familyId }
  });
}

export async function createGuardian(
  familyId: string,
  body: CreateGuardianBody
) {
  await ensureFamilyExists(familyId);
  const prisma = await getPrisma();

  return prisma.guardian.create({
    data: {
      familyId,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email ? normalizeEmail(body.email) : body.email,
      phone: body.phone,
      isPrimary: body.isPrimary ?? false
    }
  });
}

export async function updateGuardian(
  familyId: string,
  guardianId: string,
  body: UpdateGuardianBody
) {
  await ensureGuardianExists(familyId, guardianId);
  const prisma = await getPrisma();

  return prisma.guardian.update({
    where: { id: guardianId },
    data: {
      ...body,
      email: body.email ? normalizeEmail(body.email) : body.email
    }
  });
}

export async function deleteGuardian(familyId: string, guardianId: string) {
  await ensureGuardianExists(familyId, guardianId);
  const prisma = await getPrisma();

  await prisma.guardian.delete({
    where: { id: guardianId }
  });
}

export async function createChild(familyId: string, body: CreateChildBody) {
  await ensureFamilyExists(familyId);
  const prisma = await getPrisma();

  return prisma.child.create({
    data: {
      familyId,
      firstName: body.firstName,
      lastName: body.lastName,
      birthDate: toDate(body.birthDate),
      notes: body.notes
    }
  });
}

export async function updateChild(
  familyId: string,
  childId: string,
  body: UpdateChildBody
) {
  await ensureChildExists(familyId, childId);
  const prisma = await getPrisma();

  return prisma.child.update({
    where: { id: childId },
    data: {
      ...body,
      birthDate: toDate(body.birthDate)
    }
  });
}

export async function deleteChild(familyId: string, childId: string) {
  await ensureChildExists(familyId, childId);
  const prisma = await getPrisma();

  await prisma.child.delete({
    where: { id: childId }
  });
}
