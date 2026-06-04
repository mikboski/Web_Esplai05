# Backend

El backend serà una API TypeScript amb Fastify. La seva responsabilitat serà centralitzar regles de negoci, validacions, permisos, integracions i accés a dades.

## Estat actual

Actualment existeix una base tècnica inicial:

```text
backend/
  package.json
  tsconfig.json
  .env.example
  prisma/
    schema.prisma
  src/
    modules/
      auth/
        auth.routes.ts
        auth.schemas.ts
        auth.service.ts
      health/
        health.routes.ts
      users/
        users.routes.ts
        users.schemas.ts
        users.service.ts
    shared/
      config/
        env.ts
      errors/
        app-error.ts
        index.ts
      http/
        error-handler.ts
        index.ts
        responses.ts
        validation.ts
      utils/
        assert-never.ts
        index.ts
        normalize-email.ts
      prisma.ts
    app.ts
    server.ts
```

La API ja té una ruta de comprovació d'estat, configuració d'entorn validada amb Zod, un handler global d'errors i una capa compartida inicial. Encara no hi ha mòduls de negoci implementats.

## Objectiu del backend

El backend ha de donar suport a la futura gestió de:

- famílies;
- responsables legals;
- nens i nenes participants;
- activitats;
- inscripcions;
- autoritzacions;
- observacions mèdiques o necessitats especials;
- estats de pagament;
- usuaris interns i permisos.

## Stack previst

- Node.js com a runtime.
- TypeScript com a llenguatge.
- Fastify per a l'API HTTP.
- Zod per a la validació d'entrades.
- Prisma per a l'accés a base de dades.
- PostgreSQL com a base de dades.

## Estructura recomanada

Quan es comencin a implementar mòduls, l'estructura recomanada és:

```text
backend/
  prisma/
    schema.prisma
    migrations/
  src/
    modules/
      families/
        families.routes.ts
        families.schemas.ts
        families.service.ts
      children/
        children.routes.ts
        children.schemas.ts
        children.service.ts
      activities/
        activities.routes.ts
        activities.schemas.ts
        activities.service.ts
      registrations/
        registrations.routes.ts
        registrations.schemas.ts
        registrations.service.ts
    shared/
      errors/
      http/
      prisma.ts
      utils/
    app.ts
    server.ts
  test/
```

## Patró de mòdul

Cada mòdul hauria de començar amb tres peces:

- `*.routes.ts`: endpoints HTTP, parseig d'entrada i resposta.
- `*.schemas.ts`: esquemes Zod i tipus derivats.
- `*.service.ts`: regles de negoci i accés a dades.

Les rutes no han de contenir lògica de negoci extensa. Les regles han de viure als serveis.

## Mòduls inicials proposats

### `families`

Gestiona la unitat familiar i les dades de contacte principals.

### `children`

Gestiona els participants associats a una família.

### `activities`

Gestiona activitats, cursos, colònies o esdeveniments inscribibles.

### `registrations`

Gestiona el procés d'inscripció d'un participant a una activitat.

### `auth`

Gestionarà inici de sessió, usuaris interns i permisos quan sigui necessari.

## Contracte d'errors

Format recomanat:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

Errors de domini previstos:

- `AppError`;
- `NotFoundError`;
- `ConflictError`;
- `BadRequestError`;
- `UnauthorizedError`;
- `ForbiddenError`.

## Validació

Tota entrada externa s'ha de validar amb Zod abans d'arribar al servei:

- `params`;
- `querystring`;
- `body`.

Els tipus TypeScript s'han de derivar dels schemas per evitar duplicar contractes.

El backend té helpers compartits a `shared/http/validation.ts`:

- `parseParams`;
- `parseQuery`;
- `parseBody`.

Aquests helpers encapsulen la validació amb Zod dins de les rutes.

## Capa compartida

La carpeta `src/shared/` conté peces reutilitzables per a tots els mòduls:

- `config/env.ts`: valida variables d'entorn amb Zod.
- `errors/`: defineix errors de domini reutilitzables.
- `http/error-handler.ts`: transforma errors en respostes HTTP consistents.
- `http/responses.ts`: helpers per a respostes comunes.
- `http/validation.ts`: helpers per validar `params`, `query` i `body`.
- `utils/`: funcions petites i pures.
- `prisma.ts`: client Prisma centralitzat.

El client Prisma ja està preparat a `shared/prisma.ts`, però no s'importa encara a l'arrencada del servidor perquè les migracions i la generació del client Prisma es faran més endavant.

