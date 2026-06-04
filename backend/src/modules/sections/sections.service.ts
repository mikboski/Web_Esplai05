import {
  ConflictError,
  NotFoundError
} from "../../shared/errors/index.js";
import type {
  CreateSectionBody,
  CreateSectionDocumentBody,
  UpdateSectionBody,
  UpdateSectionDocumentBody
} from "./sections.schemas.js";

const sectionInclude = {
  documents: {
    orderBy: {
      sortOrder: "asc" as const
    }
  }
};

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

async function ensureSectionExists(sectionId: string) {
  const prisma = await getPrisma();
  const section = await prisma.websiteSection.findUnique({
    where: { id: sectionId }
  });

  if (!section) {
    throw new NotFoundError("Section not found");
  }

  return section;
}

async function ensureDocumentExists(sectionId: string, documentId: string) {
  const prisma = await getPrisma();
  const document = await prisma.sectionDocument.findFirst({
    where: {
      id: documentId,
      sectionId
    }
  });

  if (!document) {
    throw new NotFoundError("Section document not found");
  }

  return document;
}

export async function listPublicSections() {
  const prisma = await getPrisma();

  return prisma.websiteSection.findMany({
    where: {
      isVisible: true
    },
    orderBy: {
      sortOrder: "asc"
    },
    include: sectionInclude
  });
}

export async function listSections() {
  const prisma = await getPrisma();

  return prisma.websiteSection.findMany({
    orderBy: {
      sortOrder: "asc"
    },
    include: sectionInclude
  });
}

export async function getSection(sectionId: string) {
  const prisma = await getPrisma();
  const section = await prisma.websiteSection.findUnique({
    where: { id: sectionId },
    include: sectionInclude
  });

  if (!section) {
    throw new NotFoundError("Section not found");
  }

  return section;
}

export async function createSection(body: CreateSectionBody) {
  const prisma = await getPrisma();
  const key = normalizeKey(body.key);
  const slug = normalizeSlug(body.slug);
  const existing = await prisma.websiteSection.findFirst({
    where: {
      OR: [{ key }, { slug }]
    }
  });

  if (existing) {
    throw new ConflictError("Section key or slug already exists");
  }

  return prisma.websiteSection.create({
    data: {
      key,
      title: body.title,
      slug,
      isVisible: body.isVisible ?? true,
      sortOrder: body.sortOrder ?? 0,
      summary: body.summary,
      content: body.content,
      registrationFormId: body.registrationFormId
    },
    include: sectionInclude
  });
}

export async function updateSection(
  sectionId: string,
  body: UpdateSectionBody
) {
  await ensureSectionExists(sectionId);
  const prisma = await getPrisma();

  if (body.slug) {
    const slug = normalizeSlug(body.slug);
    const existing = await prisma.websiteSection.findFirst({
      where: {
        slug,
        NOT: {
          id: sectionId
        }
      }
    });

    if (existing) {
      throw new ConflictError("Section slug already exists");
    }
  }

  return prisma.websiteSection.update({
    where: { id: sectionId },
    data: {
      ...body,
      slug: body.slug ? normalizeSlug(body.slug) : undefined
    },
    include: sectionInclude
  });
}

export async function deleteSection(sectionId: string) {
  await ensureSectionExists(sectionId);
  const prisma = await getPrisma();

  await prisma.websiteSection.delete({
    where: { id: sectionId }
  });
}

export async function createSectionDocument(
  sectionId: string,
  body: CreateSectionDocumentBody
) {
  await ensureSectionExists(sectionId);
  const prisma = await getPrisma();

  return prisma.sectionDocument.create({
    data: {
      sectionId,
      title: body.title,
      fileUrl: body.fileUrl,
      fileName: body.fileName,
      sortOrder: body.sortOrder ?? 0
    }
  });
}

export async function updateSectionDocument(
  sectionId: string,
  documentId: string,
  body: UpdateSectionDocumentBody
) {
  await ensureDocumentExists(sectionId, documentId);
  const prisma = await getPrisma();

  return prisma.sectionDocument.update({
    where: { id: documentId },
    data: body
  });
}

export async function deleteSectionDocument(
  sectionId: string,
  documentId: string
) {
  await ensureDocumentExists(sectionId, documentId);
  const prisma = await getPrisma();

  await prisma.sectionDocument.delete({
    where: { id: documentId }
  });
}
