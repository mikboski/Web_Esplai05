<script setup lang="ts">
const {
  isSectionVisible,
  sectionContent,
  sectionTitle
} = usePublicContent();
</script>

<template>
  <section class="section-pad bg-white">
    <div v-if="isSectionVisible('saturdays')" class="container-page">
      <p class="pill mb-4 inline-flex bg-blue-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
        {{ sectionTitle("saturdays", "Dissabtes") }}
      </p>
      <div class="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-end">
        <div>
          <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">El curs de cada dissabte</h1>
          <p class="mt-6 max-w-3xl text-lg leading-8 text-slate-700">
            {{ sectionContent("saturdays", "Ens trobem cada dissabte a la tarda per fer activitats, jocs, pregària, tallers i vida de grup.") }}
          </p>
        </div>
        <NuxtLink class="pill justify-self-start bg-orange-500 px-7 py-4 font-black text-white shadow-xl shadow-orange-500/25 hover:bg-orange-700 lg:justify-self-end" to="/inscripcions">
          Formulari d'inscripció
        </NuxtLink>
      </div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
