import {
  ConflictError,
  NotFoundError
} from "../../shared/errors/index.js";
import type {
  CreateFormBody,
  CreateFormFieldBody,
  UpdateFormBody,
  UpdateFormFieldBody
} from "./forms.schemas.js";

const formInclude = {
  fields: {
    orderBy: {
      sortOrder: "asc" as const
    }
  }
};

async function getPrisma() {
  const { prisma } = await import("../../shared/prisma.js");
  return prisma;
}

function normalizeFieldKey(value: string): string {
  return value.trim().toLowerCase();
}

async function ensureFormExists(formId: string) {
  const prisma = await getPrisma();
  const form = await prisma.registrationForm.findUnique({
    where: { id: formId }
  });

  if (!form) {
    throw new NotFoundError("Form not found");
  }

  return form;
}

async function ensureFieldExists(formId: string, fieldId: string) {
  const prisma = await getPrisma();
  const field = await prisma.formField.findFirst({
    where: {
      id: fieldId,
      formId
    }
  });

  if (!field) {
    throw new NotFoundError("Form field not found");
  }

  return field;
}

export async function listForms() {
  const prisma = await getPrisma();

  return prisma.registrationForm.findMany({
    orderBy: [
      {
        createdAt: "desc"
      }
    ],
    include: formInclude
  });
}

export async function getForm(formId: string) {
  const prisma = await getPrisma();
  const form = await prisma.registrationForm.findUnique({
    where: { id: formId },
    include: formInclude
  });

  if (!form) {
    throw new NotFoundError("Form not found");
  }

  return form;
}

export async function getPublicForm(formId: string) {
  const prisma = await getPrisma();
  const form = await prisma.registrationForm.findFirst({
    where: {
      id: formId,
      isActive: true
    },
    include: formInclude
  });

  if (!form) {
    throw new NotFoundError("Active form not found");
  }

  return form;
}

export async function createForm(body: CreateFormBody) {
  const prisma = await getPrisma();

  return prisma.registrationForm.create({
    data: {
      name: body.name,
      description: body.description,
      version: body.version ?? 1,
      isActive: body.isActive ?? true
    },
    include: formInclude
  });
}

export async function updateForm(formId: string, body: UpdateFormBody) {
  await ensureFormExists(formId);
  const prisma = await getPrisma();

  return prisma.registrationForm.update({
    where: { id: formId },
    data: body,
    include: formInclude
  });
}

export async function deleteForm(formId: string) {
  await ensureFormExists(formId);
  const prisma = await getPrisma();

  await prisma.registrationForm.delete({
    where: { id: formId }
  });
}

export async function createFormField(
  formId: string,
  body: CreateFormFieldBody
) {
  await ensureFormExists(formId);
  const prisma = await getPrisma();
  const key = normalizeFieldKey(body.key);
  const existing = await prisma.formField.findFirst({
    where: {
      formId,
      key
    }
  });

  if (existing) {
    throw new ConflictError("Form field key already exists");
  }

  return prisma.formField.create({
    data: {
      formId,
      key,
      label: body.label,
      type: body.type,
      helpText: body.helpText,
      placeholder: body.placeholder,
      isRequired: body.isRequired ?? false,
      sortOrder: body.sortOrder ?? 0,
      options: body.options
    }
  });
}

export async function updateFormField(
  formId: string,
  fieldId: string,
  body: UpdateFormFieldBody
) {
  await ensureFieldExists(formId, fieldId);
  const prisma = await getPrisma();

  return prisma.formField.update({
    where: { id: fieldId },
    data: body
  });
}

export async function deleteFormField(formId: string, fieldId: string) {
  await ensureFieldExists(formId, fieldId);
  const prisma = await getPrisma();

  await prisma.formField.delete({
    where: { id: fieldId }
  });
}
