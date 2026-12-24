export type AdminUser = {
  userId: string;
  email: string;
  role: "ADMIN";
};

export type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

export type SectionDocument = {
  id: string;
  sectionId: string;
  title: string;
  fileUrl: string;
  fileName: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type WebsiteSection = {
  id: string;
  key: string;
  title: string;
  slug: string;
  isVisible: boolean;
  sortOrder: number;
  summary: string | null;
  content: string | null;
  registrationFormId: string | null;
  createdAt: string;
  updatedAt: string;
  documents: SectionDocument[];
};

export type ActivityType =
  | "SATURDAY_COURSE"
  | "EXCURSION"
  | "WEEKEND_CAMP"
  | "SUMMER_CAMP"
  | "PASTORETS"
  | "EXTRA";

export type AcademicYear = {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type RegistrationFormSummary = {
  id: string;
  name: string;
  description: string | null;
  version: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FormFieldType =
  | "TEXT"
  | "TEXTAREA"
  | "EMAIL"
  | "PHONE"
  | "NUMBER"
  | "DATE"
  | "BOOLEAN"
  | "SELECT"
  | "MULTISELECT"
  | "FILE";

export type FormField = {
  id: string;
  formId: string;
  key: string;
  label: string;
  type: FormFieldType;
  helpText: string | null;
  placeholder: string | null;
  isRequired: boolean;
  sortOrder: number;
  options: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RegistrationForm = RegistrationFormSummary & {
  fields: FormField[];
};

export type ActivityDocument = {
  id: string;
  activityId: string;
  title: string;
  fileUrl: string;
  fileName: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type Activity = {
  id: string;
  academicYearId: string;
  type: ActivityType;
  title: string;
  slug: string;
  description: string | null;
  startsAt: string | null;
  endsAt: string | null;
  isPublished: boolean;
  registrationOpen: boolean;
  registrationFormId: string | null;
  createdAt: string;
  updatedAt: string;
  documents: ActivityDocument[];
  academicYear: AcademicYear;
  registrationForm: RegistrationFormSummary | null;
};