## Comandes previstes

Quan el backend tingui `package.json`, les comandes esperades seran:

```bash
cd backend
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
```

La ruta de salut és:

```text
GET /api/health
```

Resposta esperada:

```json
{
  "status": "ok",
  "service": "esplai-05-backend"
}
```

## Autenticació d'administradors

El primer flux d'autenticació està pensat només per a administradors.

Els usuaris normals queden previstos al model de dades, però de moment no tindran inici de sessió. Això simplifica la primera versió: les famílies podran fer formularis públics o semipúblics, i el panell privat quedarà reservat als administradors.

### Estratègia amb Google

El login d'admin es fa amb Google mitjançant OAuth 2.0 / OpenID Connect:

1. L'admin clica "Entrar amb Google".
2. El frontend envia l'usuari a `GET /api/auth/google/start`.
3. El backend genera un `state` de seguretat i redirigeix a Google.
4. Google autentica l'usuari i torna a `GET /api/auth/google/callback`.
5. El backend verifica el token de Google.
6. El backend normalitza el correu i comprova si existeix a `User` amb rol `ADMIN`.
7. Si és admin, crea una sessió pròpia amb JWT i la desa en una cookie HTTP-only.
8. El frontend pot consultar `GET /api/auth/me` per saber quin admin ha iniciat sessió.

Google només confirma la identitat del compte. L'autorització real la decideix la nostra base de dades.

### Endpoints d'autenticació

```text
GET /api/auth/google/start
GET /api/auth/google/callback
GET /api/auth/me
POST /api/auth/logout
```

### Gestió d'administradors

Endpoints inicials:

```text
GET /api/users/admins
POST /api/users/admins
```

`POST /api/users/admins` permet que un admin afegeixi un nou correu administrador.

Cos esperat:

```json
{
  "email": "nou.admin@example.org"
}
```

### Variables necessàries

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://127.0.0.1:3001/api/auth/google/callback
AUTH_JWT_SECRET=change-me-minimum-32-characters
AUTH_COOKIE_NAME=esplai05_admin_session
FRONTEND_ADMIN_URL=http://127.0.0.1:3000/admin
FRONTEND_LOGIN_URL=http://127.0.0.1:3000/admin/login
```

Prisma:

```bash
npx prisma format
npx prisma validate
npx prisma migrate dev --name init
npx prisma generate
```

## Tests

El backend utilitza Vitest per als tests.

Comandes:

```bash
cd backend
npm run test
npm run test:watch
```

El criteri és que cada mòdul tingui tests propis dins de `backend/test/`.

Exemples previstos:

```text
test/
  health.routes.test.ts
  auth.service.test.ts
  users.service.test.ts
  users.routes.test.ts
```

El primer test implementat valida:

```text
GET /api/health
```

Quan un mòdul depengui de base de dades, es recomana separar:

- tests unitaris de schemas i serveis purs;
- tests d'integració amb Prisma quan la base de dades de test estigui preparada;
- tests de rutes amb `app.inject()` de Fastify.

## Mòdul `sections`

El mòdul `sections` gestiona les seccions configurables de la web pública.

Fitxers:

```text
backend/src/modules/sections/
  sections.routes.ts
  sections.schemas.ts
  sections.service.ts
```

Endpoints públics:

```text
GET /api/sections/public
```

Retorna només les seccions visibles, ordenades per `sortOrder`, amb els documents associats.

Endpoints d'administració:

```text
GET /api/sections
POST /api/sections
GET /api/sections/:id
PATCH /api/sections/:id
DELETE /api/sections/:id
```

Tots aquests endpoints requereixen `requireAdmin`.

El cos de creació de secció permet:

```json
{
  "key": "extra",
  "title": "Activitat extra",
  "slug": "activitat-extra",
  "isVisible": true,
  "sortOrder": 90,
  "summary": "Resum visible de la secció",
  "content": "Contingut editable de la secció"
}
```

Documents de secció:

```text
POST /api/sections/:id/documents
PATCH /api/sections/:sectionId/documents/:documentId
DELETE /api/sections/:sectionId/documents/:documentId
```

Els documents guarden metadades del PDF:

```json
{
  "title": "Autorització",
  "fileUrl": "/uploads/autoritzacio.pdf",
  "fileName": "autoritzacio.pdf",
  "sortOrder": 10
}
```

El mòdul encara no implementa pujada física de fitxers. De moment desa la URL del document, i més endavant es podrà connectar amb storage local, S3, MinIO o un altre sistema.

## Mòdul `activities`

El mòdul `activities` gestiona les activitats del curs amb un domini comú i un camp `type`.

Fitxers:

```text
backend/src/modules/activities/
  activities.routes.ts
  activities.schemas.ts
  activities.service.ts
