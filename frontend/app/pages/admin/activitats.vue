<script setup lang="ts">
import type { Activity, ActivityType, RegistrationForm } from "~/types/api";

definePageMeta({
  layout: "admin",
  middleware: "admin"
});

type ActivityForm = {
  academicYearId: string;
  type: ActivityType;
  title: string;
  slug: string;
  description: string;
  startsAt: string;
  endsAt: string;
  isPublished: boolean;
  registrationOpen: boolean;
  registrationFormId: string;
};

type DocumentForm = {
  title: string;
  fileUrl: string;
  fileName: string;
  sortOrder: number;
};

type VisibilityFilter = "ALL" | "YES" | "NO";

const activityTypes: Array<{ value: ActivityType; label: string }> = [
  { value: "SATURDAY_COURSE", label: "Dissabtes" },
  { value: "EXCURSION", label: "Excursio" },
  { value: "WEEKEND_CAMP", label: "Colonies cap de setmana" },
  { value: "SUMMER_CAMP", label: "Colonies d'estiu" },
  { value: "PASTORETS", label: "Pastorets" },
  { value: "EXTRA", label: "Extra" }
];

const api = useApi();
const activities = ref<Activity[]>([]);
const forms = ref<RegistrationForm[]>([]);
const selectedActivityId = ref<string | null>(null);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const successMessage = ref("");
const typeFilter = ref<ActivityType | "ALL">("ALL");
const publishedFilter = ref<VisibilityFilter>("ALL");
const registrationOpenFilter = ref<VisibilityFilter>("ALL");

const emptyActivityForm = (): ActivityForm => ({
  academicYearId: "",
  type: "SATURDAY_COURSE",
  title: "",
  slug: "",
  description: "",
  startsAt: "",
  endsAt: "",
  isPublished: false,
  registrationOpen: false,
  registrationFormId: ""
});

const emptyDocumentForm = (): DocumentForm => ({
  title: "",
  fileUrl: "",
  fileName: "",
  sortOrder: 0
});

const activityForm = reactive<ActivityForm>(emptyActivityForm());
const documentForm = reactive<DocumentForm>(emptyDocumentForm());

const selectedActivity = computed(
  () => activities.value.find((activity) => activity.id === selectedActivityId.value) ?? null
);

const isCreating = computed(() => selectedActivityId.value === null);

const filteredActivities = computed(() =>
  activities.value.filter((activity) => {
    const matchesType = typeFilter.value === "ALL" || activity.type === typeFilter.value;
    const matchesPublished =
      publishedFilter.value === "ALL" ||
      (publishedFilter.value === "YES" ? activity.isPublished : !activity.isPublished);
    const matchesOpen =
      registrationOpenFilter.value === "ALL" ||
      (registrationOpenFilter.value === "YES" ? activity.registrationOpen : !activity.registrationOpen);

    return matchesType && matchesPublished && matchesOpen;
  })
);

function resetMessages() {
  errorMessage.value = "";
  successMessage.value = "";
}

function toInputDate(value: string | null): string {
  return value ? value.slice(0, 16) : "";
}

