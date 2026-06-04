import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    registrationForm: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    },
    formField: {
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
  createForm,
  createFormField,
  deleteForm,
  deleteFormField,
  getForm,
  getPublicForm,
  listForms,
  updateForm,
  updateFormField
} = await import("../src/modules/forms/forms.service.js");

describe("forms service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists forms ordered by creation date", async () => {
    mocks.prisma.registrationForm.findMany.mockResolvedValueOnce([]);

    await listForms();

    expect(mocks.prisma.registrationForm.findMany).toHaveBeenCalledWith({
      orderBy: [{ createdAt: "desc" }],
      include: {
        fields: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("returns a form by id", async () => {
    mocks.prisma.registrationForm.findUnique.mockResolvedValueOnce({
      id: "form-1"
    });

    await expect(getForm("form-1")).resolves.toEqual({ id: "form-1" });
  });

  it("returns an active public form", async () => {
    mocks.prisma.registrationForm.findFirst.mockResolvedValueOnce({
      id: "form-1",
      isActive: true
    });

    await expect(getPublicForm("form-1")).resolves.toEqual({
      id: "form-1",
      isActive: true
    });
    expect(mocks.prisma.registrationForm.findFirst).toHaveBeenCalledWith({
      where: {
        id: "form-1",
        isActive: true
      },
      include: {
        fields: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("throws when a public form is not active or does not exist", async () => {
    mocks.prisma.registrationForm.findFirst.mockResolvedValueOnce(null);

    await expect(getPublicForm("missing")).rejects.toThrow(
      "Active form not found"
    );
  });

  it("creates a form with defaults", async () => {
    mocks.prisma.registrationForm.create.mockResolvedValueOnce({
      id: "form-1"
    });

    await createForm({
      name: "Inscripció"
    });

    expect(mocks.prisma.registrationForm.create).toHaveBeenCalledWith({
      data: {
        name: "Inscripció",
        description: undefined,
        version: 1,
        isActive: true
      },
      include: {
        fields: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("updates a form after checking it exists", async () => {
    mocks.prisma.registrationForm.findUnique.mockResolvedValueOnce({
      id: "form-1"
    });
    mocks.prisma.registrationForm.update.mockResolvedValueOnce({
      id: "form-1",
      name: "Updated"
    });

    await updateForm("form-1", { name: "Updated" });

    expect(mocks.prisma.registrationForm.update).toHaveBeenCalledWith({
      where: { id: "form-1" },
      data: { name: "Updated" },
      include: {
        fields: {
          orderBy: {
            sortOrder: "asc"
          }
        }
      }
    });
  });

  it("deletes an existing form", async () => {
    mocks.prisma.registrationForm.findUnique.mockResolvedValueOnce({
      id: "form-1"
    });
    mocks.prisma.registrationForm.delete.mockResolvedValueOnce({
      id: "form-1"
    });

    await deleteForm("form-1");

    expect(mocks.prisma.registrationForm.delete).toHaveBeenCalledWith({
      where: { id: "form-1" }
    });
  });

  it("creates a field with normalized key and defaults", async () => {
    mocks.prisma.registrationForm.findUnique.mockResolvedValueOnce({
      id: "form-1"
    });
    mocks.prisma.formField.findFirst.mockResolvedValueOnce(null);
    mocks.prisma.formField.create.mockResolvedValueOnce({
      id: "field-1"
    });

    await createFormField("form-1", {
      key: " Child_Name ",
      label: "Nom infant",
      type: "TEXT"
    });

    expect(mocks.prisma.formField.create).toHaveBeenCalledWith({
      data: {
        formId: "form-1",
        key: "child_name",
        label: "Nom infant",
        type: "TEXT",
        helpText: undefined,
        placeholder: undefined,
        isRequired: false,
        sortOrder: 0,
        options: undefined
      }
    });
  });

  it("rejects duplicate field keys in the same form", async () => {
    mocks.prisma.registrationForm.findUnique.mockResolvedValueOnce({
      id: "form-1"
    });
    mocks.prisma.formField.findFirst.mockResolvedValueOnce({
      id: "field-1"
    });

    await expect(
      createFormField("form-1", {
        key: "email",
        label: "Email",
        type: "EMAIL"
      })
    ).rejects.toThrow("Form field key already exists");
  });

  it("updates an existing field", async () => {
    mocks.prisma.formField.findFirst.mockResolvedValueOnce({
      id: "field-1"
    });
    mocks.prisma.formField.update.mockResolvedValueOnce({
      id: "field-1",
      label: "Updated"
    });

    await updateFormField("form-1", "field-1", {
      label: "Updated"
    });

    expect(mocks.prisma.formField.update).toHaveBeenCalledWith({
      where: { id: "field-1" },
      data: {
        label: "Updated"
      }
    });
  });

  it("deletes an existing field", async () => {
    mocks.prisma.formField.findFirst.mockResolvedValueOnce({
      id: "field-1"
    });
    mocks.prisma.formField.delete.mockResolvedValueOnce({
      id: "field-1"
    });

    await deleteFormField("form-1", "field-1");

    expect(mocks.prisma.formField.delete).toHaveBeenCalledWith({
      where: { id: "field-1" }
    });
  });
});
