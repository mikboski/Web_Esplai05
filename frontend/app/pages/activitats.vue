<script setup lang="ts">
const { activityCards } = usePublicContent();
</script>

<template>
  <section class="section-pad bg-[#f0f6ff]">
    <div class="container-page">
      <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
        Activitats
      </p>
      <h1 class="font-display text-5xl font-extrabold text-blue-900 md:text-6xl">Què fem a l'esplai?</h1>
      <div class="mt-12 grid gap-6 md:grid-cols-3">
        <NuxtLink
          v-for="activity in activityCards"
          :key="activity.title"
          class="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
          :to="activity.to"
        >
          <div
            class="mb-5 h-1.5 w-full rounded-full"
            :class="{
              'bg-orange-500': activity.tone === 'orange',
              'bg-blue-600': activity.tone === 'blue',
              'bg-emerald-500': activity.tone === 'green'
            }"
          />
          <div class="text-5xl">{{ activity.icon }}</div>
          <h2 class="font-display mt-5 text-2xl font-extrabold text-blue-900">{{ activity.title }}</h2>
          <p class="mt-2 leading-7 text-slate-500">{{ activity.text }}</p>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
