# Desplegament

Aquest document recull l'estratègia inicial d'entorns i desplegament per al projecte Esplai 05.

## Estat actual

Actualment el projecte té:

- frontend Nuxt creat;
- backend amb estructura mínima;
- documentació amb MkDocs;
- fitxer `.env.production.example` buit;
- sense `docker-compose.yml` encara.

Per tant, el desplegament real encara no està implementat.

## Entorns previstos

Es recomanen tres entorns:

- `local`: desenvolupament a l'ordinador de l'equip.
- `staging`: entorn de proves abans de publicar.
- `production`: entorn públic real.

## Desenvolupament local

### Frontend

```bash
cd frontend
npm install
npm run dev
```

URL esperada:

```text
http://127.0.0.1:3000
```

### Backend

Quan el backend tingui `package.json` i dependències:

```bash
cd backend
npm install
npm run dev
```

URL esperada:

```text
http://127.0.0.1:3001
```

### Documentació

```bash
mkdocs serve
```

URL esperada:

```text
http://127.0.0.1:8000
```

## Variables d'entorn

Es recomana mantenir exemples versionats, però no pujar fitxers `.env` reals.

Fitxers previstos:

```text
.env.production.example
backend/.env.example
frontend/.env.example
```

Variables previstes:

```env
NODE_ENV=production
PUBLIC_APP_URL=https://example.org

POSTGRES_USER=postgres
POSTGRES_PASSWORD=change-me
POSTGRES_DB=esplai05
POSTGRES_PORT=5432

BACKEND_PORT=3001
FRONTEND_PORT=3000
API_PUBLIC_URL=https://api.example.org
CORS_ORIGIN=https://example.org

DATABASE_URL=postgresql://postgres:change-me@postgres:5432/esplai05
```

## Docker Compose previst

Quan s'afegeixi Docker, l'estructura recomanada serà:

```text
docker-compose.yml
frontend/Dockerfile
backend/Dockerfile
```

Serveis previstos:

- `postgres`: base de dades PostgreSQL.
- `backend`: API Fastify.
- `frontend`: aplicació Nuxt.

Flux esperat:

```bash
docker compose up -d --build
```

## Build del frontend

Per generar l'aplicació:

```bash
cd frontend
npm run build
```

Per previsualitzar el build:

```bash
npm run preview
```

Si es vol publicar com a lloc estàtic i la funcionalitat ho permet:

```bash
npm run generate
```

## Migracions de base de dades

En desenvolupament:

```bash
cd backend
npx prisma migrate dev
```

En producció:

```bash
npx prisma migrate deploy
```

## Checklist abans de producció

- Definir domini públic.
- Completar variables reals d'entorn.
- Configurar base de dades PostgreSQL.
- Definir còpies de seguretat.
- Activar HTTPS.
- Revisar CORS.
- Implementar autenticació si hi ha zona privada.
- Revisar permisos d'accés a dades de famílies i menors.
- Provar migracions.
- Documentar responsable del desplegament.
- Documentar política de conservació de dades.

## Estratègia inicial recomanada

Per a una primera versió, es recomana:

1. Desplegar el frontend públic.
2. Mantenir el formulari com a simulat o connectar-lo al backend només quan el model de dades estigui definit.
3. Afegir backend i PostgreSQL en un entorn privat de proves.
4. Passar a producció només quan existeixin validacions, permisos i política de dades.
