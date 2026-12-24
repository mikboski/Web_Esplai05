<script setup lang="ts">
import type { Activity, FormField, RegistrationForm } from "~/types/api";

type RegistrationPayload = {
  activityId: string;
  family: {
    displayName: string;
    bankAccountIban: string | null;
    notes: string | null;
    guardians: Array<{
      firstName: string;
      lastName: string;
      email: string | null;
      phone: string | null;
      isPrimary: boolean;
    }>;
  };
  child: {
    firstName: string;
    lastName: string;
    birthDate: string | null;
    notes: string | null;
  };
  answers: Array<{
    fieldId: string;
    value: string | null;
  }>;
};

const route = useRoute();
const api = useApi();
const slug = computed(() => String(route.params.slug));
const saving = ref(false);
const submitted = ref(false);
const errorMessage = ref("");

const familyForm = reactive({
  displayName: "",
  bankAccountIban: "",
  notes: ""
});

const guardianForm = reactive({
  firstName: "",
  lastName: "",
  email: "",
  phone: ""
});

const childForm = reactive({
  firstName: "",
  lastName: "",
  birthDate: "",
  notes: ""
});

const answers = reactive<Record<string, string>>({});

const { data: activitiesData, pending: activitiesPending } = useAsyncData(
  () => `registration-activity-${slug.value}`,
  () => api.request<{ activities: Activity[] }>("/activities/public"),
  {
    default: () => ({ activities: [] }),
    watch: [slug]
  }
);

const activity = computed(
  () => activitiesData.value.activities.find((item) => item.slug === slug.value) ?? null
);

const { data: formData, pending: formPending } = useAsyncData(
  () => `registration-form-${activity.value?.registrationFormId ?? "none"}`,
  async () => {
    if (!activity.value?.registrationFormId) return { form: null };
    return api.request<{ form: RegistrationForm }>(
      `/forms/${activity.value.registrationFormId}/public`
    );
  },
  {
    default: () => ({ form: null }),
    watch: [activity]
  }
);

const form = computed(() => formData.value.form);
const loading = computed(() => activitiesPending.value || formPending.value);
const canRegister = computed(
  () => Boolean(activity.value?.registrationOpen && activity.value.registrationFormId && form.value)
);

function toIsoDate(value: string): string | null {
  return value ? new Date(`${value}T00:00:00`).toISOString() : null;
}

function getOptions(field: FormField): string[] {
  return (field.options ?? "")
    .split(/\r?\n|,/)
    .map((option) => option.trim())
    .filter(Boolean);
}

function getAnswerValue(field: FormField): string | null {
  const value = answers[field.id];

  if (field.type === "BOOLEAN") {
    return value === "true" ? "true" : "false";
  }

  return typeof value === "string" && value.trim() ? value.trim() : null;
}

