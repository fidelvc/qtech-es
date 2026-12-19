# Guía: modificar y actualizar los datos en local

Esta guía explica cómo trabajar con los datos del catálogo (categorías, productos, imágenes y servicios) en tu entorno local.

La API actual solo expone operaciones de lectura (`GET`), así que los cambios de datos se hacen en la base de datos o en los seeds, no desde la web. La web lee los productos de `/api/products` en cada carga, por lo que **los cambios de datos se ven al recargar la página sin reconstruir el frontend**.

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
| Cambiar nombre, descripción, modelo, referencia, disponibilidad, precio, categoría o imágenes de un producto | Editar `packages/db/src/seed.ts` y ejecutar `npm run db:seed` |
| Hacer una prueba rápida o consultar datos | Drizzle Studio con `npm run db:studio` |
| Aplicar un cambio puntual o una consulta SQL | `psql` contra el contenedor |
| Añadir o cambiar campos del esquema | Migración Drizzle + `packages/shared` + repositorio (ver `docs/guia-productos.md`) |
| Actualizar los datos de producción | Editar `packages/db/seed.sql` y ejecutar el seed de Amplify |

## 3. Método recomendado: editar el seed local

El archivo `packages/db/src/seed.ts` es la fuente de verdad de los datos iniciales en local.

### Actualizar un producto existente

Localiza el producto por su `slug` dentro de `productsSeed` y cambia el campo que necesites. Ejemplo:

```ts
{
	slug: 'lampara-ipl-400k',
	name: 'Lámpara IPL 400.000 disparos',
	categorySlug: 'lamparas',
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

Si cambias `categorySlug`, el slug debe existir en `categoriesSeed`:

```ts
const categoriesSeed = [
	{ slug: 'lamparas', name: 'Lámparas' },
	{ slug: 'manipulos', name: 'Manípulos' },
	{ slug: 'pedales', name: 'Pedales' },
];
```

### Añadir un producto nuevo

1. Añade un objeto nuevo a `productsSeed` con un `slug` único, una categoría existente y un `sortOrder`.
2. Si tiene imagen, guarda el archivo en `public/images/products/` y referencia su ruta pública (`/images/products/mi-producto.webp`).
3. Ejecuta el seed.

```ts
{
	slug: 'lampara-ipl-600k',
	name: 'Lámpara IPL 600.000 disparos',
	categorySlug: 'lamparas',
	description: 'Lámpara de recambio IPL de 600.000 disparos para equipos de depilación.',
	model: 'IPL-600K',
	sku: 'QT-LAM-IPL600',
	price: null,
	availability: 'consultar' as const,
	featured: false,
	sortOrder: 9,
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

### Cambiar categorías o servicios

- Categorías: edita `categoriesSeed` en `packages/db/src/seed.ts`.
- Servicios: edita `servicesSeed` en `packages/db/src/seed.ts`.

Después ejecuta `npm run db:seed`.

## 4. Consultar y editar con Drizzle Studio

Drizzle Studio es una interfaz visual para ver y editar las tablas de la base de datos local.

```sh
npm run db:studio
```

Normalmente abre la interfaz en el navegador (`https://local.drizzle.studio`). Desde ahí puedes seleccionar las tablas `products`, `categories`, `product_images` y `services`, filtrar filas y editar sus valores.

Usos recomendados:

- Consultar rápidamente qué hay guardado.
- Probar un cambio puntual sin tocar el seed.
- Borrar un producto que hayas quitado del seed: basta con eliminar la fila de `products`; sus imágenes se borran en cascada por la clave foránea `product_id`.

> Recuerda: si luego ejecutas `npm run db:seed`, los cambios hechos en Studio sobre productos, categorías o servicios presentes en el seed se sobrescribirán.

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

Listar productos:

```sql
select id, slug, name, category_id, model, sku, availability, featured, sort_order
from products
order by sort_order, name;
```

Ver las imágenes de un producto:

```sql
select pi.id, pi.product_id, pi.url, pi.alt, pi.sort_order
from product_images pi
join products p on p.id = pi.product_id
where p.slug = 'lampara-ipl-400k'
order by pi.sort_order, pi.id;
```

Actualizar un producto:

```sql
update products
set availability = 'bajo-pedido',
    updated_at = now()
where slug = 'lampara-ipl-400k';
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

Los cambios en la base de datos se ven al recargar la página: la API consulta la base de datos en cada petición y el frontend pide `/api/products` o `/api/products/{slug}`.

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
```

Y abre:

```text
http://localhost:4321/productos
```

No hace falta reconstruir la web al cambiar datos. Solo necesitas reconstruir/reiniciar la API y los paquetes si cambias código del esquema, el repositorio o los paquetes compartidos:

```sh
npm run build:packages
```

## 7. Cambios de esquema (resumen)

Si en lugar de modificar datos necesitas añadir o quitar columnas o tablas:

1. Edita `packages/db/src/schema.ts`.
2. Genera la migración: `npm run db:generate`.
3. Aplícala en local: `npm run db:migrate`.
4. Añade la migración equivalente en `migrations/` para Amplify.
5. Actualiza `packages/shared/src/index.ts` y `apps/api/src/repositories/drizzle-catalog.ts`.
6. Compila y aplica el seed: `npm run build:packages && npm run db:seed`.

El detalle completo está en `docs/guia-productos.md`.

## 8. Datos de producción (Amplify)

El entorno desplegado no usa el seed de TypeScript, sino `packages/db/seed.sql`.

Para actualizar datos en producción:

1. Edita `packages/db/seed.sql` (productos, imágenes, servicios).
2. Si hay cambios de esquema, añade la migración en `migrations/`.
3. Despliega y ejecuta el seed de Amplify:

```sh
aws amplifygen3 deploy --app qtech-es -e production --region us-east-1 --profile qtech-es
aws amplifygen3 backend seed --file packages/db/seed.sql --env production --region us-east-1 --profile qtech-es
```

Las imágenes nuevas deben estar en `public/images/products/` para que se incluyan en el despliegue estático.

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
```
