<script setup lang="ts">
const auth = useAdminAuth();

const navItems = [
  { label: "Resum", to: "/admin" },
  { label: "Seccions", to: "/admin/seccions" },
  { label: "Activitats", to: "/admin/activitats" },
  { label: "Formularis", to: "/admin/formularis" },
  { label: "Famílies", to: "/admin/families" },
  { label: "Inscripcions", to: "/admin/inscripcions" },
  { label: "Monitors", to: "/admin/monitors" }
];

const adminEmail = computed(() => auth.adminUser.value?.email ?? "");
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-950">
    <aside class="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
      <div class="border-b border-slate-200 px-6 py-5">
        <p class="font-display text-2xl font-extrabold text-blue-900">Esplai 05</p>
        <p class="mt-1 text-sm font-bold text-slate-500">Administració</p>
      </div>

      <nav class="grid gap-1 px-3 py-4">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-lg px-3 py-2 text-sm font-extrabold text-slate-600 hover:bg-blue-50 hover:text-blue-900"
          active-class="bg-blue-900 text-white hover:bg-blue-900 hover:text-white"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </aside>

    <div class="lg:pl-64">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div class="flex min-h-16 items-center justify-between gap-4 px-4 md:px-8">
          <div>
            <p class="text-xs font-black uppercase tracking-wider text-slate-400">Panell admin</p>
            <p class="text-sm font-bold text-slate-700">{{ adminEmail }}</p>
          </div>
          <button
            class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-extrabold text-slate-700 hover:bg-slate-100"
            type="button"
            @click="auth.logout"
          >
            Tancar sessió
          </button>
        </div>
      </header>

      <main class="px-4 py-6 md:px-8">
        <slot />
      </main>
    </div>
  </div>
</template>
