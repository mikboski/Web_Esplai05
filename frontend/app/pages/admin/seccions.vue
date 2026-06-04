<script setup lang="ts">
import type { WebsiteSection } from "~/types/api";

definePageMeta({
  layout: "admin",
  middleware: "admin"
});

type SectionForm = {
  key: string;
  title: string;
  slug: string;
  isVisible: boolean;
  sortOrder: number;
  summary: string;
  content: string;
};

type DocumentForm = {
  title: string;
  fileUrl: string;
  fileName: string;
  sortOrder: number;
};

const api = useApi();
const sections = ref<WebsiteSection[]>([]);
const selectedSectionId = ref<string | null>(null);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const emptySectionForm = (): SectionForm => ({
  key: "",
  title: "",
  slug: "",
  isVisible: true,
  sortOrder: 0,
  summary: "",
  content: ""
});

const emptyDocumentForm = (): DocumentForm => ({
  title: "",
  fileUrl: "",
  fileName: "",
  sortOrder: 0
});

const sectionForm = reactive<SectionForm>(emptySectionForm());
const documentForm = reactive<DocumentForm>(emptyDocumentForm());

const selectedSection = computed(
  () => sections.value.find((section) => section.id === selectedSectionId.value) ?? null
);

const isCreating = computed(() => selectedSectionId.value === null);

function resetMessages() {
  errorMessage.value = "";
  successMessage.value = "";
}

function fillSectionForm(section: WebsiteSection | null) {
  const source = section
    ? {
        key: section.key,
        title: section.title,
        slug: section.slug,
        isVisible: section.isVisible,
        sortOrder: section.sortOrder,
        summary: section.summary ?? "",
        content: section.content ?? ""
      }
    : emptySectionForm();

  Object.assign(sectionForm, source);
}

function resetDocumentForm() {
  Object.assign(documentForm, emptyDocumentForm());
}

async function loadSections() {
  loading.value = true;
  resetMessages();

  try {
    const response = await api.request<{ sections: WebsiteSection[] }>("/sections");
    sections.value = response.sections;

    if (selectedSectionId.value) {
      const stillExists = sections.value.some(
        (section) => section.id === selectedSectionId.value
      );
      if (!stillExists) {
        selectedSectionId.value = null;
        fillSectionForm(null);
      }
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'han pogut carregar les seccions";
  } finally {
    loading.value = false;
  }
}

function selectSection(section: WebsiteSection) {
  resetMessages();
  selectedSectionId.value = section.id;
  fillSectionForm(section);
  resetDocumentForm();
}

function startCreateSection() {
  resetMessages();
  selectedSectionId.value = null;
  fillSectionForm(null);
  resetDocumentForm();
}

async function saveSection() {
  saving.value = true;
  resetMessages();

  const payload = {
    title: sectionForm.title,
    slug: sectionForm.slug,
    isVisible: sectionForm.isVisible,
    sortOrder: Number(sectionForm.sortOrder),
    summary: sectionForm.summary || null,
    content: sectionForm.content || null
  };

  try {
    if (isCreating.value) {
      await api.request<{ section: WebsiteSection }>("/sections", {
        method: "POST",
        body: {
          ...payload,
          key: sectionForm.key
        }
      });
      successMessage.value = "Secció creada";
    } else if (selectedSectionId.value) {
      await api.request<{ section: WebsiteSection }>(
        `/sections/${selectedSectionId.value}`,
        {
          method: "PATCH",
          body: payload
        }
      );
      successMessage.value = "Secció actualitzada";
    }

    await loadSections();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'ha pogut desar la secció";
  } finally {
    saving.value = false;
  }
}

async function deleteSelectedSection() {
  if (!selectedSectionId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquesta secció?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/sections/${selectedSectionId.value}`, {
      method: "DELETE"
    });
    selectedSectionId.value = null;
    fillSectionForm(null);
    successMessage.value = "Secció eliminada";
    await loadSections();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'ha pogut eliminar la secció";
  } finally {
    saving.value = false;
  }
}

async function addDocument() {
  if (!selectedSectionId.value) return;
  saving.value = true;
  resetMessages();

  try {
    await api.request(`/sections/${selectedSectionId.value}/documents`, {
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
    await loadSections();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'ha pogut afegir el document";
  } finally {
    saving.value = false;
  }
}

async function deleteDocument(documentId: string) {
  if (!selectedSectionId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquest document?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/sections/${selectedSectionId.value}/documents/${documentId}`, {
      method: "DELETE"
    });
    successMessage.value = "Document eliminat";
    await loadSections();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'ha pogut eliminar el document";
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  void loadSections();
});
</script>

