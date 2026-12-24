<script setup lang="ts">
const {
  activityCards,
  isSectionVisible,
  sectionSummary
} = usePublicContent();
</script>

<template>
  <div>
    <section class="relative grid min-h-[calc(92vh-73px)] place-items-center overflow-hidden px-6 py-20 text-center">
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_50%,rgba(37,99,235,0.08),transparent_55%),radial-gradient(ellipse_at_85%_20%,rgba(249,115,22,0.12),transparent_50%)]" />
      <div class="relative z-10 max-w-4xl">
        <p class="pill mb-6 inline-flex bg-blue-100 px-5 py-2 text-xs font-black uppercase tracking-wider text-blue-900">
          Parròquia del Sant Esperit - Terrassa
        </p>
        <h1 class="font-display text-6xl font-extrabold leading-none text-blue-900 sm:text-7xl lg:text-8xl">
          Esplai <span class="text-orange-500">05</span>
        </h1>
        <p class="mx-auto mt-5 max-w-2xl text-xl font-bold leading-8 text-slate-700">
          {{ sectionSummary("home", "Un esplai per viure i conviure!") }}
        </p>
        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <NuxtLink
            v-if="isSectionVisible('saturdays')"
            class="pill bg-orange-500 px-8 py-4 font-black text-white shadow-xl shadow-orange-500/25 hover:bg-orange-700"
            to="/dissabtes"
          >
            Apunta't ara
          </NuxtLink>
          <NuxtLink class="pill border-2 border-blue-900 bg-white px-8 py-4 font-black text-blue-900 hover:bg-blue-900 hover:text-white" to="/qui-som">
            Coneix-nos
          </NuxtLink>
        </div>

        <div class="mt-14 inline-grid gap-5 rounded-[28px] border border-blue-100 bg-white p-6 shadow-2xl shadow-blue-900/10 sm:grid-cols-3 sm:px-10">
          <div>
            <div class="text-3xl">📅</div>
            <p class="text-xs font-black uppercase tracking-wider text-slate-500">Quan</p>
            <p class="font-black text-blue-900">Dissabtes</p>
          </div>
          <div>
            <div class="text-3xl">🕟</div>
            <p class="text-xs font-black uppercase tracking-wider text-slate-500">Horari</p>
            <p class="font-black text-blue-900">16:30 - 19:15</p>
          </div>
          <div>
            <div class="text-3xl">📍</div>
            <p class="text-xs font-black uppercase tracking-wider text-slate-500">Lloc</p>
            <p class="font-black text-blue-900">Terrassa</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section-pad bg-[#f0f6ff]">
      <div class="container-page">
        <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">
          Activitats
        </p>
        <h2 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">Què fem a l'esplai?</h2>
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
            <h3 class="font-display mt-5 text-2xl font-extrabold text-blue-900">{{ activity.title }}</h3>
            <p class="mt-2 leading-7 text-slate-500">{{ activity.text }}</p>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
