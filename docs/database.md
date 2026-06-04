# Base de dades

La base de dades prevista per al projecte és PostgreSQL. Prisma s'utilitzarà com a ORM, generador de client tipat i eina de migracions.

El model inicial està pensat per cobrir les necessitats bàsiques de l'Esplai 05 i, alhora, permetre ampliar funcionalitats en el futur sense haver de refer tota la base de dades.

## Objectius del model

La base de dades ha de permetre:

- gestionar usuaris normals i administradors;
- donar d'alta correus d'administradors des de la mateixa aplicació;
- gestionar famílies i infants;
- compartir una mateixa família entre diversos infants;
- guardar el número de compte de la família per a quotes, colònies o activitats;
- definir cursos escolars;
- definir els grups del curs: `MINIS`, `PETITS`, `MITJANS` i `GRANS`;
- permetre que les franges d'edat dels grups canviïn cada curs;
- crear activitats amb formularis d'inscripció;
- mostrar o amagar seccions de la web;
- adjuntar documents PDF a seccions o activitats;
- gestionar monitors i assignar-los a grups;
- publicar galeries de fotos per curs i activitat;
- ampliar formularis i seccions més endavant.

## Fitxer principal

```text
backend/prisma/schema.prisma
```

## Esquema conceptual

```text
User
  -> Family?
  -> invited admin users

AcademicYear
  -> CourseGroup
  -> Activity
  -> GalleryAlbum

CourseGroup
  -> ChildGroupMember
  -> MonitorAssignment

Family
  -> Guardian
  -> Child
  -> Registration
  -> Payment

Activity
  -> RegistrationForm
  -> Registration
  -> ActivityDocument
  -> GalleryAlbum

WebsiteSection
  -> RegistrationForm?
  -> SectionDocument
  -> FaqItem

RegistrationForm
  -> FormField
  -> Registration

Registration
  -> RegistrationFieldAnswer
  -> Payment
```

## Usuaris i administradors

El sistema té dos rols:

- `ADMIN`: pot gestionar contingut, seccions, formularis, documents, galeria i altres administradors.
- `USER`: usuari normal, pensat per a famílies.

Els administradors es representen a la taula `User` amb `role = ADMIN`.

Per suportar login amb Google, `User` també guarda:

- `googleSub`: identificador estable del compte de Google;
- `name`: nom retornat per Google, si està disponible;
- `lastLoginAt`: data de l'últim inici de sessió.

Flux previst:

1. Es crea manualment el primer usuari administrador a la base de dades.
2. Aquest administrador pot afegir nous correus d'administrador.
3. Els nous administradors queden registrats com a usuaris amb rol `ADMIN`.

El camp `invitedById` permet saber quin administrador ha afegit un altre administrador.

## Cursos i grups

El curs es representa amb `AcademicYear`.

Els grups del curs es representen amb `CourseGroup`. Tot i que els noms dels grups són sempre estàtics, les franges d'edat poden canviar cada any.

Grups fixos:

- `MINIS`;
- `PETITS`;
- `MITJANS`;
- `GRANS`.

Cada `CourseGroup` pertany a un `AcademicYear` i pot definir:

- `minBirthYear`;
- `maxBirthYear`;
- `notes`.

Això permet que, per exemple, el grup de petits pugui tenir una franja diferent en un curs amb molts infants apuntats.

## Famílies i infants

La família es representa amb `Family`.

Una família pot tenir:

- diversos tutors o responsables (`Guardian`);
- diversos infants (`Child`);
- un número de compte (`bankAccountIban`);
- diverses inscripcions;
- diversos pagaments.

Aquest disseny cobreix el cas d'una família que apunta dos fills: cada infant té les seves dades pròpies, però tots dos comparteixen la mateixa família i el mateix compte bancari.

## Activitats

Les activitats es representen amb `Activity`.

Tipus previstos:

- `SATURDAY_COURSE`: inscripció general del curs de dissabtes.
- `EXCURSION`: excursions puntuals.
- `WEEKEND_CAMP`: colònies de cap de setmana durant el curs.
- `SUMMER_CAMP`: colònies d'estiu.
- `PASTORETS`: obra de teatre dels Pastorets.
- `EXTRA`: activitats addicionals senzilles.

Cada activitat pot tenir:

- curs associat;
- títol i descripció;
- dates d'inici i final;
- estat de publicació;
- estat d'inscripció oberta;
- formulari d'inscripció;
- documents adjunts;
- inscripcions;
- àlbums de galeria.

## Formularis dinàmics

Els formularis es defineixen amb:

