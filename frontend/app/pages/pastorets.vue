<script setup lang="ts">
const {
  isSectionVisible,
  sectionContent,
  sectionTitle
} = usePublicContent();
</script>

<template>
  <section class="section-pad bg-white">
    <div v-if="isSectionVisible('pastorets')" class="container-page rounded-[40px] bg-blue-900 px-6 py-16 text-center text-white md:px-12">
      <p class="pill mb-4 inline-flex bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-white">
        {{ sectionTitle("pastorets", "Pastorets") }}
      </p>
      <h1 class="font-display text-5xl font-extrabold md:text-6xl">Nadal, teatre i comunitat</h1>
      <p class="mx-auto mt-6 max-w-3xl text-lg leading-8 text-white/80">
        {{ sectionContent("pastorets", "L'obra dels Pastorets és un moment especial per compartir escena, tradició i festa amb les famílies.") }}
      </p>
    </div>
    <div v-else class="container-page text-center">
      <h1 class="font-display text-5xl font-extrabold text-blue-900">Secció no disponible</h1>
    </div>
  </section>
</template>