async function submitRegistration() {
  if (!activity.value || !form.value) return;
  saving.value = true;
  errorMessage.value = "";

  const payload: RegistrationPayload = {
    activityId: activity.value.id,
    family: {
      displayName: familyForm.displayName,
      bankAccountIban: familyForm.bankAccountIban || null,
      notes: familyForm.notes || null,
      guardians: [
        {
          firstName: guardianForm.firstName,
          lastName: guardianForm.lastName,
          email: guardianForm.email || null,
          phone: guardianForm.phone || null,
          isPrimary: true
        }
      ]
    },
    child: {
      firstName: childForm.firstName,
      lastName: childForm.lastName,
      birthDate: toIsoDate(childForm.birthDate),
      notes: childForm.notes || null
    },
    answers: form.value.fields.map((field) => ({
      fieldId: field.id,
      value: getAnswerValue(field)
    }))
  };

  try {
    await api.request("/registrations", {
      method: "POST",
      body: payload
    });
    submitted.value = true;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No s'ha pogut enviar la inscripció";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="section-pad bg-[#f0f6ff]">
    <div class="container-page">
      <div v-if="loading" class="rounded-[28px] border border-blue-100 bg-white p-8 text-center font-black text-slate-500">
        Carregant formulari...
      </div>

      <div v-else-if="!activity" class="rounded-[28px] border border-blue-100 bg-white p-8 text-center">
        <h1 class="font-display text-4xl font-extrabold text-blue-900">Activitat no trobada</h1>
        <NuxtLink class="pill mt-6 inline-flex bg-orange-500 px-6 py-3 font-black text-white" to="/activitats">
          Veure activitats
        </NuxtLink>
      </div>

      <div v-else-if="submitted" class="rounded-[32px] bg-blue-900 px-6 py-16 text-center text-white">
        <h1 class="font-display text-5xl font-extrabold">Inscripció rebuda</h1>
        <p class="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/80">
          Hem rebut la inscripció per a {{ activity.title }}. Ens posarem en contacte amb vosaltres si necessitem més informació.
        </p>
        <NuxtLink class="pill mt-8 inline-flex bg-white px-7 py-4 font-black text-blue-900 hover:bg-orange-500 hover:text-white" to="/">
          Tornar a l'inici
        </NuxtLink>
      </div>

      <div v-else-if="!canRegister" class="rounded-[28px] border border-blue-100 bg-white p-8 text-center">
        <h1 class="font-display text-4xl font-extrabold text-blue-900">{{ activity.title }}</h1>
        <p class="mx-auto mt-4 max-w-2xl leading-8 text-slate-600">
          Les inscripcions d'aquesta activitat no estan obertes ara mateix.
        </p>
      </div>

      <div v-else class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form class="rounded-[28px] border border-blue-100 bg-white p-6 shadow-sm md:p-8" @submit.prevent="submitRegistration">
          <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
            Inscripció
          </p>
          <h1 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">{{ activity.title }}</h1>
          <p v-if="activity.description" class="mt-4 leading-8 text-slate-600">{{ activity.description }}</p>

          <div v-if="errorMessage" class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {{ errorMessage }}
          </div>

          <div class="mt-8 grid gap-5">
            <h2 class="font-black text-blue-900">Família</h2>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="block md:col-span-2">
                <span class="text-sm font-black text-slate-700">Nom de la família</span>
                <input v-model="familyForm.displayName" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" required />
              </label>
              <label class="block md:col-span-2">
                <span class="text-sm font-black text-slate-700">IBAN</span>
                <input v-model="familyForm.bankAccountIban" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" />
              </label>
            </div>

            <h2 class="mt-4 font-black text-blue-900">Responsable principal</h2>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="block">
                <span class="text-sm font-black text-slate-700">Nom</span>
                <input v-model="guardianForm.firstName" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" required />
              </label>
              <label class="block">
                <span class="text-sm font-black text-slate-700">Cognoms</span>
                <input v-model="guardianForm.lastName" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" required />
              </label>
              <label class="block">
                <span class="text-sm font-black text-slate-700">Email</span>
                <input v-model="guardianForm.email" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" type="email" required />
              </label>
              <label class="block">
                <span class="text-sm font-black text-slate-700">Telèfon</span>
                <input v-model="guardianForm.phone" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" type="tel" />
              </label>
            </div>

            <h2 class="mt-4 font-black text-blue-900">Infant</h2>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="block">
                <span class="text-sm font-black text-slate-700">Nom</span>
                <input v-model="childForm.firstName" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" required />
              </label>
              <label class="block">
                <span class="text-sm font-black text-slate-700">Cognoms</span>
                <input v-model="childForm.lastName" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" required />
              </label>
              <label class="block">
                <span class="text-sm font-black text-slate-700">Data de naixement</span>
                <input v-model="childForm.birthDate" class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" type="date" />
              </label>
              <label class="block md:col-span-2">
                <span class="text-sm font-black text-slate-700">Notes mèdiques o observacions</span>
                <textarea v-model="childForm.notes" class="mt-1 h-28 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600" />
              </label>
            </div>

            <template v-if="form?.fields.length">
              <h2 class="mt-4 font-black text-blue-900">{{ form.name }}</h2>
              <div class="grid gap-4">
                <label v-for="field in form.fields" :key="field.id" class="block">
                  <span class="text-sm font-black text-slate-700">{{ field.label }}</span>
                  <span v-if="field.isRequired" class="text-orange-600"> *</span>

                  <textarea
                    v-if="field.type === 'TEXTAREA'"
                    v-model="answers[field.id]"
                    class="mt-1 h-28 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                    :placeholder="field.placeholder ?? ''"
                    :required="field.isRequired"
                  />
                  <select
                    v-else-if="field.type === 'SELECT'"
                    v-model="answers[field.id]"
                    class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                    :required="field.isRequired"
                  >
                    <option value="">Selecciona una opció</option>
                    <option v-for="option in getOptions(field)" :key="option" :value="option">{{ option }}</option>
                  </select>
                  <label v-else-if="field.type === 'BOOLEAN'" class="mt-2 flex items-center gap-3">
                    <input
                      :checked="answers[field.id] === 'true'"
                      type="checkbox"
                      @change="answers[field.id] = ($event.target as HTMLInputElement).checked ? 'true' : 'false'"
                    />
                    <span class="text-sm font-bold text-slate-600">{{ field.helpText || "Sí" }}</span>
                  </label>
                  <input
                    v-else
                    v-model="answers[field.id]"
                    class="mt-1 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                    :placeholder="field.placeholder ?? ''"
                    :required="field.isRequired"
                    :type="field.type === 'EMAIL' ? 'email' : field.type === 'PHONE' ? 'tel' : field.type === 'NUMBER' ? 'number' : field.type === 'DATE' ? 'date' : 'text'"
                  />
                  <span v-if="field.helpText && field.type !== 'BOOLEAN'" class="mt-1 block text-sm text-slate-500">{{ field.helpText }}</span>
                </label>
              </div>
            </template>

            <button
              class="pill mt-4 bg-orange-500 px-8 py-4 font-black text-white shadow-xl shadow-orange-500/25 hover:bg-orange-700 disabled:opacity-60"
              :disabled="saving"
              type="submit"
            >
              {{ saving ? "Enviant..." : "Enviar inscripció" }}
            </button>
          </div>
        </form>

        <aside class="h-fit rounded-[28px] border border-blue-100 bg-white p-6 shadow-sm">
          <h2 class="font-black text-blue-900">Resum</h2>
          <p class="mt-3 text-lg font-black text-slate-900">{{ activity.title }}</p>
          <p class="mt-2 text-sm leading-6 text-slate-500">{{ form?.name }}</p>
          <p class="mt-6 rounded-2xl bg-blue-50 p-4 text-sm font-bold leading-6 text-blue-900">
            En enviar el formulari, l'equip de l'esplai rebrà la inscripció i la podrà revisar des del panell d'administració.
          </p>
        </aside>
      </div>
    </div>
  </section>
</template>