- `RegistrationForm`;
- `FormField`;
- `Registration`;
- `RegistrationFieldAnswer`.

Això permet que l'administrador pugui modificar formularis sense haver de crear una taula nova per cada activitat.

Cada formulari té camps configurables:

- text;
- text llarg;
- email;
- telèfon;
- número;
- data;
- booleà;
- selector;
- multiselecció;
- fitxer.

Les respostes es guarden camp a camp a `RegistrationFieldAnswer`.

Aquest model és més flexible que crear columnes fixes per cada formulari i més consultable que guardar totes les respostes en un únic JSON.

## Seccions de la web

Les seccions visibles de la web es representen amb `WebsiteSection`.

Claus inicials recomanades:

- `HOME`;
- `ABOUT`;
- `SATURDAYS`;
- `WEEKEND_CAMP`;
- `SUMMER_CAMP`;
- `PASTORETS`;
- `GALLERY`;
- `FAQ`.

Cada secció pot tenir:

- títol;
- slug;
- contingut;
- ordre;
- estat visible/ocult;
- formulari associat;
- documents PDF adjunts;
- preguntes freqüents.

El camp `isVisible` permet que l'administrador amagui o mostri seccions sense tocar codi.

El camp `key` és un text únic, no un enum tancat. Això permet afegir noves seccions en el futur sense haver de modificar el model Prisma només per ampliar el menú o el contingut públic.

## Documents

Els documents es divideixen en:

- `SectionDocument`: documents associats a una secció.
- `ActivityDocument`: documents associats a una activitat concreta.

Això permet adjuntar PDFs a una secció pública o només a una activitat concreta.

## Monitors

Els monitors es representen amb `Monitor`.

La relació amb els grups es fa amb `MonitorAssignment`, perquè un monitor pot canviar de grup cada curs.

Cada monitor pot tenir:

- nom;
- cognoms;
- nom visible;
- càrrec especial;
- estat actiu/inactiu;
- assignacions a grups.

## Galeria

La galeria es representa amb:

- `GalleryAlbum`;
- `GalleryPhoto`.

Cada àlbum pertany a un curs i pot estar vinculat a una activitat.

Visibilitats previstes:

- `PUBLIC`: visible públicament.
- `FAMILIES`: visible només per a famílies.
- `ADMINS`: visible només per administradors.

## Pagaments

Els pagaments es representen amb `Payment`.

Un pagament pertany a una família i pot estar vinculat a una inscripció concreta.

Estats previstos:

- `PENDING`;
- `SCHEDULED`;
- `PAID`;
- `FAILED`;
- `REFUNDED`;
- `CANCELLED`.

Els imports es guarden en cèntims amb `amountCents` per evitar problemes d'arrodoniment.

## Dades sensibles

Aquest projecte pot arribar a guardar dades sensibles de famílies i menors.

Cal tractar especialment:

- dades personals dels infants;
- dades de contacte dels responsables;
- número de compte bancari;
- informació mèdica futura;
- fotos de menors;
- inscripcions i pagaments.

Recomanacions:

- limitar l'accés a dades sensibles només als administradors necessaris;
- registrar qui pot veure i modificar dades;
- definir política de conservació;
- definir política d'eliminació;
- valorar xifratge per al número de compte;
- no publicar fotos sense permisos familiars.

## Decisions inicials

- Els grups són fixos per nom, però configurables per curs.
- Les activitats són registres de base de dades, no pàgines fixes de codi.
- Les seccions es poden mostrar o amagar des de base de dades.
- Els formularis són dinàmics i versionables.
- Les respostes dels formularis es guarden normalitzades camp a camp.
- Les famílies són l'entitat propietària de compte bancari i pagaments.
- Els infants pengen d'una família.

## Variables previstes

El backend necessitarà una variable `DATABASE_URL`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/esplai05"
```

Per a Docker Compose es faran servir variables com:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=esplai05
POSTGRES_PORT=5432
```

## Flux de canvis amb Prisma

1. Editar `backend/prisma/schema.prisma`.
2. Formatar el schema.
3. Validar el schema.
4. Crear migració.
5. Regenerar el client Prisma.
6. Ajustar serveis i tests.

Comandes:

```bash
cd backend
npx prisma format
npx prisma validate
npx prisma migrate dev --name initial_schema
npx prisma generate
```

## Evolució futura

Possibles ampliacions:

- camps mèdics detallats dels infants;
- autoritzacions familiars;
- signatura digital;
- gestió de permisos sobre fotos;
- exportacions per monitors;
- enviament d'emails;
- panell d'administració;
- historial de canvis;
- noves seccions dinàmiques;
- noves activitats sense desplegar codi.
