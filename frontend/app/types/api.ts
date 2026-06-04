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
