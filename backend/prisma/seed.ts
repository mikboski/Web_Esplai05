import "dotenv/config";

import { PrismaClient } from "@prisma/client";

import { normalizeEmail } from "../src/shared/utils/normalize-email.js";

const prisma = new PrismaClient();

const initialSections = [
  {
    key: "home",
    title: "Inici",
    slug: "inici",
    summary: "Presentació principal de l'Esplai 05.",
    sortOrder: 10,
    isVisible: true
  },
  {
    key: "about",
    title: "Qui som",
    slug: "qui-som",
    summary: "Informació de l'esplai i dels monitors.",
    sortOrder: 20,
    isVisible: true
  },
  {
    key: "saturdays",
    title: "Dissabtes",
    slug: "dissabtes",
    summary: "Inscripció al curs de dissabtes.",
    sortOrder: 30,
    isVisible: true
  },
  {
    key: "weekend-camp",
    title: "Colònies de cap de setmana",
    slug: "colonies-cap-de-setmana",
    summary: "Inscripció a les colònies de cap de setmana del curs.",
    sortOrder: 40,
    isVisible: true
  },
  {
    key: "summer-camp",
    title: "Colònies d'estiu",
    slug: "colonies-estiu",
    summary: "Inscripció a les colònies d'estiu.",
    sortOrder: 50,
    isVisible: true
  },
  {
    key: "pastorets",
    title: "Pastorets",
    slug: "pastorets",
    summary: "Inscripció a l'obra de Nadal dels Pastorets.",
    sortOrder: 60,
    isVisible: true
  },
  {
    key: "gallery",
    title: "Galeria",
    slug: "galeria",
    summary: "Fotos del curs, sortides i colònies.",
    sortOrder: 70,
    isVisible: true
  },
  {
    key: "faq",
    title: "FAQ",
    slug: "faq",
    summary: "Preguntes freqüents de les famílies.",
    sortOrder: 80,
    isVisible: true
  }
];

function getCurrentAcademicYear() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const startYear = month >= 8 ? year : year - 1;
  const endYear = startYear + 1;

  return {
    name: `${startYear}-${endYear}`,
    startsAt: new Date(Date.UTC(startYear, 8, 1)),
    endsAt: new Date(Date.UTC(endYear, 7, 31, 23, 59, 59))
  };
}

async function seedInitialAdmin() {
  const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL;

  if (!initialAdminEmail) {
    console.warn("INITIAL_ADMIN_EMAIL is not set. Skipping initial admin seed.");
    return;
  }

  const email = normalizeEmail(initialAdminEmail);

  await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      status: "ACTIVE"
    },
    create: {
      email,
      role: "ADMIN",
      status: "ACTIVE"
    }
  });

  console.info(`Seeded initial admin: ${email}`);
}

async function seedAcademicYearAndGroups() {
  const academicYearData = getCurrentAcademicYear();

  const academicYear = await prisma.academicYear.upsert({
    where: { name: academicYearData.name },
    update: {
      startsAt: academicYearData.startsAt,
      endsAt: academicYearData.endsAt,
      isActive: true
    },
    create: {
      ...academicYearData,
      isActive: true
    }
  });

  const groups = [
    { key: "MINIS", name: "Minis", sortHint: 10 },
    { key: "PETITS", name: "Petits", sortHint: 20 },
    { key: "MITJANS", name: "Mitjans", sortHint: 30 },
    { key: "GRANS", name: "Grans", sortHint: 40 }
  ] as const;

  for (const group of groups) {
    await prisma.courseGroup.upsert({
      where: {
        academicYearId_key: {
          academicYearId: academicYear.id,
          key: group.key
        }
      },
      update: {
        name: group.name
      },
      create: {
        academicYearId: academicYear.id,
        key: group.key,
        name: group.name,
        notes: `Ordre inicial: ${group.sortHint}`
      }
    });
  }

  console.info(`Seeded academic year: ${academicYear.name}`);
}

async function seedWebsiteSections() {
  for (const section of initialSections) {
    await prisma.websiteSection.upsert({
      where: { key: section.key },
      update: section,
      create: section
    });
  }

  console.info(`Seeded website sections: ${initialSections.length}`);
}

async function main() {
  await seedInitialAdmin();
  await seedAcademicYearAndGroups();
  await seedWebsiteSections();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