<template>
  <section>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 class="text-3xl font-black text-slate-950">Seccions</h1>
        <p class="mt-2 max-w-3xl text-slate-600">
          Gestiona el contingut principal de la web pública i decideix quines seccions són visibles.
        </p>
      </div>
      <button
        class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-black text-white hover:bg-blue-800"
        type="button"
        @click="startCreateSection"
      >
        Nova secció
      </button>
    </div>

    <div v-if="errorMessage" class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
      {{ errorMessage }}
    </div>
    <div v-if="successMessage" class="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
      {{ successMessage }}
    </div>

    <div class="mt-8 grid gap-6 xl:grid-cols-[minmax(360px,480px)_1fr]">
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 px-4 py-3">
          <h2 class="font-black text-slate-950">Llistat</h2>
        </div>

        <div v-if="loading" class="p-4 text-sm font-bold text-slate-500">Carregant seccions...</div>
        <div v-else-if="sections.length === 0" class="p-4 text-sm font-bold text-slate-500">No hi ha seccions.</div>
        <div v-else class="divide-y divide-slate-100">
          <button
            v-for="section in sections"
            :key="section.id"
            class="grid w-full grid-cols-[1fr_auto] gap-3 px-4 py-3 text-left hover:bg-slate-50"
            :class="section.id === selectedSectionId ? 'bg-blue-50' : ''"
            type="button"
            @click="selectSection(section)"
          >
            <span>
              <span class="block font-black text-slate-950">{{ section.title }}</span>
              <span class="mt-1 block text-sm text-slate-500">/{{ section.slug }} · ordre {{ section.sortOrder }}</span>
            </span>
            <span
              class="h-fit rounded-full px-2 py-1 text-xs font-black"
              :class="section.isVisible ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'"
            >
              {{ section.isVisible ? "Visible" : "Oculta" }}
            </span>
          </button>
        </div>
      </div>

      <div class="grid gap-6">
        <form class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveSection">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-black text-slate-950">{{ isCreating ? "Crear secció" : "Editar secció" }}</h2>
            <button
              v-if="!isCreating"
              class="rounded-lg border border-red-200 px-3 py-2 text-sm font-black text-red-700 hover:bg-red-50"
              type="button"
              @click="deleteSelectedSection"
            >
              Eliminar
            </button>
          </div>

          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <label class="block">
              <span class="text-sm font-black text-slate-700">Clau</span>
              <input
                v-model="sectionForm.key"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                :disabled="!isCreating"
                required
              />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Títol</span>
              <input v-model="sectionForm.title" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" required />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Slug</span>
              <input v-model="sectionForm.slug" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" required />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Ordre</span>
              <input v-model.number="sectionForm.sortOrder" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" type="number" />
            </label>
          </div>

          <label class="mt-4 flex items-center gap-3">
            <input v-model="sectionForm.isVisible" type="checkbox" />
            <span class="text-sm font-black text-slate-700">Secció visible</span>
          </label>

          <label class="mt-4 block">
            <span class="text-sm font-black text-slate-700">Resum</span>
            <textarea v-model="sectionForm.summary" class="mt-1 h-24 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" />
          </label>

          <label class="mt-4 block">
            <span class="text-sm font-black text-slate-700">Contingut</span>
            <textarea v-model="sectionForm.content" class="mt-1 h-40 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" />
          </label>

          <div class="mt-5 flex justify-end">
            <button class="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-60" :disabled="saving" type="submit">
              {{ saving ? "Desant..." : "Desar" }}
            </button>
          </div>
        </form>

        <section v-if="selectedSection" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="font-black text-slate-950">Documents</h2>
          <p class="mt-1 text-sm text-slate-500">Metadades de PDFs. La pujada real de fitxers la completarem més endavant.</p>

          <div class="mt-4 divide-y divide-slate-100">
            <div v-if="selectedSection.documents.length === 0" class="py-3 text-sm font-bold text-slate-500">No hi ha documents.</div>
            <div v-for="document in selectedSection.documents" :key="document.id" class="flex items-center justify-between gap-4 py-3">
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
            <input v-model="documentForm.title" class="rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700" placeholder="Títol" required />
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
