# Guía: modificar y actualizar los datos en local

Esta guía explica cómo trabajar con los datos del catálogo en tu entorno local:

- `categories`: tipos de producto (lámparas, filtros, embudos, manípulos, pedales).
- `device_types`: tecnologías o tipos de equipo (IPL, Picosecond, EMSculpt, etc.).
- `products` y `product_images`: productos/recambios, su tecnología, categoría e imágenes.
- `services`: servicios técnicos agrupados por tipo de equipo y por tipo de servicio (`revision`, `mantenimiento` o `solucion`).
- `solutions`: soluciones técnicas recientes con imagen y fecha de publicación.

La API actual solo expone operaciones de lectura (`GET`), así que los cambios de datos se hacen en la base de datos o en los seeds, no desde la web. La web lee los productos de `/api/products` y las tecnologías de `/api/device-types` en cada carga, por lo que **los cambios de datos se ven al recargar la página sin reconstruir el frontend**.

## 1. Arrancar la base de datos local

Requisitos: Docker y el archivo `.env` creado a partir de `.env.example`.

```sh
cp .env.example .env   # solo la primera vez
npm run db:up
```

Comprueba que el contenedor está sano:

```sh
docker compose ps
```

La base de datos local queda en:

```text
postgresql://qtech:qtech@localhost:5432/qtech
```

Los datos se guardan en el volumen de Docker `qtech_db_data`, así que se conservan al parar y volver a arrancar el contenedor con `npm run db:down` / `npm run db:up`.

> `docker compose down -v` borra el volumen y todos los datos locales. Úsalo solo si quieres empezar de cero y después vuelve a ejecutar migraciones y seed.

## 2. Qué método usar

| Necesidad | Método recomendado |
| --- | --- |
| Cambiar nombre, descripción, modelo, referencia, disponibilidad, precio, categoría, tecnología o imágenes de un producto | Editar `packages/db/src/seed.ts` y ejecutar `npm run db:seed` |
| Añadir o cambiar una tecnología/tipo de equipo | Editar `deviceTypesSeed` en `packages/db/src/seed.ts` y ejecutar `npm run db:seed` |
| Cambiar categorías, servicios o soluciones | Editar el seed correspondiente en `packages/db/src/seed.ts` y ejecutar `npm run db:seed` |
| Hacer una prueba rápida o consultar datos | Drizzle Studio con `npm run db:studio` |
| Aplicar un cambio puntual o una consulta SQL | `psql` contra el contenedor |
| Añadir o cambiar campos del esquema | Migración Drizzle + `packages/shared` + repositorio + tests (ver `docs/guia-productos.md`) |
| Actualizar los datos de producción | Editar `packages/db/seed.sql` y ejecutar el seed de Amplify |

## 3. Método recomendado: editar el seed local

El archivo `packages/db/src/seed.ts` es la fuente de verdad de los datos iniciales en local.

### Categorías y tecnologías

Las categorías actuales son:

```ts
const categoriesSeed = [
	{ slug: 'lamparas', name: 'Lámparas' },
	{ slug: 'filtros', name: 'Filtros' },
	{ slug: 'embudos', name: 'Embudos' },
	{ slug: 'manipulos', name: 'Manípulos enchufables' },
	{ slug: 'pedales', name: 'Pedales' },
];
```

Las tecnologías o tipos de equipo actuales son:

```ts
const deviceTypesSeed = [
	{
		slug: 'ipl',
		name: 'IPL',
		description: 'Equipos de luz pulsada intensa para depilación y tratamientos cutáneos.',
		sortOrder: 1,
	},
	{
		slug: 'picosecond',
		name: 'Picosecond',
		description: 'Equipos láser de picosegundos para pigmentación, tatuajes y renovación dérmica.',
		sortOrder: 2,
	},
	{
		slug: 'emsculpt',
		name: 'EMSculpt',
		description: 'Equipos de estimulación electromagnética para tonificación y recuperación muscular.',
		sortOrder: 3,
	},
	{
		slug: 'laser-diodo',
		name: 'Diodo láser',
		description: 'Equipos de láser de diodo para depilación y tratamientos dérmicos.',
		sortOrder: 4,
	},
	{
		slug: 'combinados',
		name: 'Combinados',
		description: 'Plataformas que integran varias tecnologías en un mismo equipo.',
		sortOrder: 5,
	},
	{
		slug: 'cryo',
		name: 'Cryo',
		description: 'Equipos de criolipólisis y frío controlado para tratamientos corporales.',
		sortOrder: 6,
	},
	{
		slug: 'radiofrecuencia',
		name: 'Radiofrecuencia',
		description: 'Equipos de radiofrecuencia y diatermia para firmeza y remodelado.',
		sortOrder: 7,
	},
	{
		slug: 'otros',
		name: 'Otros equipos',
		description: 'Soluciones técnicas para otras tecnologías de aparatología estética.',
		sortOrder: 8,
	},
];
```

