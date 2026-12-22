# Qtech

Web de Qtech (Astro + islas React) y API backend separada (Hono + Drizzle + PostgreSQL) en un monorepo con workspaces de npm.

## Estructura

```text
.
├── src/                  # Web pública Astro + React
├── apps/
│   └── api/              # API Hono + OpenAPI/Swagger UI
├── packages/
│   ├── db/               # Drizzle ORM: schema, migraciones y seed
│   └── shared/           # Schemas Zod y tipos compartidos
├── docker-compose.yml    # PostgreSQL local
├── amplify.jsonc         # Configuración de despliegue en Amplify Gen3
└── .env.example          # Variables de entorno de ejemplo
```

## Requisitos

- Node.js >= 22.23.4
- PostgreSQL (local con Docker o una instancia propia)

## Puesta en marcha

1. Instalar dependencias:

```sh
npm install
```

2. Crear el archivo de entorno y levantar PostgreSQL local:

```sh
cp .env.example .env
npm run db:up
```

Si Docker da `permission denied`, añade tu usuario al grupo `docker` (`sudo usermod -aG docker $USER`, y vuelve a iniciar sesión) o ejecuta el servicio con permisos de administrador. También puedes usar cualquier PostgreSQL propio cambiando `DATABASE_URL` en `.env`.

3. Aplicar migraciones y cargar los datos iniciales:

```sh
npm run db:migrate
npm run db:seed
```

4. Arrancar la API:

```sh
npm run api:dev
```

- API: http://localhost:3001
- Swagger UI: http://localhost:3001/api/docs
- OpenAPI JSON: http://localhost:3001/api/openapi.json

5. En otra terminal, arrancar la web:

```sh
npm run dev
```

La web queda en http://localhost:4321.

## Endpoints públicos

| Método | Ruta | Descripción |
| ------ | ---- | ----------- |
| GET | `/api/health` | Estado de la API y de la base de datos |
| GET | `/api/products` | Listado paginado de productos (`search`, `category`, `featured`, `page`, `limit`) |
| GET | `/api/products/{slug}` | Detalle de un producto |
| GET | `/api/device-types` | Tipos de equipo para agrupar los servicios |
| GET | `/api/services` | Listado de servicios (`search`, `featured`, `deviceType`) |
| GET | `/api/services/{slug}` | Detalle de un servicio |
| GET | `/api/solutions` | Soluciones más recientes (`limit`) |

La documentación interactiva y los esquemas de petición/respuesta están en Swagger UI (`/api/docs`).

## Scripts principales

| Comando | Acción |
| ------- | ------ |
| `npm run dev` | Desarrollo de la web Astro en `localhost:4321` |
| `npm run build` | Build de la web Astro en `dist/` |
| `npm run api:dev` | Compila los paquetes y arranca la API en modo watch |
| `npm run api:build` | Compila `shared`, `db` y la API |
| `npm run api:start` | Arranca la API compilada |
| `npm run api:typecheck` | Comprueba tipos de los tres paquetes |
| `npm run api:test` | Ejecuta los tests de la API con Vitest |
| `npm run db:generate` | Genera una migración de Drizzle a partir del schema |
| `npm run db:migrate` | Aplica las migraciones pendientes |
| `npm run db:seed` | Inserta/actualiza categorías, productos y servicios iniciales |
| `npm run db:studio` | Abre Drizzle Studio |
| `npm run db:up` / `npm run db:down` | Levanta/para PostgreSQL con Docker Compose |

## Variables de entorno

Definidas en `.env` (ver `.env.example`):

```sh
DATABASE_URL=postgresql://qtech:qtech@localhost:5432/qtech
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:4321
```

## Despliegue de la web

La web, la API y el backend gestionado de PostgreSQL se despliegan juntos con Amplify Gen3 (región `eu-west-1`) mediante `@aws-amplifygen3/adapter-nodejs` (rutas `/api`) y `@aws-amplifygen3/db-js`. Los pushes a `main` despliegan automáticamente en `production`. Para desplegar desde local se usa el perfil `opencodeuser` (usuario IAM `opencodeuser`, sin root). Las tablas se crean con las migraciones de `migrations/` y los datos de prueba con `packages/db/seed.sql`:

```sh
aws amplifygen3 deploy --app qtech-es -e production --region eu-west-1 --profile opencodeuser
aws amplifygen3 backend seed --file packages/db/seed.sql --env production --region eu-west-1 --profile opencodeuser
```
