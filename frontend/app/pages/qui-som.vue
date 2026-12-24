<script setup lang="ts">
const {
  isSectionVisible,
  sectionContent,
  sectionTitle
} = usePublicContent();
</script>

<template>
  <section class="section-pad bg-[#f0f6ff]">
    <div v-if="isSectionVisible('about')" class="container-page grid items-center gap-14 lg:grid-cols-2">
      <div>
        <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
          {{ sectionTitle("about", "Qui som") }}
        </p>
        <h1 class="font-display text-5xl font-extrabold leading-tight text-blue-900 md:text-6xl">
          Un espai per créixer, compartir i fer comunitat
        </h1>
        <p class="mt-6 max-w-xl text-lg leading-8 text-slate-700">
          {{ sectionContent("about", "L'Esplai 05 és l'esplai de la Parròquia del Sant Esperit de Terrassa. Fem activitats de lleure, excursions, sortides, colònies i moments per viure els valors humans i cristians amb alegria.") }}
        </p>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
          <div class="text-4xl">🤝</div>
          <h3 class="mt-3 font-black text-blue-900">Convivència</h3>
          <p class="mt-1 text-sm text-slate-500">Amistat i grup</p>
        </div>
        <div class="mt-7 rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
          <div class="text-4xl">🎨</div>
          <h3 class="mt-3 font-black text-blue-900">Creativitat</h3>
          <p class="mt-1 text-sm text-slate-500">Tallers i jocs</p>
        </div>
        <div class="-mt-7 rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
          <div class="text-4xl">🌿</div>
          <h3 class="mt-3 font-black text-blue-900">Natura</h3>
          <p class="mt-1 text-sm text-slate-500">Sortides i ruta</p>
        </div>
        <div class="rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
          <div class="text-4xl">⭐</div>
          <h3 class="mt-3 font-black text-blue-900">Valors</h3>
          <p class="mt-1 text-sm text-slate-500">Fe i servei</p>
        </div>
      </div>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