```

Tipus d'activitat:

```text
SATURDAY_COURSE
EXCURSION
WEEKEND_CAMP
SUMMER_CAMP
PASTORETS
EXTRA
```

Endpoints públics:

```text
GET /api/activities/public
GET /api/activities/public?type=SUMMER_CAMP
```

Retorna només activitats publicades.

Endpoints d'administració:

```text
GET /api/activities
GET /api/activities?type=PASTORETS
GET /api/activities?academicYearId=...
POST /api/activities
GET /api/activities/:id
PATCH /api/activities/:id
DELETE /api/activities/:id
```

Tots aquests endpoints requereixen `requireAdmin`.

El cos de creació d'activitat permet:

```json
{
  "academicYearId": "year-id",
  "type": "SUMMER_CAMP",
  "title": "Colònies d'estiu",
  "slug": "colonies-estiu-2026",
  "description": "Informació de les colònies",
  "startsAt": "2026-07-12T00:00:00.000Z",
  "endsAt": "2026-07-19T00:00:00.000Z",
  "isPublished": true,
  "registrationOpen": true,
  "registrationFormId": null
}
```

Documents d'activitat:

```text
POST /api/activities/:id/documents
PATCH /api/activities/:activityId/documents/:documentId
DELETE /api/activities/:activityId/documents/:documentId
```

Igual que a seccions, els documents d'activitat queden preparats com a metadades. La pujada física de fitxers es completarà més endavant.

## Mòdul `forms`

El mòdul `forms` gestiona formularis dinàmics i els seus camps. Serveix per preparar les inscripcions de dissabtes, colònies, pastorets, excursions i activitats extra.

Fitxers:

```text
backend/src/modules/forms/
  forms.routes.ts
  forms.schemas.ts
  forms.service.ts
```

Endpoints públics:

```text
GET /api/forms/:id/public
```

Retorna només formularis actius, amb els camps ordenats per `sortOrder`.

Endpoints d'administració:

```text
GET /api/forms
POST /api/forms
GET /api/forms/:id
PATCH /api/forms/:id
DELETE /api/forms/:id
```

Camps de formulari:

```text
POST /api/forms/:id/fields
PATCH /api/forms/:formId/fields/:fieldId
DELETE /api/forms/:formId/fields/:fieldId
```

Tipus de camp disponibles:

```text
TEXT
TEXTAREA
EMAIL
PHONE
NUMBER
DATE
BOOLEAN
SELECT
MULTISELECT
FILE
```

Exemple de formulari:

```json
{
  "name": "Inscripció colònies d'estiu",
  "description": "Formulari per a famílies",
  "version": 1,
  "isActive": true
}
```

Exemple de camp:

```json
{
  "key": "child_name",
  "label": "Nom de l'infant",
  "type": "TEXT",
  "isRequired": true,
  "sortOrder": 10
}
```

Per a camps `SELECT` i `MULTISELECT`, `options` es guarda inicialment com a text. Més endavant es pot evolucionar a una estructura més rica si cal.

Aquest mòdul no desa encara respostes de formulari. Les respostes arribaran amb el mòdul `registrations`.

## Mòdul `families`

El mòdul `families` gestiona famílies, tutors/responsables i infants. És la base per poder crear inscripcions més endavant.

Fitxers:

```text
backend/src/modules/families/
  families.routes.ts
  families.schemas.ts
  families.service.ts
```

Endpoints d'administració de famílies:

```text
GET /api/families
POST /api/families
GET /api/families/:id
PATCH /api/families/:id
DELETE /api/families/:id
```

Tutors o responsables:

```text
POST /api/families/:id/guardians
PATCH /api/families/:familyId/guardians/:guardianId
DELETE /api/families/:familyId/guardians/:guardianId
```

Infants:

```text
POST /api/families/:id/children
PATCH /api/families/:familyId/children/:childId
DELETE /api/families/:familyId/children/:childId
```

Tots els endpoints requereixen `requireAdmin`.

Exemple de família:

```json
{
  "displayName": "Família Example",
  "bankAccountIban": "ES0000000000000000000000",
  "notes": "Observacions internes"
}
```

Exemple de tutor:

```json
{
  "firstName": "Mare",
  "lastName": "Example",
  "email": "mare@example.org",
  "phone": "600000000",
  "isPrimary": true
}
```

Exemple d'infant:

```json
{
  "firstName": "Infant",
  "lastName": "Example",
  "birthDate": "2018-05-01T00:00:00.000Z",
  "notes": "Observacions internes"
}
```

El camp `bankAccountIban` queda preparat, però abans de producció caldrà decidir política de visibilitat, conservació i possible xifratge.

## Mòdul `registrations`

El mòdul `registrations` gestiona les inscripcions a activitats.

La primera versió segueix l'opció A: cada inscripció pública crea una família nova, tutors, infant, inscripció i respostes del formulari. Més endavant es podrà afegir deduplicació o una revisió manual per part dels administradors.

Fitxers:

```text
backend/src/modules/registrations/
  registrations.routes.ts
  registrations.schemas.ts
  registrations.service.ts
