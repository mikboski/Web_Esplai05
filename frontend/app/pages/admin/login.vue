<script setup lang="ts">
definePageMeta({
  middleware: "admin"
});

const auth = useAdminAuth();
const loginUrl = auth.loginUrl;
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-50 px-4">
    <section class="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <p class="font-display text-3xl font-extrabold text-blue-900">Esplai 05</p>
      <h1 class="mt-6 text-2xl font-black text-slate-950">Entrada d'administradors</h1>
      <p class="mt-3 leading-7 text-slate-600">
        Inicia sessió amb el compte de Google autoritzat. Només els correus afegits com a administradors poden entrar.
      </p>
      <a
        class="mt-8 flex w-full items-center justify-center rounded-lg bg-blue-900 px-4 py-3 text-sm font-black text-white hover:bg-blue-800"
        :href="loginUrl"
      >
        Entrar amb Google
      </a>
    </section>
  </main>
</template>