Cada producto debe apuntar a una tecnología existente mediante `deviceTypeSlug`. La web de `/productos` agrupa el catálogo por estas tecnologías, así que un producto sin tecnología válida no aparecerá en el selector de tecnología.

### Actualizar un producto existente

Localiza el producto por su `slug` dentro de `productsSeed` y cambia el campo que necesites. Ejemplo:

```ts
{
	slug: 'lampara-ipl-400k',
	name: 'Lámpara IPL 400.000 disparos',
	categorySlug: 'lamparas',
	deviceTypeSlug: 'ipl',
	description:
		'Lámpara de recambio IPL de 400.000 disparos compatible con equipos de depilación IPL.',
	model: 'IPL-400K',
	sku: 'QT-LAM-IPL400',
	price: null,
	availability: 'disponible' as const,
	featured: true,
	sortOrder: 1,
	images: [
		{
			url: '/images/products/lampara-ipl-400k.svg',
			alt: 'Lámpara IPL 400.000 disparos',
		},
	],
},
```

Valores permitidos de `availability`:

```text
disponible | bajo-pedido | consultar | agotado
```

Si cambias `categorySlug`, el slug debe existir en `categoriesSeed`. Si cambias `deviceTypeSlug`, el slug debe existir en `deviceTypesSeed`.

### Añadir un producto nuevo

1. Añade un objeto nuevo a `productsSeed` con un `slug` único, una categoría existente, una tecnología existente (`deviceTypeSlug`) y un `sortOrder`.
2. Si tiene imagen, guarda el archivo en `public/images/products/` y referencia su ruta pública (`/images/products/mi-producto.webp`).
3. Ejecuta el seed.

```ts
{
	slug: 'lampara-ipl-600k',
	name: 'Lámpara IPL 600.000 disparos',
	categorySlug: 'lamparas',
	deviceTypeSlug: 'ipl',
	description: 'Lámpara de recambio IPL de 600.000 disparos para equipos de depilación.',
	model: 'IPL-600K',
	sku: 'QT-LAM-IPL600',
	price: null,
	availability: 'consultar' as const,
	featured: false,
	sortOrder: 12,
	images: [
		{
			url: '/images/products/lampara-ipl-600k.webp',
			alt: 'Lámpara IPL 600.000 disparos',
		},
	],
},
```

### Aplicar los cambios

Desde la raíz del proyecto:

```sh
npm run db:seed
```

El seed hace `upsert` por `slug`: inserta lo nuevo y actualiza lo existente. En cada producto también borra sus imágenes anteriores y vuelve a insertar las del seed, por lo que puedes añadir, quitar o reordenar imágenes simplemente editando la lista `images`.

Limitaciones:

- Los productos que quites de `productsSeed` **no se borran solos** de la base de datos. Bórralos con SQL o Drizzle Studio (ver más abajo).
- El seed actualiza los registros con los slugs del archivo. Si modificas un producto desde Drizzle Studio y luego ejecutas el seed, se sobrescribirá con los valores del archivo.

### Cambiar categorías, tecnologías, servicios o soluciones

