# Frontend

El frontend és una aplicació Nuxt 4 amb Vue 3, TypeScript i Tailwind CSS. La seva responsabilitat actual és oferir l'experiència pública de la web de l'Esplai 05.

## Estructura actual

```text
frontend/
  app/
    assets/
      css/
        main.css
    pages/
      index.vue
    app.vue
  public/
    favicon.ico
  nuxt.config.ts
  package.json
  tailwind.config.ts
```

## Fitxers principals

### `app/app.vue`

Punt d'entrada visual de Nuxt.

Actualment només renderitza la pàgina activa:

```vue
<template>
  <NuxtPage />
</template>
```

### `app/pages/index.vue`

Conté la portada pública principal.

Inclou:

- hero principal de l'Esplai 05;
- targetes resum d'activitats;
- enllaços cap a pàgines públiques internes.

La web pública consumeix dades públiques del backend:

- `GET /api/sections/public`;
- `GET /api/activities/public`.

Si el backend no respon o encara no hi ha dades publicades, mostra contingut base perquè la web no quedi buida.

### `app/assets/css/main.css`

Carrega Tailwind i defineix estils globals base:

- variables CSS de color;
- tipografia global;
- classes auxiliars com `font-display`, `section-pad`, `container-page` i `pill`;
- animacions senzilles d'entrada i flotació.

### `nuxt.config.ts`

Configura:

- idioma HTML `ca`;
- títol i descripció;
- fonts de Google Fonts;
- mòdul de Tailwind CSS;
- full d'estils global `~/assets/css/main.css`.

### `package.json`

Scripts disponibles:

```bash
npm run dev
npm run build
npm run generate
npm run preview
npm run typecheck
```

## Funcionalitat implementada

### Web pública

La primera versió s'inspira en l'HTML prototip i en la web actual de l'Esplai 05. Busca un to visual alegre, familiar i juvenil, amb colors blau i taronja, tipografies arrodonides i seccions grans.

Seccions implementades:

- `#hero`: benvinguda i dades ràpides d'horari/lloc.
- `#qui-som`: explicació de l'esplai i valors.
- `#activitats`: targetes d'activitats.
- `#colonies`: targetes de productes/inscripció.
- `#inscripcions`: crida principal a obrir el formulari.
- `#galeria`: mosaic visual.
- `#contacte`: dades de contacte i formulari visual.

### Contingut públic connectat

Les seccions visibles del backend controlen quins blocs apareixen a la home. Actualment s'utilitzen les claus:

- `home`;
- `about`;
- `saturdays`;
- `weekend-camp`;
- `summer-camp`;
- `pastorets`;
- `gallery`;
- `faq`.

Les activitats publicades alimenten les targetes de la secció d'activitats. Si no hi ha activitats publicades, es mostren targetes base.

### Rutes públiques

La web pública està separada en pàgines:

- `/`: portada;
- `/qui-som`;
- `/dissabtes`;
- `/activitats`;
- `/colonies-cap-de-setmana`;
- `/colonies`;
- `/pastorets`;
- `/galeria`;
- `/faq`;
- `/inscripcions`;
- `/inscripcions/[slug]`.

`layouts/default.vue` defineix la navegació i el footer compartits. La navegació només mostra seccions visibles segons `GET /api/sections/public`.

`composables/usePublicContent.ts` centralitza la lectura de seccions i activitats públiques, i exposa helpers per títols, continguts, visibilitat i targetes d'activitat.

Quan una activitat publicada té `registrationOpen = true` i `registrationFormId`, les targetes públiques apunten directament a `/inscripcions/[slug]`.

### Inscripcions públiques

`pages/inscripcions/[slug].vue` renderitza el formulari públic associat a una activitat.

Flux:

- busca l'activitat publicada pel `slug`;
- comprova que les inscripcions estiguin obertes;
- carrega el formulari amb `GET /api/forms/:id/public`;
- renderitza els camps dinàmics;
- recull dades de família, responsable i infant;
- envia la inscripció amb `POST /api/registrations`;
- mostra confirmació quan l'enviament acaba correctament.

