<script setup lang="ts">
definePageMeta({
  middleware: "admin"
});

const auth = useAdminAuth();
const loginUrl = auth.loginUrl;
const devEmail = ref("admin@esplai05.local");
const devLoading = ref(false);
const devError = ref("");
const showDevLogin = import.meta.dev;

async function submitDevLogin() {
  devLoading.value = true;
  devError.value = "";

  try {
    await auth.devLogin(devEmail.value);
  } catch (error) {
    devError.value =
      error instanceof Error ? error.message : "No s'ha pogut iniciar sessio local";
  } finally {
    devLoading.value = false;
  }
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-50 px-4">
    <section class="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <p class="font-display text-3xl font-extrabold text-blue-900">Esplai 05</p>
      <h1 class="mt-6 text-2xl font-black text-slate-950">Entrada d'administradors</h1>
      <p class="mt-3 leading-7 text-slate-600">
        Inicia sessio amb el compte de Google autoritzat. Nomes els correus afegits com a administradors poden entrar.
      </p>
      <a
        class="mt-8 flex w-full items-center justify-center rounded-lg bg-blue-900 px-4 py-3 text-sm font-black text-white hover:bg-blue-800"
        :href="loginUrl"
      >
        Entrar amb Google
      </a>

      <form
        v-if="showDevLogin"
        class="mt-6 border-t border-slate-200 pt-6"
        @submit.prevent="submitDevLogin"
      >
        <label class="block">
          <span class="text-sm font-black text-slate-700">Login local</span>
          <input
            v-model="devEmail"
            class="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-700"
            required
            type="email"
          />
        </label>
        <div
          v-if="devError"
          class="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-700"
        >
          {{ devError }}
        </div>
        <button
          class="mt-4 flex w-full items-center justify-center rounded-lg bg-orange-500 px-4 py-3 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-60"
          :disabled="devLoading"
          type="submit"
        >
          {{ devLoading ? "Entrant..." : "Entrar en local" }}
        </button>
      </form>
    </section>
  </main>
</template>