- Categorías: edita `categoriesSeed` en `packages/db/src/seed.ts`.
- Tecnologías/tipos de equipo: edita `deviceTypesSeed` en `packages/db/src/seed.ts`.
- Servicios: edita `servicesSeed` en `packages/db/src/seed.ts`. Cada servicio usa `deviceTypeSlug` y `serviceType` (`revision`, `mantenimiento` o `solucion`).
- Soluciones: edita `solutionsSeed` en `packages/db/src/seed.ts`. Cada solución usa `deviceTypeSlug`, `imageUrl`, `imageAlt` y `publishedAt`.

Después ejecuta `npm run db:seed`.

## 4. Consultar y editar con Drizzle Studio

Drizzle Studio es una interfaz visual para ver y editar las tablas de la base de datos local.

```sh
npm run db:studio
```

Normalmente abre la interfaz en el navegador (`https://local.drizzle.studio`). Desde ahí puedes seleccionar las tablas `products`, `categories`, `device_types`, `product_images`, `services` y `solutions`, filtrar filas y editar sus valores.

Usos recomendados:

- Consultar rápidamente qué hay guardado.
- Probar un cambio puntual sin tocar el seed.
- Borrar un producto que hayas quitado del seed: basta con eliminar la fila de `products`; sus imágenes se borran en cascada por la clave foránea `product_id`.

> Las relaciones con `device_type_id` usan `on delete set null`. Si borras un tipo de equipo, sus productos, servicios y soluciones no se borran, pero quedan sin tecnología asociada. Revisa esos registros o reasígnalos antes de borrar una tecnología.

> Recuerda: si luego ejecutas `npm run db:seed`, los cambios hechos en Studio sobre productos, categorías, tecnologías, servicios o soluciones presentes en el seed se sobrescribirán.

## 5. Consultar y actualizar con SQL (`psql`)

### Abrir una sesión interactiva

Dentro del contenedor de Docker:

```sh
docker compose exec db psql -U qtech -d qtech
```

O, si tienes `psql` instalado en el sistema:

```sh
psql "postgresql://qtech:qtech@localhost:5432/qtech"
```

### Consultas útiles

Listar productos con su categoría y tecnología:

```sql
select p.id, p.slug, p.name, c.slug as category, dt.slug as device_type,
       p.model, p.sku, p.availability, p.featured, p.sort_order
from products p
left join categories c on c.id = p.category_id
left join device_types dt on dt.id = p.device_type_id
order by dt.sort_order nulls last, p.sort_order, p.name;
```

Ver las imágenes de un producto:

```sql
select pi.id, pi.product_id, pi.url, pi.alt, pi.sort_order
from product_images pi
join products p on p.id = pi.product_id
where p.slug = 'lampara-ipl-400k'
order by pi.sort_order, pi.id;
```

Listar servicios por tecnología:

```sql
select s.slug, s.title, s.service_type, dt.slug as device_type
from services s
left join device_types dt on dt.id = s.device_type_id
order by dt.sort_order nulls last, s.sort_order;
```

Listar soluciones recientes:

```sql
select s.slug, s.title, s.published_at, dt.slug as device_type, s.image_url
from solutions s
left join device_types dt on dt.id = s.device_type_id
order by s.published_at desc, s.id desc;
```

Actualizar un producto:

```sql
update products
set availability = 'bajo-pedido',
    updated_at = now()
where slug = 'lampara-ipl-400k';
```

Cambiar la tecnología de un producto:

```sql
update products p
set device_type_id = dt.id,
    updated_at = now()
from device_types dt
where p.slug = 'lampara-ipl-400k'
  and dt.slug = 'ipl';
```

Añadir una imagen a un producto:

```sql
insert into product_images (product_id, url, alt, sort_order)
select id, '/images/products/lampara-ipl-400k.webp', 'Lámpara IPL 400.000 disparos', 1
from products
where slug = 'lampara-ipl-400k';
```

Crear una categoría:

```sql
insert into categories (slug, name)
values ('accesorios', 'Accesorios')
on conflict (slug) do update set name = excluded.name, updated_at = now();
```

Crear un tipo de equipo/tecnología:

```sql
insert into device_types (slug, name, description, sort_order)
values ('nueva-tecnologia', 'Nueva tecnología', 'Descripción de la tecnología.', 9)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    sort_order = excluded.sort_order,
    updated_at = now();
```

Borrar un producto (sus imágenes se eliminan en cascada):

