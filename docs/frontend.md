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

Conté la primera versió de la web pública.

Inclou:

- barra de navegació fixa;
- hero principal de l'Esplai 05;
- secció "Qui som";
- secció d'activitats;
- secció de colònies;
- crida a inscripcions;
- galeria visual;
- bloc de contacte;
- footer;
- carret flotant;
- modal de checkout amb formulari simulat.

La pàgina fa servir estat reactiu de Vue per:

- obrir i tancar el menú mòbil;
- afegir productes al carret;
- calcular subtotal, total i quantitat d'elements;
- obrir i tancar el checkout;
- buidar el carret en simular l'enviament.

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

### Carret i checkout

El carret és només frontend. Encara no envia dades al backend.

Permet:

- afegir opcions de colònies;
- mostrar un comptador flotant;
- calcular subtotal i impostos;
- obrir un modal tipus checkout;
- emplenar camps de família;
- simular la continuïtat cap al pagament.

## Limitacions actuals

- No hi ha persistència de dades.
- El formulari no envia informació a una API.
- No hi ha validació real de camps.
- No hi ha autenticació.
- No hi ha àrea privada per a famílies o administradors.
- El pagament és simulat.

## Propers passos recomanats

1. Extreure components des de `index.vue` quan la pàgina creixi.
2. Crear components reutilitzables per a botons, formularis i targetes.
3. Crear un composable `useApi` quan existeixi el backend.
4. Connectar el formulari d'inscripció amb l'API.
5. Separar la web pública i el futur panell de gestió.
6. Afegir validació visual i estats de càrrega/error.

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

Les pantalles d'activitats, formularis, famílies, inscripcions i monitors existeixen com a placeholders per preparar la navegació.