function toIsoDate(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

function getActivityTypeLabel(type: ActivityType): string {
  return activityTypes.find((item) => item.value === type)?.label ?? type;
}

function fillActivityForm(activity: Activity | null) {
  const source = activity
    ? {
        academicYearId: activity.academicYearId,
        type: activity.type,
        title: activity.title,
        slug: activity.slug,
        description: activity.description ?? "",
        startsAt: toInputDate(activity.startsAt),
        endsAt: toInputDate(activity.endsAt),
        isPublished: activity.isPublished,
        registrationOpen: activity.registrationOpen,
        registrationFormId: activity.registrationFormId ?? ""
      }
    : emptyActivityForm();

  Object.assign(activityForm, source);
}

function resetDocumentForm() {
  Object.assign(documentForm, emptyDocumentForm());
}

async function loadActivities() {
  loading.value = true;
  resetMessages();

  try {
    const query = typeFilter.value === "ALL" ? "" : `?type=${typeFilter.value}`;
    const response = await api.request<{ activities: Activity[] }>(`/activities${query}`);
    activities.value = response.activities;

    if (selectedActivityId.value) {
      const stillExists = activities.value.some(
        (activity) => activity.id === selectedActivityId.value
      );
      if (!stillExists) {
        selectedActivityId.value = null;
        fillActivityForm(null);
      }
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'han pogut carregar les activitats";
  } finally {
    loading.value = false;
  }
}

async function loadForms() {
  try {
    const response = await api.request<{ forms: RegistrationForm[] }>("/forms");
    forms.value = response.forms;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'han pogut carregar els formularis";
  }
}

function selectActivity(activity: Activity) {
  resetMessages();
  selectedActivityId.value = activity.id;
  fillActivityForm(activity);
  resetDocumentForm();
}

function startCreateActivity() {
  resetMessages();
  selectedActivityId.value = null;
  fillActivityForm(null);
  resetDocumentForm();
}

async function saveActivity() {
  saving.value = true;
  resetMessages();

  const payload = {
    type: activityForm.type,
    title: activityForm.title,
    slug: activityForm.slug,
    description: activityForm.description || null,
    startsAt: toIsoDate(activityForm.startsAt),
    endsAt: toIsoDate(activityForm.endsAt),
    isPublished: activityForm.isPublished,
    registrationOpen: activityForm.registrationOpen,
    registrationFormId: activityForm.registrationFormId || null
  };

  try {
    if (isCreating.value) {
      await api.request<{ activity: Activity }>("/activities", {
        method: "POST",
        body: {
          ...payload,
          academicYearId: activityForm.academicYearId
        }
      });
      successMessage.value = "Activitat creada";
    } else if (selectedActivityId.value) {
      await api.request<{ activity: Activity }>(`/activities/${selectedActivityId.value}`, {
        method: "PATCH",
        body: payload
      });
      successMessage.value = "Activitat actualitzada";
    }

    await loadActivities();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut desar l'activitat";
  } finally {
    saving.value = false;
  }
}

async function deleteSelectedActivity() {
  if (!selectedActivityId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquesta activitat?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/activities/${selectedActivityId.value}`, {
      method: "DELETE"
    });
    selectedActivityId.value = null;
    fillActivityForm(null);
    successMessage.value = "Activitat eliminada";
    await loadActivities();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut eliminar l'activitat";
  } finally {
    saving.value = false;
  }
}

async function addDocument() {
  if (!selectedActivityId.value) return;
  saving.value = true;
  resetMessages();

  try {
    await api.request(`/activities/${selectedActivityId.value}/documents`, {
      method: "POST",
      body: {
        title: documentForm.title,
        fileUrl: documentForm.fileUrl,
        fileName: documentForm.fileName || null,
        sortOrder: Number(documentForm.sortOrder)
      }
    });
    resetDocumentForm();
    successMessage.value = "Document afegit";
    await loadActivities();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut afegir el document";
  } finally {
    saving.value = false;
  }
}

async function deleteDocument(documentId: string) {
  if (!selectedActivityId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquest document?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/activities/${selectedActivityId.value}/documents/${documentId}`, {
      method: "DELETE"
    });
    successMessage.value = "Document eliminat";
    await loadActivities();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut eliminar el document";
  } finally {
    saving.value = false;
  }
}

watch(typeFilter, () => {
  void loadActivities();
});

onMounted(() => {
  void loadActivities();
  void loadForms();
});
</script>

<template>
  <section>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 class="text-3xl font-black text-slate-950">Activitats</h1>
        <p class="mt-2 max-w-3xl text-slate-600">
          Gestiona dissabtes, excursions, colonies, pastorets i activitats extra.
        </p>
      </div>
      <button class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-black text-white hover:bg-blue-800" type="button" @click="startCreateActivity">
        Nova activitat
      </button>
    </div>

    <div class="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
      <label class="block">
        <span class="text-sm font-black text-slate-700">Tipus</span>
        <select v-model="typeFilter" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700">
          <option value="ALL">Tots</option>
          <option v-for="type in activityTypes" :key="type.value" :value="type.value">{{ type.label }}</option>
        </select>
      </label>
      <label class="block">
        <span class="text-sm font-black text-slate-700">Publicada</span>
        <select v-model="publishedFilter" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700">
          <option value="ALL">Totes</option>
          <option value="YES">Si</option>
          <option value="NO">No</option>
        </select>
      </label>
      <label class="block">
        <span class="text-sm font-black text-slate-700">Inscripcions</span>
        <select v-model="registrationOpenFilter" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700">
          <option value="ALL">Totes</option>
          <option value="YES">Obertes</option>
          <option value="NO">Tancades</option>
        </select>
      </label>
    </div>

    <div v-if="errorMessage" class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{{ successMessage }}</div>

    <div class="mt-8 grid gap-6 xl:grid-cols-[minmax(380px,520px)_1fr]">
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 px-4 py-3">
          <h2 class="font-black text-slate-950">Llistat</h2>
        </div>
        <div v-if="loading" class="p-4 text-sm font-bold text-slate-500">Carregant activitats...</div>
        <div v-else-if="filteredActivities.length === 0" class="p-4 text-sm font-bold text-slate-500">No hi ha activitats.</div>
        <div v-else class="divide-y divide-slate-100">
          <button
            v-for="activity in filteredActivities"
            :key="activity.id"
            class="grid w-full grid-cols-[1fr_auto] gap-3 px-4 py-3 text-left hover:bg-slate-50"
            :class="activity.id === selectedActivityId ? 'bg-blue-50' : ''"
            type="button"
            @click="selectActivity(activity)"
          >
            <span>
              <span class="block font-black text-slate-950">{{ activity.title }}</span>
              <span class="mt-1 block text-sm text-slate-500">{{ getActivityTypeLabel(activity.type) }} · /{{ activity.slug }}</span>
            </span>
            <span class="flex flex-col items-end gap-1">
              <span class="rounded-full px-2 py-1 text-xs font-black" :class="activity.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'">
                {{ activity.isPublished ? "Publicada" : "No publicada" }}
              </span>
              <span class="rounded-full px-2 py-1 text-xs font-black" :class="activity.registrationOpen ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'">
                {{ activity.registrationOpen ? "Oberta" : "Tancada" }}
              </span>
            </span>
          </button>
        </div>
      </div>

      <div class="grid gap-6">
        <form class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveActivity">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-black text-slate-950">{{ isCreating ? "Crear activitat" : "Editar activitat" }}</h2>
            <button v-if="!isCreating" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-black text-red-700 hover:bg-red-50" type="button" @click="deleteSelectedActivity">
              Eliminar
            </button>
          </div>

          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <label class="block">
              <span class="text-sm font-black text-slate-700">Curs ID</span>
              <input v-model="activityForm.academicYearId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" :disabled="!isCreating" required />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Tipus</span>
              <select v-model="activityForm.type" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" required>
                <option v-for="type in activityTypes" :key="type.value" :value="type.value">{{ type.label }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Titol</span>
              <input v-model="activityForm.title" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" required />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Slug</span>
              <input v-model="activityForm.slug" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" required />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Inici</span>
              <input v-model="activityForm.startsAt" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" type="datetime-local" />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Final</span>
              <input v-model="activityForm.endsAt" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" type="datetime-local" />
            </label>
            <label class="block md:col-span-2">
              <span class="text-sm font-black text-slate-700">Formulari</span>
              <select v-model="activityForm.registrationFormId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700">
                <option value="">Sense formulari</option>
                <option v-for="form in forms" :key="form.id" :value="form.id">
                  {{ form.name }} · v{{ form.version }} · {{ form.isActive ? "actiu" : "inactiu" }}
                </option>
              </select>
            </label>
          </div>

          <div class="mt-4 flex flex-wrap gap-5">
            <label class="flex items-center gap-3">
              <input v-model="activityForm.isPublished" type="checkbox" />
              <span class="text-sm font-black text-slate-700">Publicada</span>
            </label>
            <label class="flex items-center gap-3">
              <input v-model="activityForm.registrationOpen" type="checkbox" />
              <span class="text-sm font-black text-slate-700">Inscripcions obertes</span>
            </label>
          </div>

          <label class="mt-4 block">
            <span class="text-sm font-black text-slate-700">Descripcio</span>
            <textarea v-model="activityForm.description" class="mt-1 h-36 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" />
          </label>

          <div class="mt-5 flex justify-end">
            <button class="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-60" :disabled="saving" type="submit">
              {{ saving ? "Desant..." : "Desar" }}
            </button>
          </div>
        </form>

        <section v-if="selectedActivity" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="font-black text-slate-950">Documents</h2>
          <p class="mt-1 text-sm text-slate-500">Metadades de PDFs. La pujada real de fitxers la completarem mes endavant.</p>

          <div class="mt-4 divide-y divide-slate-100">
            <div v-if="selectedActivity.documents.length === 0" class="py-3 text-sm font-bold text-slate-500">No hi ha documents.</div>
            <div v-for="document in selectedActivity.documents" :key="document.id" class="flex items-center justify-between gap-4 py-3">
              <div>
                <p class="font-black text-slate-900">{{ document.title }}</p>
                <p class="text-sm text-slate-500">{{ document.fileUrl }}</p>
              </div>
              <button class="rounded-lg border border-red-200 px-3 py-2 text-sm font-black text-red-700 hover:bg-red-50" type="button" @click="deleteDocument(document.id)">
                Eliminar
              </button>
            </div>
          </div>

          <form class="mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2" @submit.prevent="addDocument">
            <input v-model="documentForm.title" class="rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" placeholder="Titol" required />
            <input v-model="documentForm.fileUrl" class="rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" placeholder="/uploads/document.pdf" required />
            <input v-model="documentForm.fileName" class="rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" placeholder="Nom del fitxer" />
            <input v-model.number="documentForm.sortOrder" class="rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" type="number" placeholder="Ordre" />
            <button class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-black text-white hover:bg-blue-800 md:col-span-2" type="submit">
              Afegir document
            </button>
          </form>
        </section>
      </div>
    </div>
  </section>
</template>