Tipus de camp suportats inicialment:

- text curt;
- text llarg;
- email;
- telèfon;
- número;
- data;
- selector;
- sí/no.

## Limitacions actuals

- Els formularis públics d'inscripció encara no estan connectats.
- La galeria encara és visual i no consumeix àlbums reals.
- La FAQ encara és estàtica.
- No hi ha àrea privada per a famílies.

## Propers passos recomanats

1. Crear les pàgines públiques de detall per activitat.
2. Connectar formularis públics d'inscripció amb `POST /api/registrations`.
3. Connectar FAQ i galeria amb dades reals.
4. Extreure components des de `index.vue` quan la pàgina creixi.
5. Afegir validació visual i estats de càrrega/error als formularis públics.

## Administració

S'ha començat el panell d'administració del frontend.

Estructura afegida:

```text
frontend/app/
  composables/
    useApi.ts
    useAdminAuth.ts
  layouts/
    admin.vue
  middleware/
    admin.ts
  pages/
    admin/
      index.vue
      login.vue
      seccions.vue
      activitats.vue
      formularis.vue
      families.vue
      inscripcions.vue
      monitors.vue
  types/
    api.ts
```

### Client API

`useApi.ts` centralitza les peticions al backend.

Característiques:

- llegeix la URL base des de `NUXT_PUBLIC_API_BASE`;
- envia cookies amb `credentials: "include"`;
- transforma errors de l'API en missatges útils.

Variable:

```env
NUXT_PUBLIC_API_BASE=http://127.0.0.1:3001/api
```

### Autenticació admin

`useAdminAuth.ts` gestiona:

- URL d'entrada amb Google;
- càrrega de l'admin actual amb `GET /api/auth/me`;
- tancament de sessió amb `POST /api/auth/logout`.

`middleware/admin.ts` protegeix les pàgines del panell.

### Layout admin

`layouts/admin.vue` defineix:

- navegació lateral;
- capçalera amb correu de l'admin;
- botó de tancar sessió;
- contenidor principal per les pantalles internes.

### Gestió de seccions

`pages/admin/seccions.vue` és la primera pantalla connectada al backend.

Permet:

- llistar seccions;
- crear una secció;
- editar títol, slug, resum, contingut, visibilitat i ordre;
- eliminar una secció;
- afegir metadades de documents;
- eliminar documents.

Les pantalles de famílies, inscripcions i monitors existeixen com a placeholders per preparar la navegació.

### Gestió d'activitats

`pages/admin/activitats.vue` connecta amb el mòdul backend `activities`.

Permet:

- llistar activitats;
- filtrar per tipus;
- filtrar per publicades/no publicades;
- filtrar per inscripcions obertes/tancades;
- crear activitats;
- editar tipus, títol, slug, dates, descripció, publicació i estat d'inscripció;
- associar manualment `academicYearId`;
- associar formularis amb un selector carregat des de `GET /api/forms`;
- eliminar activitats;
- afegir metadades de documents;
- eliminar documents.

De moment `academicYearId` i `registrationFormId` són camps manuals. Quan es connectin els mòduls de cursos i formularis al frontend, aquests camps passaran a ser selectors.

### Gestió de formularis

`pages/admin/formularis.vue` connecta amb el mòdul backend `forms`.

Permet:

- llistar formularis;
- filtrar per actius/inactius;
- crear formularis;
- editar nom, descripció, versió i estat actiu;
- eliminar formularis;
- veure els camps d'un formulari;
- crear camps;
- editar etiqueta, tipus, ajuda, placeholder, ordre, obligatorietat i opcions;
- eliminar camps.

La clau interna d'un camp (`key`) només s'edita en la creació. Després queda bloquejada per evitar trencar respostes o inscripcions que ja facin servir aquell camp.