```

Endpoint públic:

```text
POST /api/registrations
```

Exemple de cos:

```json
{
  "activityId": "activity-id",
  "family": {
    "displayName": "Família Example",
    "bankAccountIban": "ES0000000000000000000000",
    "guardians": [
      {
        "firstName": "Mare",
        "lastName": "Example",
        "email": "mare@example.org",
        "phone": "600000000",
        "isPrimary": true
      }
    ]
  },
  "child": {
    "firstName": "Infant",
    "lastName": "Example",
    "birthDate": "2018-05-01T00:00:00.000Z"
  },
  "answers": [
    {
      "fieldId": "field-id",
      "value": "Resposta"
    }
  ]
}
```

Validacions del servei:

- l'activitat ha d'existir;
- l'activitat ha d'estar publicada;
- `registrationOpen` ha de ser `true`;
- l'activitat ha de tenir un formulari associat;
- el formulari ha d'estar actiu;
- cada resposta ha de pertànyer a un camp del formulari;
- no es poden enviar respostes duplicades per al mateix camp;
- tots els camps requerits han de tenir resposta.

Endpoints d'administració:

```text
GET /api/registrations
GET /api/registrations?activityId=...
GET /api/registrations?status=SUBMITTED
GET /api/registrations/:id
PATCH /api/registrations/:id/status
DELETE /api/registrations/:id
```

Tots els endpoints d'administració requereixen `requireAdmin`.

Estats disponibles:

```text
DRAFT
SUBMITTED
CONFIRMED
CANCELLED
```

## Mòdul `monitors`

El mòdul `monitors` gestiona monitors i assignacions a grups del curs.

Fitxers:

```text
backend/src/modules/monitors/
  monitors.routes.ts
  monitors.schemas.ts
  monitors.service.ts
```

Endpoint públic:

```text
GET /api/monitors/public
```

Retorna només monitors actius, amb les seves assignacions a grup.

Endpoints d'administració:

```text
GET /api/monitors
POST /api/monitors
GET /api/monitors/:id
PATCH /api/monitors/:id
DELETE /api/monitors/:id
```

Assignacions a grup:

```text
POST /api/monitors/:id/assignments
DELETE /api/monitors/:monitorId/assignments/:assignmentId
```

Exemple de monitor:

```json
{
  "firstName": "Anna",
  "lastName": "Example",
  "displayName": "Anna",
  "specialRole": "Responsable de grup",
  "isActive": true
}
```

Exemple d'assignació:

```json
{
  "groupId": "group-id",
  "role": "Monitor"
}
```

## Helper `requireAdmin`

Les rutes d'administració han de reutilitzar:

```ts
const admin = await requireAdmin(request);
```

Aquest helper viu a:

```text
backend/src/modules/auth/require-admin.ts
```

Responsabilitats:

- llegir la cookie de sessió configurada a `AUTH_COOKIE_NAME`;
- validar el JWT intern del backend;
- comprovar que el rol sigui `ADMIN`;
- retornar la sessió de l'administrador.

Els mòduls futurs com `sections`, `activities`, `forms` o `gallery` hauran d'utilitzar aquest helper en totes les rutes privades.

## Seed inicial

El projecte té un seed inicial a:

```text
backend/prisma/seed.ts
```

El seed prepara:

- primer admin si `INITIAL_ADMIN_EMAIL` està configurat;
- curs actual;
- grups `MINIS`, `PETITS`, `MITJANS` i `GRANS`;
- seccions inicials de la web.

Variable necessària per crear el primer admin:

```env
INITIAL_ADMIN_EMAIL=admin@example.org
```

Comanda:

```bash
cd backend
npm run seed
```

Abans d'executar el seed cal haver preparat Prisma i la base de dades.
