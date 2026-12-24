<script setup lang="ts">
const { visibleNavItems, apiHasErrors, isSectionVisible } = usePublicContent();
</script>

<template>
  <div class="site min-h-screen bg-white">
    <header class="sticky top-0 z-50 bg-white">
      <div class="bar">
        <NuxtLink to="/#inici"><img width="60" height="61" src="/logo.svg" alt="Esplai 05 · Inici"></NuxtLink>
        <nav aria-label="Principal">
          <NuxtLink v-for="item in visibleNavItems" :key="item.key" :to="item.to">{{ item.label }}</NuxtLink>
          <a href="#contacte">Contacte</a>
        </nav>
        <NuxtLink v-if="isSectionVisible('saturdays')" class="signup" to="/inscripcions">Inscriu-te</NuxtLink>
      </div>
    </header>
    <main>
      <section v-if="apiHasErrors" class="bg-orange-50 px-6 py-3 text-center text-sm font-bold text-orange-800">
        Mostrant contingut base mentre no es pot connectar amb l'API pública.
      </section>
      <slot />
    </main>

    <footer id="contacte" class="bg-[#0b2a63] px-2 break-words py-14 text-white">
      <div class="container-page grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p class="font-display text-3xl font-extrabold">Esplai 05</p>
          <p class="mt-3 max-w-md leading-7 text-white/85">
            Parròquia del Sant Esperit de Terrassa. Un espai de lleure, fe, natura i convivència.
          </p>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/80">Seccions</h4>
          <div class="grid gap-2 text-white/70">
            <NuxtLink v-for="item in visibleNavItems" :key="item.key" :to="item.to">
              {{ item.label }}
            </NuxtLink>
          </div>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/80">Contacte</h4>
          <div class="grid gap-2 text-white/70">
            <span>Terrassa</span>
            <a href="tel:+34674007807">674 00 78 07</a>
            <a href="mailto:esplai05parroquiast.esperit@gmail.com">esplai05parroquiast.esperit@gmail.com</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.bar {
  width: min(1200px, 90%);
  margin: auto;
  display: flex;
  align-items: center;
  gap: 0 20px;
  padding: 10px 0;
}
nav { display: flex; margin-left: auto; overflow-x: auto; font-size: 16px; }
nav a { flex: none; padding: 10px 11px; }
nav a:hover, nav a[aria-current] { text-decoration: underline 3px #ff7a35; text-underline-offset: 7px; }
.bar .signup { font-size: 15px; padding: 12px 20px; }
@media (max-width: 1120px) {
  .bar { flex-wrap: wrap; padding-bottom: 0; }
  .signup { margin-left: auto; }
  nav { order: 3; width: 100%; }
}
</style>
