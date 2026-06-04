import {
  ConflictError,
  NotFoundError
} from "../../shared/errors/index.js";
import type {
  AdminActivitiesQuery,
  CreateActivityBody,
  CreateActivityDocumentBody,
  PublicActivitiesQuery,
  UpdateActivityBody,
  UpdateActivityDocumentBody
} from "./activities.schemas.js";

const activityInclude = {
  documents: {
    orderBy: {
      sortOrder: "asc" as const
    }
  },
  academicYear: true,
  registrationForm: true
};

function normalizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

function toDate(value: string | null | undefined): Date | null | undefined {
  return value === undefined || value === null ? value : new Date(value);
}

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

async function ensureActivityExists(activityId: string) {
  const prisma = await getPrisma();
  const activity = await prisma.activity.findUnique({
    where: { id: activityId }
  });

  if (!activity) {
    throw new NotFoundError("Activity not found");
  }

  return activity;
}

async function ensureDocumentExists(activityId: string, documentId: string) {
  const prisma = await getPrisma();
  const document = await prisma.activityDocument.findFirst({
    where: {
      id: documentId,
      activityId
    }
  });

  if (!document) {
    throw new NotFoundError("Activity document not found");
  }

  return document;
}

export async function listPublicActivities(query: PublicActivitiesQuery = {}) {
  const prisma = await getPrisma();

  return prisma.activity.findMany({
    where: {
      isPublished: true,
      ...(query.type ? { type: query.type } : {})
    },
    orderBy: [
      {
        startsAt: "asc"
      },
      {
        createdAt: "asc"
      }
    ],
    include: activityInclude
  });
}

export async function listActivities(query: AdminActivitiesQuery = {}) {
  const prisma = await getPrisma();

  return prisma.activity.findMany({
    where: {
      ...(query.type ? { type: query.type } : {}),
      ...(query.academicYearId
        ? { academicYearId: query.academicYearId }
        : {})
    },
    orderBy: [
      {
        startsAt: "asc"
      },
      {
        createdAt: "asc"
      }
    ],
    include: activityInclude
  });
}

export async function getActivity(activityId: string) {
  const prisma = await getPrisma();
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: activityInclude
  });

  if (!activity) {
    throw new NotFoundError("Activity not found");
  }

  return activity;
}

export async function createActivity(body: CreateActivityBody) {
  const prisma = await getPrisma();
  const slug = normalizeSlug(body.slug);
  const existing = await prisma.activity.findUnique({
    where: { slug }
  });

  if (existing) {
    throw new ConflictError("Activity slug already exists");
  }

  return prisma.activity.create({
    data: {
      academicYearId: body.academicYearId,
      type: body.type,
      title: body.title,
      slug,
      description: body.description,
      startsAt: toDate(body.startsAt),
      endsAt: toDate(body.endsAt),
      isPublished: body.isPublished ?? false,
      registrationOpen: body.registrationOpen ?? false,
      registrationFormId: body.registrationFormId
    },
    include: activityInclude
  });
}

export async function updateActivity(
  activityId: string,
  body: UpdateActivityBody
) {
  await ensureActivityExists(activityId);
  const prisma = await getPrisma();

  if (body.slug) {
    const slug = normalizeSlug(body.slug);
    const existing = await prisma.activity.findFirst({
      where: {
        slug,
        NOT: {
          id: activityId
        }
      }
    });

    if (existing) {
      throw new ConflictError("Activity slug already exists");
    }
  }

  return prisma.activity.update({
    where: { id: activityId },
    data: {
      ...body,
      slug: body.slug ? normalizeSlug(body.slug) : undefined,
      startsAt: toDate(body.startsAt),
      endsAt: toDate(body.endsAt)
    },
    include: activityInclude
  });
}

export async function deleteActivity(activityId: string) {
  await ensureActivityExists(activityId);
  const prisma = await getPrisma();

  await prisma.activity.delete({
    where: { id: activityId }
  });
}

export async function createActivityDocument(
  activityId: string,
  body: CreateActivityDocumentBody
) {
  await ensureActivityExists(activityId);
  const prisma = await getPrisma();

  return prisma.activityDocument.create({
    data: {
      activityId,
      title: body.title,
      fileUrl: body.fileUrl,
      fileName: body.fileName,
      sortOrder: body.sortOrder ?? 0
    }
  });
}

export async function updateActivityDocument(
  activityId: string,
  documentId: string,
  body: UpdateActivityDocumentBody
) {
  await ensureDocumentExists(activityId, documentId);
  const prisma = await getPrisma();

  return prisma.activityDocument.update({
    where: { id: documentId },
    data: body
  });
}

export async function deleteActivityDocument(
  activityId: string,
  documentId: string
) {
  await ensureDocumentExists(activityId, documentId);
  const prisma = await getPrisma();

  await prisma.activityDocument.delete({
    where: { id: documentId }
  });
}
