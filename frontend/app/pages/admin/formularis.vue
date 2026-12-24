<script setup lang="ts">
import type { FormField, FormFieldType, RegistrationForm } from "~/types/api";

definePageMeta({
  layout: "admin",
  middleware: "admin"
});

type FormEditor = {
  name: string;
  description: string;
  version: number;
  isActive: boolean;
};

type FieldEditor = {
  key: string;
  label: string;
  type: FormFieldType;
  helpText: string;
  placeholder: string;
  isRequired: boolean;
  sortOrder: number;
  options: string;
};

type ActiveFilter = "ALL" | "YES" | "NO";

const fieldTypes: Array<{ value: FormFieldType; label: string }> = [
  { value: "TEXT", label: "Text curt" },
  { value: "TEXTAREA", label: "Text llarg" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Telefon" },
  { value: "NUMBER", label: "Numero" },
  { value: "DATE", label: "Data" },
  { value: "BOOLEAN", label: "Si/No" },
  { value: "SELECT", label: "Selector" },
  { value: "MULTISELECT", label: "Selector multiple" },
  { value: "FILE", label: "Fitxer" }
];

const api = useApi();
const forms = ref<RegistrationForm[]>([]);
const selectedFormId = ref<string | null>(null);
const selectedFieldId = ref<string | null>(null);
const activeFilter = ref<ActiveFilter>("ALL");
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

const emptyFormEditor = (): FormEditor => ({
  name: "",
  description: "",
  version: 1,
  isActive: true
});

const emptyFieldEditor = (): FieldEditor => ({
  key: "",
  label: "",
  type: "TEXT",
  helpText: "",
  placeholder: "",
  isRequired: false,
  sortOrder: 0,
  options: ""
});

const formEditor = reactive<FormEditor>(emptyFormEditor());
const fieldEditor = reactive<FieldEditor>(emptyFieldEditor());

const selectedForm = computed(
  () => forms.value.find((form) => form.id === selectedFormId.value) ?? null
);

const selectedField = computed(
  () => selectedForm.value?.fields.find((field) => field.id === selectedFieldId.value) ?? null
);

const isCreatingForm = computed(() => selectedFormId.value === null);
const isCreatingField = computed(() => selectedFieldId.value === null);

const filteredForms = computed(() =>
  forms.value.filter((form) => {
    if (activeFilter.value === "ALL") return true;
    return activeFilter.value === "YES" ? form.isActive : !form.isActive;
  })
);

function resetMessages() {
  errorMessage.value = "";
  successMessage.value = "";
}

function getFieldTypeLabel(type: FormFieldType): string {
  return fieldTypes.find((fieldType) => fieldType.value === type)?.label ?? type;
}

function fillFormEditor(form: RegistrationForm | null) {
  const source = form
    ? {
        name: form.name,
        description: form.description ?? "",
        version: form.version,
        isActive: form.isActive
      }
    : emptyFormEditor();

  Object.assign(formEditor, source);
}

function fillFieldEditor(field: FormField | null) {
  const source = field
    ? {
        key: field.key,
        label: field.label,
        type: field.type,
        helpText: field.helpText ?? "",
        placeholder: field.placeholder ?? "",
        isRequired: field.isRequired,
        sortOrder: field.sortOrder,
        options: field.options ?? ""
      }
    : emptyFieldEditor();

  Object.assign(fieldEditor, source);
}

async function loadForms() {
  loading.value = true;
  resetMessages();

  try {
    const response = await api.request<{ forms: RegistrationForm[] }>("/forms");
    forms.value = response.forms;

    if (selectedFormId.value) {
      const formStillExists = forms.value.some((form) => form.id === selectedFormId.value);
      if (!formStillExists) {
        selectedFormId.value = null;
        selectedFieldId.value = null;
        fillFormEditor(null);
        fillFieldEditor(null);
      }
    }

    if (selectedFieldId.value && selectedForm.value) {
      const fieldStillExists = selectedForm.value.fields.some(
        (field) => field.id === selectedFieldId.value
      );
      if (!fieldStillExists) {
        selectedFieldId.value = null;
        fillFieldEditor(null);
      }
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'han pogut carregar els formularis";
  } finally {
    loading.value = false;
  }
}

function selectForm(form: RegistrationForm) {
  resetMessages();
  selectedFormId.value = form.id;
  selectedFieldId.value = null;
  fillFormEditor(form);
  fillFieldEditor(null);
}

function startCreateForm() {
  resetMessages();
  selectedFormId.value = null;
  selectedFieldId.value = null;
  fillFormEditor(null);
  fillFieldEditor(null);
}

async function saveForm() {
  saving.value = true;
  resetMessages();

  const payload = {
    name: formEditor.name,
    description: formEditor.description || null,
    version: Number(formEditor.version),
    isActive: formEditor.isActive
  };

  try {
    if (isCreatingForm.value) {
      const response = await api.request<{ form: RegistrationForm }>("/forms", {
        method: "POST",
        body: payload
      });
      selectedFormId.value = response.form.id;
      successMessage.value = "Formulari creat";
    } else if (selectedFormId.value) {
      await api.request<{ form: RegistrationForm }>(`/forms/${selectedFormId.value}`, {
        method: "PATCH",
        body: payload
      });
      successMessage.value = "Formulari actualitzat";
    }

    await loadForms();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut desar el formulari";
  } finally {
    saving.value = false;
  }
}

async function deleteSelectedForm() {
  if (!selectedFormId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquest formulari?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/forms/${selectedFormId.value}`, {
      method: "DELETE"
    });
    selectedFormId.value = null;
    selectedFieldId.value = null;
    fillFormEditor(null);
    fillFieldEditor(null);
    successMessage.value = "Formulari eliminat";
    await loadForms();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut eliminar el formulari";
  } finally {
    saving.value = false;
  }
}

function selectField(field: FormField) {
  resetMessages();
  selectedFieldId.value = field.id;
  fillFieldEditor(field);
}

function startCreateField() {
  resetMessages();
  selectedFieldId.value = null;
  fillFieldEditor(null);
}

async function saveField() {
  if (!selectedFormId.value) return;
  saving.value = true;
  resetMessages();

  const payload = {
    label: fieldEditor.label,
    type: fieldEditor.type,
    helpText: fieldEditor.helpText || null,
    placeholder: fieldEditor.placeholder || null,
    isRequired: fieldEditor.isRequired,
    sortOrder: Number(fieldEditor.sortOrder),
    options: fieldEditor.options || null
  };

  try {
    if (isCreatingField.value) {
      const response = await api.request<{ field: FormField }>(
        `/forms/${selectedFormId.value}/fields`,
        {
          method: "POST",
          body: {
            ...payload,
            key: fieldEditor.key
          }
        }
      );
      selectedFieldId.value = response.field.id;
      successMessage.value = "Camp creat";
    } else if (selectedFieldId.value) {
      await api.request<{ field: FormField }>(
        `/forms/${selectedFormId.value}/fields/${selectedFieldId.value}`,
        {
          method: "PATCH",
          body: payload
        }
      );
      successMessage.value = "Camp actualitzat";
    }

    await loadForms();
    if (selectedFieldId.value && selectedForm.value) {
      const freshField =
        selectedForm.value.fields.find((field) => field.id === selectedFieldId.value) ?? null;
      fillFieldEditor(freshField);
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No s'ha pogut desar el camp";
  } finally {
    saving.value = false;
  }
}

async function deleteSelectedField() {
  if (!selectedFormId.value || !selectedFieldId.value) return;
  const confirmed = window.confirm("Segur que vols eliminar aquest camp?");
  if (!confirmed) return;

  saving.value = true;
  resetMessages();

  try {
    await api.request(`/forms/${selectedFormId.value}/fields/${selectedFieldId.value}`, {
      method: "DELETE"
    });
    selectedFieldId.value = null;
    fillFieldEditor(null);
    successMessage.value = "Camp eliminat";
    await loadForms();
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut eliminar el camp";
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  void loadForms();
});
</script>

<template>
  <section>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 class="text-3xl font-black text-slate-950">Formularis</h1>
        <p class="mt-2 max-w-3xl text-slate-600">
          Gestiona formularis d'inscripcio i els camps que ompliran les families.
        </p>
      </div>
      <button
        class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-black text-white hover:bg-blue-800"
        type="button"
        @click="startCreateForm"
      >
        Nou formulari
      </button>
    </div>

    <div class="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <label class="block max-w-sm">
        <span class="text-sm font-black text-slate-700">Estat</span>
        <select
          v-model="activeFilter"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
        >
          <option value="ALL">Tots</option>
          <option value="YES">Actius</option>
          <option value="NO">Inactius</option>
        </select>
      </label>
    </div>

    <div
      v-if="errorMessage"
      class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
    >
      {{ errorMessage }}
    </div>
    <div
      v-if="successMessage"
      class="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700"
    >
      {{ successMessage }}
    </div>

    <div class="mt-8 grid gap-6 xl:grid-cols-[minmax(360px,480px)_1fr]">
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 px-4 py-3">
          <h2 class="font-black text-slate-950">Llistat</h2>
        </div>
        <div v-if="loading" class="p-4 text-sm font-bold text-slate-500">
          Carregant formularis...
        </div>
        <div v-else-if="filteredForms.length === 0" class="p-4 text-sm font-bold text-slate-500">
          No hi ha formularis.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <button
            v-for="form in filteredForms"
            :key="form.id"
            class="grid w-full grid-cols-[1fr_auto] gap-3 px-4 py-3 text-left hover:bg-slate-50"
            :class="form.id === selectedFormId ? 'bg-blue-50' : ''"
            type="button"
            @click="selectForm(form)"
          >
            <span>
              <span class="block font-black text-slate-950">{{ form.name }}</span>
              <span class="mt-1 block text-sm text-slate-500">
                v{{ form.version }} · {{ form.fields.length }} camps
              </span>
            </span>
            <span
              class="rounded-full px-2 py-1 text-xs font-black"
              :class="form.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'"
            >
              {{ form.isActive ? "Actiu" : "Inactiu" }}
            </span>
          </button>
        </div>
      </div>

      <div class="grid gap-6">
        <form class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveForm">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-black text-slate-950">
              {{ isCreatingForm ? "Crear formulari" : "Editar formulari" }}
            </h2>
            <button
              v-if="!isCreatingForm"
              class="rounded-lg border border-red-200 px-3 py-2 text-sm font-black text-red-700 hover:bg-red-50"
              type="button"
              @click="deleteSelectedForm"
            >
              Eliminar
            </button>
          </div>

          <div class="mt-5 grid gap-4 md:grid-cols-[1fr_140px]">
            <label class="block">
              <span class="text-sm font-black text-slate-700">Nom</span>
              <input
                v-model="formEditor.name"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                required
              />
            </label>
            <label class="block">
              <span class="text-sm font-black text-slate-700">Versio</span>
              <input
                v-model.number="formEditor.version"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                min="1"
                type="number"
                required
              />
            </label>
            <label class="block md:col-span-2">
              <span class="text-sm font-black text-slate-700">Descripcio</span>
              <textarea
                v-model="formEditor.description"
                class="mt-1 h-28 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
              />
            </label>
          </div>

          <label class="mt-4 flex items-center gap-3">
            <input v-model="formEditor.isActive" type="checkbox" />
            <span class="text-sm font-black text-slate-700">Actiu</span>
          </label>

          <div class="mt-5 flex justify-end">
            <button
              class="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-60"
              :disabled="saving"
              type="submit"
            >
              {{ saving ? "Desant..." : "Desar" }}
            </button>
          </div>
        </form>

        <section v-if="selectedForm" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 class="font-black text-slate-950">Camps</h2>
              <p class="mt-1 text-sm text-slate-500">{{ selectedForm.fields.length }} camps configurats</p>
            </div>
            <button
              class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-black text-white hover:bg-blue-800"
              type="button"
              @click="startCreateField"
            >
              Nou camp
            </button>
          </div>

          <div class="mt-5 grid gap-5 2xl:grid-cols-[minmax(300px,420px)_1fr]">
            <div class="rounded-lg border border-slate-200">
              <div v-if="selectedForm.fields.length === 0" class="p-4 text-sm font-bold text-slate-500">
                No hi ha camps.
              </div>
              <div v-else class="divide-y divide-slate-100">
                <button
                  v-for="field in selectedForm.fields"
                  :key="field.id"
                  class="grid w-full grid-cols-[1fr_auto] gap-3 px-4 py-3 text-left hover:bg-slate-50"
                  :class="field.id === selectedFieldId ? 'bg-blue-50' : ''"
                  type="button"
                  @click="selectField(field)"
                >
                  <span>
                    <span class="block font-black text-slate-950">{{ field.label }}</span>
                    <span class="mt-1 block text-sm text-slate-500">
                      {{ field.key }} · {{ getFieldTypeLabel(field.type) }}
                    </span>
                  </span>
                  <span class="flex flex-col items-end gap-1">
                    <span class="text-xs font-black text-slate-500">#{{ field.sortOrder }}</span>
                    <span
                      v-if="field.isRequired"
                      class="rounded-full bg-orange-100 px-2 py-1 text-xs font-black text-orange-700"
                    >
                      Obligatori
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <form class="rounded-lg border border-slate-200 p-4" @submit.prevent="saveField">
              <div class="flex items-center justify-between gap-4">
                <h3 class="font-black text-slate-950">
                  {{ isCreatingField ? "Crear camp" : "Editar camp" }}
                </h3>
                <button
                  v-if="!isCreatingField"
                  class="rounded-lg border border-red-200 px-3 py-2 text-sm font-black text-red-700 hover:bg-red-50"
                  type="button"
                  @click="deleteSelectedField"
                >
                  Eliminar
                </button>
              </div>

              <div class="mt-4 grid gap-4 md:grid-cols-2">
                <label class="block">
                  <span class="text-sm font-black text-slate-700">Clau</span>
                  <input
                    v-model="fieldEditor.key"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700 disabled:bg-slate-100"
                    :disabled="!isCreatingField"
                    required
                  />
                </label>
                <label class="block">
                  <span class="text-sm font-black text-slate-700">Tipus</span>
                  <select
                    v-model="fieldEditor.type"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                    required
                  >
                    <option v-for="fieldType in fieldTypes" :key="fieldType.value" :value="fieldType.value">
                      {{ fieldType.label }}
                    </option>
                  </select>
                </label>
                <label class="block md:col-span-2">
                  <span class="text-sm font-black text-slate-700">Etiqueta</span>
                  <input
                    v-model="fieldEditor.label"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                    required
                  />
                </label>
                <label class="block">
                  <span class="text-sm font-black text-slate-700">Placeholder</span>
                  <input
                    v-model="fieldEditor.placeholder"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                  />
                </label>
                <label class="block">
                  <span class="text-sm font-black text-slate-700">Ordre</span>
                  <input
                    v-model.number="fieldEditor.sortOrder"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                    type="number"
                  />
                </label>
                <label class="block md:col-span-2">
                  <span class="text-sm font-black text-slate-700">Ajuda</span>
                  <input
                    v-model="fieldEditor.helpText"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                  />
                </label>
                <label class="block md:col-span-2">
                  <span class="text-sm font-black text-slate-700">Opcions</span>
                  <textarea
                    v-model="fieldEditor.options"
                    class="mt-1 h-24 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
                  />
                </label>
              </div>

              <label class="mt-4 flex items-center gap-3">
                <input v-model="fieldEditor.isRequired" type="checkbox" />
                <span class="text-sm font-black text-slate-700">Obligatori</span>
              </label>

              <div class="mt-5 flex justify-end">
                <button
                  class="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-60"
                  :disabled="saving"
                  type="submit"
                >
                  {{ saving ? "Desant..." : "Desar camp" }}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  </section>
</template>
