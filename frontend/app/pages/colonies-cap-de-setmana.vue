<script setup lang="ts">
const {
  isSectionVisible,
  sectionContent,
  sectionTitle
} = usePublicContent();
</script>

<template>
  <section class="section-pad bg-white">
    <div v-if="isSectionVisible('weekend-camp')" class="container-page grid gap-10 lg:grid-cols-[420px_1fr] lg:items-center">
      <div class="grid min-h-80 place-items-center rounded-[36px] bg-blue-100 text-8xl">🎒</div>
      <div>
        <p class="pill mb-4 inline-flex bg-blue-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
          {{ sectionTitle("weekend-camp", "Colònies de cap de setmana") }}
        </p>
        <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">Una escapada per fer grup</h1>
        <p class="mt-6 text-lg leading-8 text-slate-700">
          {{ sectionContent("weekend-camp", "Una sortida de cap de setmana durant el curs per conviure, jugar i créixer fora de l'espai habitual.") }}
        </p>
      </div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
