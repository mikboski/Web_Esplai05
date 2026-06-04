# Esplai 05

Aquest projecte té com a objectiu construir la nova web de l'Esplai 05 de la Parròquia del Sant Esperit de Terrassa.

L'aplicació es planteja com una web pública amb una futura part operativa per gestionar inscripcions i dades de les famílies. La primera versió del frontend reprodueix una landing visual semblant al prototip HTML inicial: pàgina principal, seccions informatives, activitats, colònies, galeria, contacte i un flux simulat de carret/formulari.

## Objectiu funcional

El projecte ha de cobrir dues necessitats principals:

- Comunicar qui és l'Esplai 05, quines activitats fa i com contactar-hi.
- Preparar la base tècnica per gestionar inscripcions, famílies, participants i dades associades.

## Estructura del repositori

```text
project/
  backend/   -> API, regles de negoci, validació i dades
  frontend/  -> aplicació Nuxt, web pública i experiència d'usuari
  docs/      -> documentació tècnica i funcional
  mkdocs.yml -> configuració de la documentació
```

## Stack previst

### Frontend

- Nuxt 4.
- Vue 3.
- TypeScript.
- Tailwind CSS.

### Backend

- Node.js.
- TypeScript.
- Fastify.
- Zod.
- Prisma.

### Base de dades

- PostgreSQL.
- Prisma com a ORM i sistema de migracions.

### Documentació

- MkDocs Material.

## Estat actual

La part més avançada actualment és el frontend. Ja existeix una primera pàgina en Nuxt amb:

- navegació fixa;
- hero principal;
- secció de presentació;
- activitats;
- colònies;
- galeria;
- contacte;
- carret flotant;
- modal de checkout/formulari simulat.

El backend i la base de dades tenen estructura inicial, però encara no implementen mòduls funcionals ni models Prisma.

## Documents relacionats

- [Frontend](frontend.md)
- [Backend](backend.md)
- [Base de dades](database.md)
- [Desplegament](deployment.md)
