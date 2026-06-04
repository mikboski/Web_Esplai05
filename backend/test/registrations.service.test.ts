import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const tx = {
    family: {
      create: vi.fn()
    },
    child: {
      create: vi.fn()
    },
    registration: {
      findUnique: vi.fn(),
      create: vi.fn()
    }
  };

  return {
    tx,
    prisma: {
      activity: {
        findUnique: vi.fn()
      },
      registration: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn()
      },
      $transaction: vi.fn(async (callback) => callback(tx))
    }
  };
});

vi.mock("../src/shared/prisma.js", () => ({
  prisma: mocks.prisma
}));

const {
  createPublicRegistration,
  deleteRegistration,
  getRegistration,
  listRegistrations,
  updateRegistrationStatus
} = await import("../src/modules/registrations/registrations.service.js");

const openActivity = {
  id: "activity-1",
  isPublished: true,
  registrationOpen: true,
  registrationFormId: "form-1",
  registrationForm: {
    id: "form-1",
    isActive: true,
    fields: [
      {
        id: "field-1",
        key: "child_name",
        isRequired: true
      },
      {
        id: "field-2",
        key: "comments",
        isRequired: false
      }
    ]
  }
};

const validPayload = {
  activityId: "activity-1",
  family: {
    displayName: "Família Example",
    guardians: [
      {
        firstName: "Mare",
        lastName: "Example",
        email: " Mare@Example.ORG ",
        isPrimary: true
      }
    ]
  },
  child: {
    firstName: "Infant",
    lastName: "Example",
    birthDate: "2018-05-01T00:00:00.000Z"
  },
  answers: [
    {
      fieldId: "field-1",
      value: "Infant Example"
    }
  ]
};

describe("registrations service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists registrations with filters", async () => {
    mocks.prisma.registration.findMany.mockResolvedValueOnce([]);

    await listRegistrations({
      activityId: "activity-1",
      status: "SUBMITTED"
    });

    expect(mocks.prisma.registration.findMany).toHaveBeenCalledWith({
      where: {
        activityId: "activity-1",
        status: "SUBMITTED"
      },
      orderBy: {
        submittedAt: "desc"
      },
      include: expect.any(Object)
    });
  });

  it("returns a registration by id", async () => {
    mocks.prisma.registration.findUnique.mockResolvedValueOnce({
      id: "registration-1"
    });

    await expect(getRegistration("registration-1")).resolves.toEqual({
      id: "registration-1"
    });
  });

  it("throws when a registration does not exist", async () => {
    mocks.prisma.registration.findUnique.mockResolvedValueOnce(null);

    await expect(getRegistration("missing")).rejects.toThrow(
      "Registration not found"
    );
  });

  it("creates a public registration with family, child and answers", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce(openActivity);
    mocks.tx.family.create.mockResolvedValueOnce({
      id: "family-1"
    });
    mocks.tx.child.create.mockResolvedValueOnce({
      id: "child-1"
    });
    mocks.tx.registration.findUnique.mockResolvedValueOnce(null);
    mocks.tx.registration.create.mockResolvedValueOnce({
      id: "registration-1"
    });

    await createPublicRegistration(validPayload);

    expect(mocks.tx.family.create).toHaveBeenCalledWith({
      data: {
        displayName: "Família Example",
        bankAccountIban: undefined,
        notes: undefined,
        guardians: {
          create: [
            {
              firstName: "Mare",
              lastName: "Example",
              email: "mare@example.org",
              phone: undefined,
              isPrimary: true
            }
          ]
        }
      }
    });
    expect(mocks.tx.child.create).toHaveBeenCalledWith({
      data: {
        familyId: "family-1",
        firstName: "Infant",
        lastName: "Example",
        birthDate: new Date("2018-05-01T00:00:00.000Z"),
        notes: undefined
      }
    });
    expect(mocks.tx.registration.create).toHaveBeenCalledWith({
      data: {
        activityId: "activity-1",
        familyId: "family-1",
        childId: "child-1",
        formId: "form-1",
        status: "SUBMITTED",
        answers: {
          create: [
            {
              fieldId: "field-1",
              value: "Infant Example"
            }
          ]
        }
      },
      include: expect.any(Object)
    });
  });

  it("rejects registrations for closed activities", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce({
      ...openActivity,
      registrationOpen: false
    });

    await expect(createPublicRegistration(validPayload)).rejects.toThrow(
      "Activity registration is not open"
    );
  });

  it("rejects answers for fields outside the activity form", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce(openActivity);

    await expect(
      createPublicRegistration({
        ...validPayload,
        answers: [
          {
            fieldId: "other-field",
            value: "Nope"
          }
        ]
      })
    ).rejects.toThrow("Answer field does not belong to the form");
  });

  it("rejects missing required fields", async () => {
    mocks.prisma.activity.findUnique.mockResolvedValueOnce(openActivity);

    await expect(
      createPublicRegistration({
        ...validPayload,
        answers: []
      })
    ).rejects.toThrow("Missing required field: child_name");
  });

  it("updates registration status", async () => {
    mocks.prisma.registration.findUnique.mockResolvedValueOnce({
      id: "registration-1"
    });
    mocks.prisma.registration.update.mockResolvedValueOnce({
      id: "registration-1",
      status: "CONFIRMED"
    });

    await updateRegistrationStatus("registration-1", {
      status: "CONFIRMED"
    });

    expect(mocks.prisma.registration.update).toHaveBeenCalledWith({
      where: { id: "registration-1" },
      data: {
        status: "CONFIRMED"
      },
      include: expect.any(Object)
    });
  });

  it("deletes an existing registration", async () => {
    mocks.prisma.registration.findUnique.mockResolvedValueOnce({
      id: "registration-1"
    });
    mocks.prisma.registration.delete.mockResolvedValueOnce({
      id: "registration-1"
    });

    await deleteRegistration("registration-1");

    expect(mocks.prisma.registration.delete).toHaveBeenCalledWith({
      where: { id: "registration-1" }
    });
  });
});
