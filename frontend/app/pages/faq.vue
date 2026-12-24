<script setup lang="ts">
const { isSectionVisible, sectionTitle } = usePublicContent();
</script>

<template>
  <section class="section-pad bg-white">
    <div v-if="isSectionVisible('faq')" class="container-page">
      <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
        {{ sectionTitle("faq", "FAQ") }}
      </p>
      <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">Preguntes freqüents</h1>
      <div class="mt-10 grid gap-4 md:grid-cols-2">
        <article class="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="font-black text-blue-900">Quan es fa l'esplai?</h2>
          <p class="mt-2 leading-7 text-slate-600">Els dissabtes a la tarda, habitualment de 16:30 a 19:15.</p>
        </article>
        <article class="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="font-black text-blue-900">Com funcionen les inscripcions?</h2>
          <p class="mt-2 leading-7 text-slate-600">Cada activitat tindrà el seu formulari quan obrim les inscripcions.</p>
        </article>
      </div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
