import type { Activity, ActivityType, WebsiteSection } from "~/types/api";

type PublicNavItem = {
  key: string;
  label: string;
  to: string;
};

export type PublicActivityCard = {
  icon: string;
  title: string;
  text: string;
  to: string;
  tone: "blue" | "orange" | "green";
};

const publicNavItems: PublicNavItem[] = [
  { key: "about", label: "Qui som", to: "/qui-som" },
  { key: "saturdays", label: "Dissabtes", to: "/dissabtes" },
  { key: "weekend-camp", label: "Cap de setmana", to: "/colonies-cap-de-setmana" },
  { key: "summer-camp", label: "Colònies", to: "/colonies" },
  { key: "pastorets", label: "Pastorets", to: "/pastorets" },
  { key: "gallery", label: "Galeria", to: "/galeria" },
  { key: "faq", label: "FAQ", to: "/faq" }
];

const fallbackActivityCards: PublicActivityCard[] = [
  {
    icon: "🎲",
    title: "Dissabtes d'esplai",
    text: "Jocs, tallers, gimcanes, pregària i activitats de lleure cada dissabte a la tarda.",
    to: "/dissabtes",
    tone: "orange"
  },
  {
    icon: "⛺",
    title: "Sortides i colònies",
    text: "Excursions d'un dia, caps de setmana i colònies per conviure fora del dia a dia.",
    to: "/colonies",
    tone: "blue"
  },
  {
    icon: "🎭",
    title: "Pastorets i tradició",
    text: "Nadal, teatre, cançons, tallers i moments compartits amb monitors i famílies.",
    to: "/pastorets",
    tone: "green"
  }
];

export function usePublicContent() {
  const api = useApi();

  const { data: sectionsData, error: sectionsError } = useAsyncData(
    "public-sections",
    () => api.request<{ sections: WebsiteSection[] }>("/sections/public"),
    {
      default: () => ({ sections: [] })
    }
  );

  const { data: activitiesData, error: activitiesError } = useAsyncData(
    "public-activities",
    () => api.request<{ activities: Activity[] }>("/activities/public"),
    {
      default: () => ({ activities: [] })
    }
  );

  const sections = computed(() => sectionsData.value.sections);
  const activities = computed(() => activitiesData.value.activities);
  const hasSectionsFromApi = computed(() => sections.value.length > 0);
  const apiHasErrors = computed(() => Boolean(sectionsError.value || activitiesError.value));

  const sectionByKey = computed(() =>
    sections.value.reduce<Record<string, WebsiteSection>>((acc, section) => {
      acc[section.key] = section;
      return acc;
    }, {})
  );

  function getSection(key: string): WebsiteSection | null {
    return sectionByKey.value[key] ?? null;
  }

  function isSectionVisible(key: string): boolean {
    if (!hasSectionsFromApi.value) return true;
    return Boolean(getSection(key));
  }

  function sectionTitle(key: string, fallback: string): string {
    return getSection(key)?.title || fallback;
  }

  function sectionSummary(key: string, fallback: string): string {
    return getSection(key)?.summary || fallback;
  }

  function sectionContent(key: string, fallback: string): string {
    return getSection(key)?.content || sectionSummary(key, fallback);
  }

  function getActivityIcon(type: ActivityType): string {
    const icons: Record<ActivityType, string> = {
      SATURDAY_COURSE: "🎲",
      EXCURSION: "🥾",
      WEEKEND_CAMP: "🎒",
      SUMMER_CAMP: "🏕️",
      PASTORETS: "🎭",
      EXTRA: "⭐"
    };

    return icons[type];
  }

  function getActivityTo(type: ActivityType): string {
    const links: Record<ActivityType, string> = {
      SATURDAY_COURSE: "/dissabtes",
      EXCURSION: "/activitats",
      WEEKEND_CAMP: "/colonies-cap-de-setmana",
      SUMMER_CAMP: "/colonies",
      PASTORETS: "/pastorets",
      EXTRA: "/activitats"
    };

    return links[type];
  }

  function getActivityTone(type: ActivityType): PublicActivityCard["tone"] {
    if (type === "EXCURSION" || type === "WEEKEND_CAMP") return "blue";
    if (type === "EXTRA") return "green";
    return "orange";
  }

  const visibleNavItems = computed(() =>
    publicNavItems.filter((item) => isSectionVisible(item.key))
  );

  const activityCards = computed<PublicActivityCard[]>(() => {
    if (activities.value.length === 0) return fallbackActivityCards;

    return activities.value.slice(0, 6).map((activity) => ({
      icon: getActivityIcon(activity.type),
      title: activity.title,
      text: activity.description ?? "Activitat publicada de l'Esplai 05.",
      to:
        activity.registrationOpen && activity.registrationFormId
          ? `/inscripcions/${activity.slug}`
          : getActivityTo(activity.type),
      tone: getActivityTone(activity.type)
    }));
  });

  return {
    activities,
    activityCards,
    apiHasErrors,
    getSection,
    isSectionVisible,
    sectionContent,
    sectionSummary,
    sectionTitle,
    visibleNavItems
  };
}
