<script setup lang="ts">
const { isSectionVisible, sectionTitle } = usePublicContent();
</script>

<template>
  <section class="section-pad bg-[#f0f6ff]">
    <div v-if="isSectionVisible('gallery')" class="container-page">
      <p class="pill mb-4 inline-flex bg-blue-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-blue-900">
        {{ sectionTitle("gallery", "Galeria") }}
      </p>
      <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">Fotos i records de l'Esplai</h1>
      <div class="mt-10 grid auto-rows-[170px] grid-cols-2 gap-4 md:grid-cols-4 md:auto-rows-[200px]">
        <div class="grid col-span-2 row-span-2 place-items-center rounded-[24px] bg-blue-200 text-7xl">📸</div>
        <div class="grid place-items-center rounded-[24px] bg-orange-200 text-6xl">🎶</div>
        <div class="grid place-items-center rounded-[24px] bg-green-200 text-6xl">🌲</div>
        <div class="grid place-items-center rounded-[24px] bg-indigo-200 text-6xl">🏃</div>
        <div class="grid place-items-center rounded-[24px] bg-yellow-200 text-6xl">☀️</div>
      </div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
