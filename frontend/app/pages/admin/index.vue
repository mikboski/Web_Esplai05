<script setup lang="ts">
definePageMeta({
  layout: "admin",
  middleware: "admin"
});
</script>

<template>
  <section>
    <h1 class="text-3xl font-black text-slate-950">Resum</h1>
    <p class="mt-2 max-w-3xl text-slate-600">
      Panell inicial de gestió de l'Esplai 05. El primer mòdul connectat és la gestió de seccions.
    </p>

    <div class="mt-8 grid gap-4 md:grid-cols-3">
      <NuxtLink class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300" to="/admin/seccions">
        <p class="text-sm font-black uppercase tracking-wider text-blue-700">Contingut</p>
        <h2 class="mt-2 text-xl font-black text-slate-950">Seccions</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600">Mostra, amaga i edita les seccions de la web pública.</p>
      </NuxtLink>
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm opacity-70">
        <p class="text-sm font-black uppercase tracking-wider text-slate-400">Proper</p>
        <h2 class="mt-2 text-xl font-black text-slate-950">Activitats</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600">Gestió de colònies, dissabtes, excursions i pastorets.</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm opacity-70">
        <p class="text-sm font-black uppercase tracking-wider text-slate-400">Proper</p>
        <h2 class="mt-2 text-xl font-black text-slate-950">Inscripcions</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600">Consulta i validació d'inscripcions rebudes.</p>
      </div>
    </div>
  </section>
</template>
