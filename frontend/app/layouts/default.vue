<script setup lang="ts">
const navOpen = ref(false);
const publicContent = usePublicContent();
const visibleNavItems = publicContent.visibleNavItems;
const apiHasErrors = publicContent.apiHasErrors;
const isSectionVisible = publicContent.isSectionVisible;
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900">
    <nav class="fixed inset-x-0 top-0 z-50 border-b border-blue-100 bg-white/95 backdrop-blur-xl">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        <NuxtLink class="font-display flex items-center gap-3 text-2xl font-extrabold text-blue-900" to="/">
          <span class="grid size-10 place-items-center rounded-full bg-orange-500 text-sm font-black text-white">05</span>
          Esplai 05
        </NuxtLink>

        <button
          class="grid size-11 place-items-center rounded-full border border-blue-100 text-xl font-black text-blue-900 md:hidden"
          type="button"
          aria-label="Obrir menú"
          @click="navOpen = !navOpen"
        >
          ☰
        </button>

        <div
          class="absolute left-4 right-4 top-16 grid gap-1 rounded-3xl border border-blue-100 bg-white p-3 shadow-xl md:static md:flex md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:shadow-none"
          :class="navOpen ? 'grid' : 'hidden md:flex'"
        >
          <NuxtLink
            v-for="item in visibleNavItems"
            :key="item.key"
            class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100"
            :to="item.to"
            @click="navOpen = false"
          >
            {{ item.label }}
          </NuxtLink>
          <NuxtLink
            v-if="isSectionVisible('saturdays')"
            class="pill bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-700"
            to="/dissabtes"
            @click="navOpen = false"
          >
            Inscripcions
          </NuxtLink>
        </div>
      </div>
    </nav>

    <main class="pt-[73px]">
      <section v-if="apiHasErrors" class="bg-orange-50 px-6 py-3 text-center text-sm font-bold text-orange-800">
        Mostrant contingut base mentre no es pot connectar amb l'API pública.
      </section>
      <slot />
    </main>

    <footer class="bg-slate-950 px-8 py-14 text-white">
      <div class="container-page grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p class="font-display text-3xl font-extrabold">Esplai 05</p>
          <p class="mt-3 max-w-md leading-7 text-white/55">
            Parròquia del Sant Esperit de Terrassa. Un espai de lleure, fe, natura i convivència.
          </p>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/40">Seccions</h4>
          <div class="grid gap-2 text-white/70">
            <NuxtLink v-for="item in visibleNavItems" :key="item.key" :to="item.to">
              {{ item.label }}
            </NuxtLink>
          </div>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/40">Contacte</h4>
          <div class="grid gap-2 text-white/70">
            <span>Terrassa</span>
            <span>674 00 78 07</span>
            <span>esplai05parroquiast.esperit@gmail.com</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