```sql
delete from products where slug = 'lampara-ipl-600k';
```

Para salir de `psql`:

```text
\q
```

También puedes ejecutar una consulta suelta sin abrir sesión interactiva:

```sh
docker compose exec db psql -U qtech -d qtech -c "select slug, name, availability from products order by sort_order;"
```

## 6. Ver los cambios en la web

Los cambios en la base de datos se ven al recargar la página: la API consulta la base de datos en cada petición y el frontend pide `/api/products`, `/api/device-types`, `/api/services` o `/api/solutions`.

Para arrancar API y web en local:

```sh
npm run api:dev
```

En otra terminal:

```sh
astro dev --background
```

Comprueba la respuesta de la API directamente:

```sh
curl http://localhost:3001/api/products/lampara-ipl-400k
curl http://localhost:3001/api/products?deviceType=ipl
curl http://localhost:3001/api/device-types
curl http://localhost:3001/api/services?deviceType=ipl
```

Y abre:

```text
http://localhost:4321/productos
http://localhost:4321/productos?tecnologia=ipl
http://localhost:4321/productos/detalle?slug=lampara-ipl-400k
http://localhost:4321/servicios
```

No hace falta reconstruir la web al cambiar datos. Solo necesitas reconstruir/reiniciar la API y los paquetes si cambias código del esquema, el repositorio o los paquetes compartidos:

```sh
npm run build:packages
```

## 7. Cambios de esquema (resumen)

Relaciones principales actuales:

- `products.category_id` → `categories.id` (`on delete set null`).
- `products.device_type_id` → `device_types.id` (`on delete set null`).
- `product_images.product_id` → `products.id` (`on delete cascade`).
- `services.device_type_id` → `device_types.id` (`on delete set null`).
- `solutions.device_type_id` → `device_types.id` (`on delete set null`).

Si en lugar de modificar datos necesitas añadir o quitar columnas o tablas:

1. Edita `packages/db/src/schema.ts`.
2. Genera la migración: `npm run db:generate`.
3. Aplícala en local: `npm run db:migrate`.
4. Añade la migración equivalente en la carpeta raíz `migrations/` para Amplify.
5. Actualiza `packages/shared/src/index.ts` y `apps/api/src/repositories/drizzle-catalog.ts`.
6. Actualiza los tests de la API si cambian los schemas o respuestas (`apps/api/test/app.test.ts`).
7. Compila, aplica el seed y ejecuta las comprobaciones:

```sh
npm run build:packages
npm run db:seed
npm run api:typecheck
npm run api:test
```

El detalle completo está en `docs/guia-productos.md`.

## 8. Datos de producción (Amplify)

El entorno desplegado no usa el seed de TypeScript, sino `packages/db/seed.sql`.

El `seed.sql` actual carga, en este orden:

1. `device_types`.
2. `categories`.
3. `products` (con `category_id` y `device_type_id` resueltos por `slug`).
4. `product_images`.
5. `services` (con `service_type` y `device_type_id`).
6. `solutions` (con `image_url`, `image_alt`, `device_type_id` y `published_at`).

Para actualizar datos en producción:

1. Edita `packages/db/seed.sql`.
2. Si hay cambios de esquema, añade la migración en `migrations/`.
3. Despliega y ejecuta el seed de Amplify:

```sh
aws amplifygen3 deploy --app qtech-es -e production --region eu-west-1 --profile opencodeuser
aws amplifygen3 backend seed --file packages/db/seed.sql --env production --region eu-west-1 --profile opencodeuser
```

Las imágenes nuevas deben estar en `public/images/products/` o `public/images/solutions/` para que se incluyan en el despliegue estático.

## 9. Resumen rápido

```sh
# 1. Base de datos local
npm run db:up

# 2. Editar datos en packages/db/src/seed.ts (o seed.sql para producción)

# 3. Aplicar cambios
npm run db:seed

# 4. Alternativa visual para consultar/editar
npm run db:studio

# 5. Alternativa SQL
docker compose exec db psql -U qtech -d qtech

# 6. Ver en la web
npm run api:dev
astro dev --background
# http://localhost:4321/productos
# http://localhost:4321/servicios
```
