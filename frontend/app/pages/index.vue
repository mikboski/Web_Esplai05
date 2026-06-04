<script setup lang="ts">
type CartItem = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  variant: string;
  qty: number;
};

const navOpen = ref(false);
const checkoutOpen = ref(false);
const cart = ref<CartItem[]>([]);

const activities = [
  {
    icon: "🎲",
    title: "Dissabtes d'esplai",
    text: "Jocs, tallers, gimcanes, pregaria i activitats de lleure cada dissabte a la tarda.",
    color: "orange"
  },
  {
    icon: "⛺",
    title: "Sortides i natura",
    text: "Excursions d'un dia i sortides de cap de setmana per conviure fora del dia a dia.",
    color: "blue"
  },
  {
    icon: "🎭",
    title: "Tradicio i creativitat",
    text: "Pastorets, cancons, tallers, festes i moments compartits amb monitors i families.",
    color: "orange"
  }
];

const products = [
  {
    id: "colonies",
    name: "Colonies",
    desc: "Per a infants d'I5 a 1r d'ESO. Una setmana plena d'activitats, piscina, tallers i nous amics.",
    price: 325,
    emoji: "🏕️",
    image: "bg-blue-100",
    featured: true,
    includes: ["Del 12 al 19 de juliol", "Casa Dom Bosco", "Paga i senyal de 80 EUR"]
  },
  {
    id: "campaments",
    name: "Campaments",
    desc: "Una experiencia pensada per als grups grans, amb mes autonomia, natura i vida de grup.",
    price: 395,
    emoji: "🎒",
    image: "bg-orange-100",
    featured: false,
    includes: ["Del 9 al 12 de juliol", "4t i 5e de Primaria", "Suplement inclos"]
  },
  {
    id: "ruta",
    name: "Ruta",
    desc: "Per als mes grans de l'esplai: cami, convivencia i aventura compartida.",
    price: 395,
    emoji: "🥾",
    image: "bg-green-100",
    featured: false,
    includes: ["Del 9 al 12 de juliol", "6e i 1r d'ESO", "Suplement inclos"]
  }
];

const subtotal = computed(() => cart.value.reduce((sum, item) => sum + item.price * item.qty, 0));
const count = computed(() => cart.value.reduce((sum, item) => sum + item.qty, 0));
const tax = computed(() => subtotal.value * 0.21);

function addToCart(product: (typeof products)[number]) {
  const existing = cart.value.find((item) => item.id === product.id);

  if (existing) {
    existing.qty += 1;
    return;
  }

  cart.value.push({
    id: product.id,
    name: product.name,
    price: product.price,
    emoji: product.emoji,
    variant: product.image,
    qty: 1
  });
}

function openCheckout() {
  if (cart.value.length === 0) return;
  checkoutOpen.value = true;
}

function closeCheckout() {
  checkoutOpen.value = false;
}

function submitCheckout() {
  checkoutOpen.value = false;
  cart.value = [];
}
</script>

