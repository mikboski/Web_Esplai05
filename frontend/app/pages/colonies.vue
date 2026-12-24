<script setup lang="ts">
const {
  isSectionVisible,
  sectionContent,
  sectionTitle
} = usePublicContent();
</script>

<template>
  <section class="section-pad bg-[#f0f6ff]">
    <div v-if="isSectionVisible('summer-camp')" class="container-page grid gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
      <div>
        <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
          {{ sectionTitle("summer-camp", "Colònies d'estiu") }}
        </p>
        <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">L'estiu també és esplai</h1>
        <p class="mt-6 text-lg leading-8 text-slate-700">
          {{ sectionContent("summer-camp", "Una setmana plena d'activitats, natura, piscina, tallers, pregària i vida compartida.") }}
        </p>
      </div>
      <div class="grid min-h-80 place-items-center rounded-[36px] bg-orange-100 text-8xl">🏕️</div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
