<script setup lang="ts">
const { activities } = usePublicContent();

const openActivities = computed(() =>
  activities.value.filter(
    (activity) =>
      activity.isPublished &&
      activity.registrationOpen &&
      Boolean(activity.registrationFormId)
  )
);
</script>

<template>
  <section class="section-pad bg-blue-900 text-white">
    <div class="container-page">
      <div class="mx-auto max-w-3xl text-center">
        <h1 class="font-display text-5xl font-extrabold md:text-6xl">Inscripcions</h1>
        <p class="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/75">
          Tria l'activitat i omple el formulari d'inscripció corresponent.
        </p>
      </div>

      <div v-if="openActivities.length > 0" class="mt-12 grid gap-5 md:grid-cols-2">
        <NuxtLink
          v-for="activity in openActivities"
          :key="activity.id"
          class="rounded-[28px] bg-white p-6 text-slate-900 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
          :to="`/inscripcions/${activity.slug}`"
        >
          <p class="text-xs font-black uppercase tracking-wider text-orange-600">Inscripcions obertes</p>
          <h2 class="font-display mt-3 text-3xl font-extrabold text-blue-900">{{ activity.title }}</h2>
          <p class="mt-3 leading-7 text-slate-600">
            {{ activity.description || "Formulari d'inscripció disponible." }}
          </p>
          <span class="pill mt-6 inline-flex bg-orange-500 px-5 py-3 text-sm font-black text-white">
            Obrir formulari
          </span>
        </NuxtLink>
      </div>

      <div v-else class="mx-auto mt-12 max-w-2xl rounded-[28px] bg-white/10 p-8 text-center">
        <h2 class="font-display text-3xl font-extrabold">No hi ha inscripcions obertes</h2>
        <p class="mt-4 leading-8 text-white/75">
          Quan publiquis una activitat, l'associïs a un formulari i obris les inscripcions, apareixerà aquí automàticament.
        </p>
        <NuxtLink class="pill mt-8 inline-flex bg-white px-7 py-4 font-black text-blue-900 hover:bg-orange-500 hover:text-white" to="/activitats">
          Veure activitats
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
