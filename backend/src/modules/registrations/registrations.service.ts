import {
  BadRequestError,
  ConflictError,
  NotFoundError
} from "../../shared/errors/index.js";
import type { Prisma } from "@prisma/client";
import { normalizeEmail } from "../../shared/utils/index.js";
import type {
  CreatePublicRegistrationBody,
  RegistrationsQuery,
  UpdateRegistrationStatusBody
} from "./registrations.schemas.js";

const registrationInclude = {
  activity: true,
  family: {
    include: {
      guardians: true
    }
  },
  child: true,
  form: {
    include: {
      fields: {
        orderBy: {
          sortOrder: "asc" as const
        }
      }
    }
  },
  answers: {
    include: {
      field: true
    }
  },
  payments: true
};

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

function toDate(value: string | null | undefined): Date | null | undefined {
  return value === undefined || value === null ? value : new Date(value);
}

export async function listRegistrations(query: RegistrationsQuery = {}) {
  const prisma = await getPrisma();

  return prisma.registration.findMany({
    where: {
      ...(query.activityId ? { activityId: query.activityId } : {}),
      ...(query.familyId ? { familyId: query.familyId } : {}),
      ...(query.childId ? { childId: query.childId } : {}),
      ...(query.status ? { status: query.status } : {})
    },
    orderBy: {
      submittedAt: "desc"
    },
    include: registrationInclude
  });
}

export async function getRegistration(registrationId: string) {
  const prisma = await getPrisma();
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: registrationInclude
  });

  if (!registration) {
    throw new NotFoundError("Registration not found");
  }

  return registration;
}

export async function createPublicRegistration(
  body: CreatePublicRegistrationBody
) {
  const prisma = await getPrisma();
  const activity = await prisma.activity.findUnique({
    where: { id: body.activityId },
    include: {
      registrationForm: {
        include: {
          fields: true
        }
      }
    }
  });

  if (!activity) {
    throw new NotFoundError("Activity not found");
  }

  if (!activity.isPublished || !activity.registrationOpen) {
    throw new BadRequestError("Activity registration is not open");
  }

  if (!activity.registrationFormId || !activity.registrationForm) {
    throw new BadRequestError("Activity has no registration form");
  }

  if (!activity.registrationForm.isActive) {
    throw new BadRequestError("Registration form is not active");
  }

  const formFieldIds = new Set(
    activity.registrationForm.fields.map((field: { id: string }) => field.id)
  );
  const answerFieldIds = new Set<string>();

  for (const answer of body.answers ?? []) {
    if (!formFieldIds.has(answer.fieldId)) {
      throw new BadRequestError("Answer field does not belong to the form");
    }

    if (answerFieldIds.has(answer.fieldId)) {
      throw new BadRequestError("Duplicate answer field");
    }

    answerFieldIds.add(answer.fieldId);
  }

  for (const field of activity.registrationForm.fields) {
    if (field.isRequired && !answerFieldIds.has(field.id)) {
      throw new BadRequestError(`Missing required field: ${field.key}`);
    }
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const family = await tx.family.create({
      data: {
        displayName: body.family.displayName,
        bankAccountIban: body.family.bankAccountIban,
        notes: body.family.notes,
        guardians: {
          create: body.family.guardians.map((guardian) => ({
            firstName: guardian.firstName,
            lastName: guardian.lastName,
            email: guardian.email ? normalizeEmail(guardian.email) : guardian.email,
            phone: guardian.phone,
            isPrimary: guardian.isPrimary ?? false
          }))
        }
      }
    });

    const child = await tx.child.create({
      data: {
        familyId: family.id,
        firstName: body.child.firstName,
        lastName: body.child.lastName,
        birthDate: toDate(body.child.birthDate),
        notes: body.child.notes
      }
    });

    const existingRegistration = await tx.registration.findUnique({
      where: {
        activityId_childId: {
          activityId: activity.id,
          childId: child.id
        }
      }
    });

    if (existingRegistration) {
      throw new ConflictError("Child is already registered for this activity");
    }

    return tx.registration.create({
      data: {
        activityId: activity.id,
        familyId: family.id,
        childId: child.id,
        formId: activity.registrationFormId,
        status: "SUBMITTED",
        answers: {
          create: (body.answers ?? []).map((answer) => ({
            fieldId: answer.fieldId,
            value: answer.value
          }))
        }
      },
      include: registrationInclude
    });
  });
}

export async function updateRegistrationStatus(
  registrationId: string,
  body: UpdateRegistrationStatusBody
) {
  const prisma = await getPrisma();
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId }
  });

  if (!registration) {
    throw new NotFoundError("Registration not found");
  }

  return prisma.registration.update({
    where: { id: registrationId },
    data: {
      status: body.status
    },
    include: registrationInclude
  });
}

export async function deleteRegistration(registrationId: string) {
  const prisma = await getPrisma();
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId }
  });

  if (!registration) {
    throw new NotFoundError("Registration not found");
  }

  await prisma.registration.delete({
    where: { id: registrationId }
  });
}