<template>
  <div class="min-h-screen bg-white">
    <nav
      class="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-blue-100 bg-white/95 px-5 py-3 backdrop-blur-xl md:px-12"
    >
      <a href="#hero" class="font-display flex items-center gap-3 text-2xl font-extrabold text-blue-900">
        <span class="grid size-10 place-items-center rounded-full bg-orange-500 text-sm font-black text-white">05</span>
        Esplai 05
      </a>

      <button
        class="grid size-11 place-items-center rounded-full border border-blue-100 text-blue-900 md:hidden"
        type="button"
        aria-label="Obrir menu"
        @click="navOpen = !navOpen"
      >
        ☰
      </button>

      <div
        class="absolute left-4 right-4 top-16 grid gap-1 rounded-3xl border border-blue-100 bg-white p-3 shadow-xl md:static md:flex md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:shadow-none"
        :class="navOpen ? 'grid' : 'hidden md:flex'"
      >
        <a class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100" href="#qui-som">Qui som</a>
        <a class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100" href="#activitats">Activitats</a>
        <a class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100" href="#colonies">Colonies</a>
        <a class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100" href="#galeria">Galeria</a>
        <a class="pill px-4 py-2 text-sm font-extrabold text-blue-900 hover:bg-blue-100" href="#contacte">Contacte</a>
        <a
          class="pill bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-700"
          href="#inscripcions"
        >
          Inscripcions
        </a>
      </div>
    </nav>

    <main>
      <section id="hero" class="relative grid min-h-screen place-items-center overflow-hidden px-6 pb-20 pt-32 text-center">
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_50%,rgba(37,99,235,0.08),transparent_55%),radial-gradient(ellipse_at_85%_20%,rgba(249,115,22,0.11),transparent_50%)]" />
        <div class="absolute -right-16 -top-20 size-80 rounded-full bg-orange-400/25 blur-3xl" style="animation: float 7s ease-in-out infinite" />
        <div class="absolute -bottom-8 -left-16 size-72 rounded-full bg-blue-500/20 blur-3xl" style="animation: float 8s ease-in-out infinite" />

        <div class="reveal relative z-10 max-w-3xl">
          <p class="pill mb-6 inline-flex bg-blue-100 px-5 py-2 text-xs font-black uppercase tracking-wider text-blue-900">
            Parroquia del Sant Esperit - Terrassa
          </p>
          <h1 class="font-display text-6xl font-extrabold leading-none text-blue-900 sm:text-7xl lg:text-8xl">
            Esplai <span class="text-orange-500">05</span>
          </h1>
          <p class="mt-4 text-lg font-bold text-gray-700">Un esplai per viure i conviure!</p>
          <div class="mt-10 flex flex-wrap justify-center gap-4">
            <a class="pill bg-orange-500 px-8 py-4 font-black text-white shadow-xl shadow-orange-500/25 hover:bg-orange-700" href="#inscripcions">Apunta't ara</a>
            <a class="pill border-2 border-blue-900 bg-white px-8 py-4 font-black text-blue-900 hover:bg-blue-900 hover:text-white" href="#qui-som">Coneix-nos</a>
          </div>

          <div class="mt-14 inline-grid gap-5 rounded-[28px] border border-blue-100 bg-white p-6 shadow-2xl shadow-blue-900/10 sm:grid-cols-3 sm:px-10">
            <div>
              <div class="text-3xl">📅</div>
              <p class="text-xs font-black uppercase tracking-wider text-gray-500">Quan</p>
              <p class="font-black text-blue-900">Dissabtes</p>
            </div>
            <div>
              <div class="text-3xl">🕟</div>
              <p class="text-xs font-black uppercase tracking-wider text-gray-500">Horari</p>
              <p class="font-black text-blue-900">16:30 - 19:15</p>
            </div>
            <div>
              <div class="text-3xl">📍</div>
              <p class="text-xs font-black uppercase tracking-wider text-gray-500">Lloc</p>
              <p class="font-black text-blue-900">Terrassa</p>
            </div>
          </div>
        </div>
      </section>

      <section id="qui-som" class="section-pad bg-[#f0f6ff]">
        <div class="container-page grid items-center gap-14 lg:grid-cols-2">
          <div class="reveal">
            <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">Qui som?</p>
            <h2 class="font-display text-4xl font-extrabold leading-tight text-blue-900 md:text-5xl">Un espai per creixer, compartir i fer comunitat</h2>
            <p class="mt-5 max-w-xl text-lg leading-8 text-gray-700">
              L'Esplai 05 es l'esplai de la Parroquia del Sant Esperit de Terrassa. Fem activitats de lleure, excursions,
              sortides, colonies i moments per viure els valors humans i cristians amb alegria.
            </p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
              <div class="text-4xl">🤝</div>
              <h3 class="mt-3 font-black text-blue-900">Convivencia</h3>
              <p class="mt-1 text-sm text-gray-500">Amistat i grup</p>
            </div>
            <div class="mt-7 rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
              <div class="text-4xl">🎨</div>
              <h3 class="mt-3 font-black text-blue-900">Creativitat</h3>
              <p class="mt-1 text-sm text-gray-500">Tallers i jocs</p>
            </div>
            <div class="-mt-7 rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
              <div class="text-4xl">🌿</div>
              <h3 class="mt-3 font-black text-blue-900">Natura</h3>
              <p class="mt-1 text-sm text-gray-500">Sortides i ruta</p>
            </div>
            <div class="rounded-[28px] border border-blue-100 bg-white p-7 text-center shadow-sm">
              <div class="text-4xl">⭐</div>
              <h3 class="mt-3 font-black text-blue-900">Valors</h3>
              <p class="mt-1 text-sm text-gray-500">Fe i servei</p>
            </div>
          </div>
        </div>
      </section>

      <section id="activitats" class="section-pad bg-white">
        <div class="container-page">
          <p class="pill mb-4 inline-flex bg-blue-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-blue-900">Activitats</p>
          <h2 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">Que fem a l'esplai?</h2>
          <div class="mt-12 grid gap-6 md:grid-cols-3">
            <article
              v-for="activity in activities"
              :key="activity.title"
              class="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div class="mb-5 h-1.5 w-full rounded-full" :class="activity.color === 'orange' ? 'bg-orange-500' : 'bg-blue-600'" />
              <div class="text-5xl">{{ activity.icon }}</div>
              <h3 class="font-display mt-5 text-2xl font-extrabold text-blue-900">{{ activity.title }}</h3>
              <p class="mt-2 leading-7 text-gray-500">{{ activity.text }}</p>
            </article>
          </div>
        </div>
      </section>

      <section id="colonies" class="section-pad bg-[#f0f6ff]">
        <div class="container-page">
          <div class="mx-auto max-w-2xl text-center">
            <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">Colonies d'estiu</p>
            <h2 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">Tria la teva experiencia</h2>
            <p class="mt-4 leading-8 text-gray-700">
              Aquest estiu ens veiem a Dom Bosco. Afegiu una opcio i continueu cap al formulari d'inscripcio.
            </p>
          </div>

          <div class="mt-14 grid gap-7 lg:grid-cols-3">
            <article
              v-for="product in products"
              :key="product.id"
              class="relative overflow-hidden rounded-[28px] border-2 bg-white shadow-sm transition hover:-translate-y-2 hover:shadow-2xl"
              :class="product.featured ? 'border-orange-500' : 'border-gray-200'"
            >
              <span v-if="product.featured" class="pill absolute right-4 top-4 bg-orange-500 px-4 py-1 text-xs font-black uppercase text-white">Popular</span>
              <div class="grid h-48 place-items-center text-7xl" :class="product.image">{{ product.emoji }}</div>
              <div class="p-7">
                <h3 class="font-display text-3xl font-extrabold text-blue-900">{{ product.name }}</h3>
                <p class="mt-2 min-h-20 leading-7 text-gray-500">{{ product.desc }}</p>
                <ul class="mt-5 grid gap-2">
                  <li v-for="line in product.includes" :key="line" class="flex items-center gap-2 text-sm font-bold text-gray-700">
                    <span class="text-orange-500">✓</span>
                    {{ line }}
                  </li>
                </ul>
                <div class="mt-7 flex items-center justify-between border-t border-gray-100 pt-5">
                  <p class="font-display text-4xl font-extrabold text-blue-900">{{ product.price }}<span class="text-base text-gray-500"> EUR</span></p>
                  <button
                    class="pill bg-orange-500 px-5 py-3 font-black text-white shadow-lg shadow-orange-500/25 hover:bg-orange-700"
                    type="button"
                    @click="addToCart(product)"
                  >
                    + Afegir
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="inscripcions" class="mx-6 my-0 overflow-hidden rounded-[44px] bg-blue-900 px-6 py-20 text-center text-white md:px-12">
        <h2 class="font-display text-4xl font-extrabold md:text-5xl">Inscripcions curs 25-26</h2>
        <p class="mx-auto mt-4 max-w-2xl text-lg leading-8 text-white/80">
          Apunteu-vos al curs durant l'any a l'Esplai 05. Us esperem cada dissabte a les 16:30 h.
        </p>
        <button class="pill mt-9 bg-white px-8 py-4 font-black text-blue-900 hover:bg-orange-500 hover:text-white" type="button" @click="openCheckout">
          Obrir formulari
        </button>
      </section>

      <section id="galeria" class="section-pad bg-white">
        <div class="container-page">
          <p class="pill mb-4 inline-flex bg-blue-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-blue-900">Galeria</p>
          <h2 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">Fotos i videos de l'Esplai</h2>
          <div class="mt-10 grid auto-rows-[170px] grid-cols-2 gap-4 md:grid-cols-4 md:auto-rows-[200px]">
            <div class="group relative col-span-2 row-span-2 overflow-hidden rounded-[24px] bg-blue-200">
              <div class="grid size-full place-items-center text-7xl transition group-hover:scale-105">📸</div>
            </div>
            <div class="grid place-items-center rounded-[24px] bg-orange-200 text-6xl">🎶</div>
            <div class="grid place-items-center rounded-[24px] bg-green-200 text-6xl">🌲</div>
            <div class="grid place-items-center rounded-[24px] bg-indigo-200 text-6xl">🏃</div>
            <div class="grid place-items-center rounded-[24px] bg-yellow-200 text-6xl">☀️</div>
          </div>
        </div>
      </section>

      <section id="contacte" class="section-pad bg-[#f0f6ff]">
        <div class="container-page grid gap-14 lg:grid-cols-2">
          <div>
            <p class="pill mb-4 inline-flex bg-orange-100 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-orange-700">Contacte</p>
            <h2 class="font-display text-4xl font-extrabold text-blue-900 md:text-5xl">Tens algun dubte?</h2>
            <p class="mt-4 max-w-xl text-lg leading-8 text-gray-700">Volem parlar amb tu i ajudar-te. Escriu-nos o vine a veure'ns.</p>

            <div class="mt-10 grid gap-5">
              <div class="flex items-center gap-4 rounded-3xl border border-blue-100 bg-white p-5">
                <span class="grid size-12 place-items-center rounded-2xl bg-orange-100 text-2xl">📍</span>
                <div>
                  <p class="text-xs font-black uppercase tracking-wider text-gray-500">Adreca</p>
                  <p class="font-black text-blue-900">Carrer de l'Esglesia, 5, Terrassa</p>
                </div>
              </div>
              <div class="flex items-center gap-4 rounded-3xl border border-blue-100 bg-white p-5">
                <span class="grid size-12 place-items-center rounded-2xl bg-blue-100 text-2xl">✉️</span>
                <div>
                  <p class="text-xs font-black uppercase tracking-wider text-gray-500">Email</p>
                  <p class="font-black text-blue-900">esplai05parroquiast.esperit@gmail.com</p>
                </div>
              </div>
              <div class="flex items-center gap-4 rounded-3xl border border-blue-100 bg-white p-5">
                <span class="grid size-12 place-items-center rounded-2xl bg-orange-100 text-2xl">📞</span>
                <div>
                  <p class="text-xs font-black uppercase tracking-wider text-gray-500">Telefon</p>
                  <p class="font-black text-blue-900">674 00 78 07</p>
                </div>
              </div>
            </div>
          </div>

          <form class="rounded-[28px] border border-blue-100 bg-white p-8 shadow-sm" @submit.prevent>
            <label class="mb-5 block">
              <span class="mb-2 block text-sm font-black text-blue-900">Nom</span>
              <input class="w-full rounded-2xl border-2 border-gray-200 bg-[#f0f6ff] px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="El teu nom" />
            </label>
            <label class="mb-5 block">
              <span class="mb-2 block text-sm font-black text-blue-900">Email</span>
              <input class="w-full rounded-2xl border-2 border-gray-200 bg-[#f0f6ff] px-4 py-3 outline-none focus:border-blue-600" type="email" placeholder="email@exemple.cat" />
            </label>
            <label class="mb-6 block">
              <span class="mb-2 block text-sm font-black text-blue-900">Missatge</span>
              <textarea class="h-32 w-full resize-none rounded-2xl border-2 border-gray-200 bg-[#f0f6ff] px-4 py-3 outline-none focus:border-blue-600" placeholder="Escriu el teu missatge" />
            </label>
            <button class="pill w-full bg-orange-500 py-4 font-black text-white shadow-lg shadow-orange-500/25 hover:bg-orange-700" type="submit">Envia</button>
          </form>
        </div>
      </section>
    </main>

    <footer class="mt-20 rounded-t-[40px] bg-gray-950 px-8 py-14 text-white">
      <div class="container-page grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p class="font-display text-3xl font-extrabold">Esplai 05</p>
          <p class="mt-3 max-w-md leading-7 text-white/55">Parroquia del Sant Esperit de Terrassa. Un espai de lleure, fe, natura i convivencia.</p>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/40">Seccions</h4>
          <div class="grid gap-2 text-white/70">
            <a href="#qui-som">Qui som</a>
            <a href="#activitats">Activitats</a>
            <a href="#colonies">Colonies</a>
          </div>
        </div>
        <div>
          <h4 class="mb-4 text-xs font-black uppercase tracking-wider text-white/40">Contacte</h4>
          <div class="grid gap-2 text-white/70">
            <span>Terrassa</span>
            <span>674 00 78 07</span>
          </div>
        </div>
      </div>
    </footer>

    <button
      v-if="count > 0"
      class="pill fixed bottom-6 right-6 z-40 flex items-center gap-3 bg-blue-900 px-6 py-4 font-black text-white shadow-2xl"
      type="button"
      @click="openCheckout"
    >
      🛒 Carret <span class="grid size-7 place-items-center rounded-full bg-orange-500">{{ count }}</span>
    </button>

    <div v-if="checkoutOpen" class="fixed inset-0 z-[100] overflow-y-auto bg-gray-950/60 p-4 backdrop-blur-sm">
      <div class="mx-auto my-8 grid max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-2xl lg:grid-cols-[1fr_420px]">
        <div class="p-7 md:p-12">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="font-display text-3xl font-extrabold text-blue-900">Esplai 05</p>
              <p class="mt-1 text-sm font-bold text-gray-500">Informacio › Enviament › Pagament</p>
            </div>
            <button class="grid size-10 place-items-center rounded-full bg-gray-100 font-black" type="button" @click="closeCheckout">×</button>
          </div>

          <div class="mt-8 grid grid-cols-2 gap-3">
            <button class="rounded-2xl bg-[#ffc439] py-3 font-black text-[#003087]" type="button">PayPal</button>
            <button class="rounded-2xl bg-black py-3 font-black text-white" type="button">G Pay</button>
          </div>

          <div class="my-7 text-center text-sm font-black text-gray-400">O</div>

          <form class="grid gap-4" @submit.prevent="submitCheckout">
            <h3 class="font-black text-gray-950">Contacte</h3>
            <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="email" placeholder="Correu electronic" />
            <label class="flex items-center gap-3 text-sm font-bold text-gray-600">
              <input type="checkbox" checked />
              Vull rebre novetats i informacio de l'Esplai 05
            </label>

            <h3 class="mt-4 font-black text-gray-950">Dades de la familia</h3>
            <div class="grid gap-4 md:grid-cols-2">
              <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="Nom del responsable" />
              <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="Cognoms" />
            </div>
            <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="Nom complet del nen/a" />
            <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="Adreca" />
            <div class="grid gap-4 md:grid-cols-3">
              <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="08221" />
              <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="text" placeholder="Terrassa" />
              <select class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600">
                <option>Barcelona</option>
                <option>Girona</option>
                <option>Lleida</option>
                <option>Tarragona</option>
              </select>
            </div>
            <input class="rounded-2xl border-2 border-gray-200 px-4 py-3 outline-none focus:border-blue-600" type="tel" placeholder="Telefon" />
            <button class="pill mt-4 bg-orange-500 py-4 font-black text-white hover:bg-orange-700" type="submit">Continuar amb el pagament →</button>
          </form>
        </div>

        <aside class="bg-gray-50 p-7 md:p-10">
          <h3 class="mb-6 font-black text-gray-950">Resum</h3>
          <div class="grid gap-5">
            <div v-for="item in cart" :key="item.id" class="grid grid-cols-[64px_1fr_auto] items-center gap-4">
              <div class="relative grid size-16 place-items-center rounded-2xl text-3xl" :class="item.variant">
                {{ item.emoji }}
                <span class="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-gray-700 text-xs font-black text-white">{{ item.qty }}</span>
              </div>
              <div>
                <p class="font-black text-blue-900">{{ item.name }}</p>
                <p class="text-sm text-gray-500">Curs 25-26</p>
              </div>
              <p class="font-black">{{ item.price * item.qty }} EUR</p>
            </div>
          </div>
          <div class="mt-8 flex gap-2">
            <input class="min-w-0 flex-1 rounded-2xl border-2 border-gray-200 px-4 py-3" type="text" placeholder="Codi de descompte" />
            <button class="rounded-2xl bg-gray-200 px-4 font-black" type="button">Aplicar</button>
          </div>
          <div class="mt-8 grid gap-3 border-t border-gray-200 pt-6">
            <div class="flex justify-between text-gray-600"><span>Subtotal</span><span>{{ subtotal.toFixed(2) }} EUR</span></div>
            <div class="flex justify-between text-gray-600"><span>Enviament</span><span>Calculat al pas seguent</span></div>
            <div class="flex justify-between text-2xl font-black text-blue-900"><span>Total</span><span>{{ subtotal.toFixed(2) }} EUR</span></div>
            <p class="text-sm text-gray-500">Inclou {{ tax.toFixed(2) }} EUR en impostos</p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
