# Guía: ampliar productos desde Drizzle hasta React

Esta guía recorre todo el flujo del proyecto para productos y recambios:

```text
packages/db/src/schema.ts              → esquema y relaciones
packages/db/drizzle/ + migrations/     → migraciones local y Amplify
packages/shared/src/index.ts           → contrato Zod y tipos
apps/api/src/repositories/             → consulta y mapeo del producto
apps/api/src/app.ts                    → rutas OpenAPI
packages/db/src/seed.ts                → datos locales
packages/db/seed.sql                   → datos para producción
src/components/                        → listado y detalle en React
```

> Estado actual del modelo: `products` ya incluye `model`, `sku`, `device_type_id` (relación con `device_types`) e imágenes en `product_images`. El catálogo de `/productos` se organiza primero por **tecnología** (`deviceTypeSlug`) y después por categoría, búsqueda y tarjetas de producto. Los servicios viven en `services` con `service_type` y `device_type_id`, y las soluciones en `solutions` con imagen y `device_type_id`.

---

## 1. Modificar el esquema de Drizzle

Edita `packages/db/src/schema.ts`. La tabla `products` actual es:

```ts
export const products = pgTable(
	'products',
	{
		id: serial('id').primaryKey(),
		slug: varchar('slug', { length: 160 }).notNull().unique(),
		name: varchar('name', { length: 200 }).notNull(),
		categoryId: integer('category_id').references(() => categories.id, {
			onDelete: 'set null',
		}),
		deviceTypeId: integer('device_type_id').references(() => deviceTypes.id, {
			onDelete: 'set null',
		}),
		description: text('description').notNull(),
		model: varchar('model', { length: 120 }),
		sku: varchar('sku', { length: 80 }).unique(),
		price: numeric('price', { precision: 10, scale: 2 }),
		availability: varchar('availability', { length: 40 }).notNull().default('consultar'),
		featured: boolean('featured').notNull().default(false),
		sortOrder: integer('sort_order').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => [
		index('products_category_id_idx').on(table.categoryId),
		index('products_device_type_id_idx').on(table.deviceTypeId),
		index('products_name_idx').on(table.name),
	],
);
```

`deviceTypes` ya existe y es la tabla que alimenta el selector de tecnología de `/productos` y `/servicios`:

```ts
export const deviceTypes = pgTable('device_types', {
	id: serial('id').primaryKey(),
	slug: varchar('slug', { length: 120 }).notNull().unique(),
	name: varchar('name', { length: 160 }).notNull(),
	description: text('description').notNull().default(''),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
```

No hace falta tocar `productImages`: ya tiene `url`, `alt` y `sortOrder`, y se relaciona con el producto mediante `productId`.

### Generar y aplicar la migración local

Si añades un campo nuevo (por ejemplo `warranty_months`), sigue este flujo desde la raíz:

```sh
npm run db:generate
npm run db:migrate
```

`db:generate` crea un SQL nuevo dentro de `packages/db/drizzle/`. Revísalo antes de aplicarlo; debe contener algo equivalente a:

```sql
ALTER TABLE "products" ADD COLUMN "warranty_months" integer;
```

### Migración para el entorno desplegado en Amplify

El backend gestionado usa las migraciones de la carpeta raíz `migrations/`. Crea un archivo nuevo con nombre tipo:

```text
migrations/YYYYMMDDHHMMSS_add_product_warranty_months.sql
```

Con este contenido:

```sql
alter table public.products
	add column if not exists warranty_months integer;
```

No modifiques las migraciones ya existentes. Las migraciones actuales del proyecto están en:

- `packages/db/drizzle/` para Drizzle local.
- `migrations/` para Amplify (`init_catalog`, `add_product_model`, `add_device_types_and_solutions`, `add_solution_images`, `add_product_device_type`).

---

## 2. Actualizar el schema compartido de Zod

Edita `packages/shared/src/index.ts`. `productSchema` ya incluye `deviceType` y `productListQuerySchema` permite filtrar por `deviceType`:

```ts
export const deviceTypeSchema = z.object({
	id: z.number().int().positive(),
	slug: z.string().min(1),
	name: z.string().min(1),
	description: z.string(),
	sortOrder: z.number().int(),
});

export const productSchema = z.object({
	id: z.number().int().positive(),
	slug: z.string().min(1),
	name: z.string().min(1),
	description: z.string().min(1),
	model: z.string().nullable(),
	sku: z.string().nullable(),
	price: z.string().nullable(),
	availability: productAvailabilitySchema,
	featured: z.boolean(),
	sortOrder: z.number().int(),
	category: categorySchema.nullable(),
	deviceType: deviceTypeSchema.nullable(),
	images: z.array(productImageSchema),
});

export const productListQuerySchema = z.object({
	search: z.string().trim().min(1).max(120).optional(),
	category: z.string().trim().min(1).max(120).optional(),
	deviceType: z.string().trim().min(1).max(120).optional(),
	featured: z.enum(['true', 'false']).optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
});
```

El tipo `Product` se deduce automáticamente, así que no hay que declararlo a mano.

Los paquetes `@qtech/shared` y `@qtech/db` se consumen desde su carpeta `dist/`. Cada vez que cambies su código, recompílalos:

```sh
npm run build:packages
```

`npm run api:dev` también los compila al arrancar, pero si ejecutas tests o el servidor por separado, acuérdate de este paso.

---

## 3. Actualizar el repositorio de la API

Edita `apps/api/src/repositories/drizzle-catalog.ts`.

### Mapear el nuevo campo

`mapProduct` recibe la categoría, el tipo de equipo y las imágenes, y devuelve `deviceType` en la respuesta:

```ts
function mapProduct(
	product: ProductRow,
	category: CategoryRow | null,
	deviceType: DeviceTypeRow | null,
	images: ProductImageRow[],
): Product {
	return {
		id: product.id,
		slug: product.slug,
		name: product.name,
		description: product.description,
		model: product.model,
		sku: product.sku,
		price: product.price,
		availability: mapAvailability(product.availability),
		featured: product.featured,
		sortOrder: product.sortOrder,
		category: category ? { id: category.id, slug: category.slug, name: category.name } : null,
		deviceType: deviceType ? mapDeviceType(deviceType) : null,
		images: images.map((image) => ({
			id: image.id,
			url: image.url,
			alt: image.alt,
			sortOrder: image.sortOrder,
		})),
	};
}
```

### Filtrar por tecnología y buscar por modelo

En `listProducts`, las consultas hacen `leftJoin` con `categories` y `deviceTypes` y aplican los filtros de categoría, tecnología, destacados y búsqueda:

```ts
if (query.category) {
	filters.push(eq(categories.slug, query.category));
}

if (query.deviceType) {
	filters.push(eq(deviceTypes.slug, query.deviceType));
}

if (query.featured) {
	filters.push(eq(products.featured, query.featured === 'true'));
}

if (query.search) {
	const term = `%${escapeLike(query.search)}%`;
	const searchCondition = or(
		ilike(products.name, term),
		ilike(products.description, term),
		ilike(products.sku, term),
		ilike(products.model, term),
	);
	if (searchCondition) {
		filters.push(searchCondition);
	}
}
```

No hace falta crear rutas nuevas: `GET /api/products/{slug}` ya devuelve el producto completo con categoría, tecnología e imágenes, y `GET /api/device-types` devuelve el listado de tecnologías para los selectores de React.

### Actualizar los tests

En `apps/api/test/app.test.ts`, el producto de ejemplo incluye `deviceType`. Añade el campo o la tecnología si amplías el schema:

```ts
const sampleDeviceType: DeviceType = {
	id: 1,
	slug: 'ipl',
	name: 'IPL',
	description: 'Equipos de luz pulsada intensa.',
	sortOrder: 1,
};

const sampleProduct: Product = {
	id: 1,
	slug: 'recambios-de-manipulos',
	name: 'Recambios de manípulos',
	description: 'Piezas y manípulos de reposición para equipos de aparatología estética.',
	model: 'REC-001',
	sku: 'QT-REC-001',
	price: null,
	availability: 'consultar',
	featured: true,
	sortOrder: 1,
	category: { id: 1, slug: 'recambios', name: 'Recambios' },
	deviceType: sampleDeviceType,
	images: [],
};
```

Los tests actuales comprueban que `GET /api/products?deviceType=ipl` filtra por tecnología y que la respuesta incluye `deviceType`. Mantenlos al día si cambias el contrato.

---

## 4. Cargar imágenes y datos de ejemplo

### Guardar las imágenes

Coloca las imágenes de producto en:

```text
public/images/products/
```

Y las de soluciones en:

```text
public/images/solutions/
```

Por ejemplo:

```text
public/images/products/lampara-ipl-400k.svg
public/images/solutions/solucion-ipl-potencia-irregular.svg
```

En la base de datos guarda la ruta pública, por ejemplo `/images/products/lampara-ipl-400k.svg`. Esa ruta funciona igual en local y en producción porque `public/` se sirve junto con la web.

Usa formatos ligeros (SVG, WebP o JPG), tamaño uniforme y un texto `alt` descriptivo. Si un producto no tiene imagen, el frontend mostrará un placeholder.

### Seed local: `packages/db/src/seed.ts`

Añade `deviceTypeSlug` e `images` a cada producto. El seed resuelve la categoría y la tecnología por `slug`:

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

El bucle de productos del seed inserta y actualiza también `deviceTypeId`:

```ts
const categoryId = categoryIdBySlug.get(product.categorySlug) ?? null;
const deviceTypeId = deviceTypeIdBySlug.get(product.deviceTypeSlug) ?? null;
const [saved] = await tx
	.insert(products)
	.values({
		slug: product.slug,
		name: product.name,
		categoryId,
		deviceTypeId,
		description: product.description,
		model: product.model,
		sku: product.sku,
		price: product.price,
		availability: product.availability,
		featured: product.featured,
		sortOrder: product.sortOrder,
	})
	.onConflictDoUpdate({
		target: products.slug,
		set: {
			name: product.name,
			categoryId,
			deviceTypeId,
			description: product.description,
			model: product.model,
			sku: product.sku,
			price: product.price,
			availability: product.availability,
			featured: product.featured,
			sortOrder: product.sortOrder,
			updatedAt: new Date(),
		},
	})
	.returning();
```

El seed también hace upsert de `deviceTypesSeed`, `servicesSeed` (con `serviceType` y `deviceTypeSlug`) y `solutionsSeed` (con `imageUrl`, `imageAlt`, `deviceTypeSlug` y `publishedAt`). Si añades una tecnología nueva, añádela a `deviceTypesSeed` antes de usarla en productos, servicios o soluciones.

Aplica el seed:

```sh
npm run db:seed
```

Valores de `availability` permitidos: `disponible`, `bajo-pedido`, `consultar`, `agotado`.

Valores de `serviceType` permitidos: `revision`, `mantenimiento`, `solucion`.

### Seed de producción: `packages/db/seed.sql`

Actualiza también este archivo para que el entorno desplegado tenga los mismos datos.

1. Inserta o actualiza primero los `device_types` y las `categories`.
2. En `insert into public.products`, incluye `device_type_id` en la lista de columnas.
3. En cada fila de `values`, incluye el slug de la tecnología; la inserción lo resuelve con un `join`/`left join` contra `device_types`.
4. Añade `device_type_id = excluded.device_type_id` en el `on conflict (slug) do update set`.
5. Recarga las imágenes borrando y reinsertando por `product_id`.

Ejemplo de la parte del producto:

```sql
insert into public.products (
	slug,
	name,
	category_id,
	device_type_id,
	description,
	model,
	sku,
	price,
	availability,
	featured,
	sort_order
)
select
	v.slug,
	v.name,
	c.id,
	dt.id,
	v.description,
	v.model,
	v.sku,
	v.price,
	v.availability,
	v.featured,
	v.sort_order
from (
	values
		(
			'lampara-ipl-400k',
			'Lámpara IPL 400.000 disparos',
			'lamparas',
			'ipl',
			'Lámpara de recambio IPL de 400.000 disparos compatible con equipos de depilación IPL.',
			'IPL-400K',
			'QT-LAM-IPL400',
			null::numeric,
			'disponible',
			true,
			1
		)
) as v(slug, name, category_slug, device_type_slug, description, model, sku, price, availability, featured, sort_order)
join public.categories c on c.slug = v.category_slug
left join public.device_types dt on dt.slug = v.device_type_slug
on conflict (slug) do update
set name = excluded.name,
	category_id = excluded.category_id,
	device_type_id = excluded.device_type_id,
	description = excluded.description,
	model = excluded.model,
	sku = excluded.sku,
	price = excluded.price,
	availability = excluded.availability,
	featured = excluded.featured,
	sort_order = excluded.sort_order,
	updated_at = now();
```

Después, inserta las imágenes de forma idempotente. Por ejemplo:

```sql
delete from public.product_images
where product_id in (
	select id from public.products
	where slug in ('lampara-ipl-400k', 'lampara-shr-300k')
);

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, v.url, v.alt, v.sort_order
from public.products p
join (
	values
		('lampara-ipl-400k', '/images/products/lampara-ipl-400k.svg', 'Lámpara IPL 400.000 disparos', 0),
		('lampara-shr-300k', '/images/products/lampara-shr-300k.svg', 'Lámpara SHR 300.000 disparos', 0)
) as v(slug, url, alt, sort_order) on v.slug = p.slug;
```

Amplía la lista de `slug` del `delete` y del `insert` con todos los productos cuyas imágenes quieras recargar.

Para servicios y soluciones, `seed.sql` inserta `service_type`, `device_type_id` y los campos de imagen de solución (`image_url`, `image_alt`). Sigue el mismo patrón de `join` con `device_types` y `on conflict (slug) do update`.

---

## 5. Actualizar el listado de productos en React

Archivo: `src/components/ProductFilter.tsx`.

### Tipos de la API

El componente usa `ApiDeviceType` y `deviceType` en `ApiProduct`:

```ts
interface ApiDeviceType {
	id: number;
	slug: string;
	name: string;
	description: string;
	sortOrder: number;
}

interface ApiProduct {
	id: number;
	slug: string;
	name: string;
	description: string;
	model: string | null;
	sku: string | null;
	price: string | null;
	availability: string;
	featured: boolean;
	sortOrder: number;
	category: ApiCategory | null;
	deviceType: ApiDeviceType | null;
	images: ApiProductImage[];
}
```

### Carga de datos y filtro por tecnología

Al montar el componente se piden en paralelo los productos y las tecnologías. La URL admite `?tecnologia=<slug>` para preseleccionar una tecnología:

```ts
const [productsResponse, deviceTypesResponse] = await Promise.all([
	fetch('/api/products?limit=100'),
	fetch('/api/device-types'),
]);
```

El filtrado se hace en cliente en dos pasos:

1. `activeDevice` determina la tecnología seleccionada.
2. `techProducts` filtra los productos por `product.deviceType?.slug === activeDevice.slug`.
3. `categories` se construye con las categorías presentes en esa tecnología.
4. `filteredProducts` aplica la búsqueda por nombre, descripción, modelo o referencia y la categoría seleccionada.

Al pulsar una tarjeta de tecnología se actualiza `?tecnologia=` en la URL con `window.history.replaceState`.

### Tarjeta de producto

El listado mantiene la tarjeta con imagen, categoría, título, descripción, referencia y disponibilidad:

```tsx
{filteredProducts.map((product) => {
	const cover = product.images[0];

	return (
		<li key={product.id} className="card card--interactive product-card">
			<a
				className="product-card__link"
				href={`/productos/detalle?slug=${encodeURIComponent(product.slug)}`}
			>
				<div className="product-card__media">
					{cover ? (
						<img
							src={cover.url}
							alt={cover.alt || product.name}
							loading="lazy"
						/>
					) : (
						<span className="product-card__placeholder">Sin imagen</span>
					)}
				</div>

				<p className="eyebrow product-card__category">
					{product.category?.name ?? 'Sin categoría'}
				</p>
				<h3>{product.name}</h3>
				<p className="product-card__description">{product.description}</p>
				<p className="product-card__meta">
					{product.sku && <span>Ref. {product.sku}</span>}
					<span>
						{availabilityLabels[product.availability] ?? product.availability}
					</span>
				</p>
			</a>
		</li>
	);
})}
```

### Estilos: `src/components/ProductFilter.css`

Los estilos ya están definidos en ese archivo. Las clases principales son:

- `product-filter`, `product-filter__step`, `product-filter__tech-grid`, `product-filter__tech-card` para el selector de tecnología.
- `product-filter__panel`, `product-filter__controls`, `product-filter__categories` para el panel de la tecnología activa.
- `product-filter__grid`, `product-card`, `product-card__link`, `product-card__media`, `product-card__category`, `product-card__description` y `product-card__meta` para las tarjetas.

Si añades un campo nuevo a la tarjeta, reutiliza las clases existentes o añade una nueva en `ProductFilter.css` sin romper los estilos de `card`/`card--interactive` de `src/styles/global.css`.

---

## 6. Detalle del producto

La web es estática, así que la ruta es:

```text
/productos/detalle?slug=lampara-ipl-400k
```

### Página Astro

`src/pages/productos/detalle.astro` monta el componente React:

```astro
---
import Layout from '../../layouts/Layout.astro';
import ProductDetail from '../../components/ProductDetail';
---

<Layout
	title="Detalle de producto | Qtech"
	description="Consulta los detalles, la referencia, el modelo y la disponibilidad de nuestros productos y recambios."
>
	<section class="section">
		<div class="container">
			<ProductDetail client:load />
		</div>
	</section>
</Layout>
```

### Componente React

`src/components/ProductDetail.tsx` carga el producto con el `slug` de la query, actualiza el título del documento y muestra la tecnología, el modelo, la referencia, la disponibilidad y el precio:

```tsx
const data = (await response.json()) as ApiProduct;
if (!cancelled) {
	setProduct(data);
	setSelectedImage(0);
	document.title = `${data.name} | Qtech`;
}
```

La ficha incluye la tecnología asociada:

```tsx
<dl className="product-detail__facts">
	{product.deviceType && (
		<div>
			<dt>Tecnología</dt>
			<dd>{product.deviceType.name}</dd>
		</div>
	)}
	{product.model && (
		<div>
			<dt>Modelo</dt>
			<dd>{product.model}</dd>
		</div>
	)}
	{product.sku && (
		<div>
			<dt>Referencia</dt>
			<dd>{product.sku}</dd>
		</div>
	)}
	<div>
		<dt>Disponibilidad</dt>
		<dd>{availabilityLabels[product.availability] ?? product.availability}</dd>
	</div>
	{product.price && (
		<div>
			<dt>Precio</dt>
			<dd>{product.price} €</dd>
		</div>
	)}
</dl>
```

### Estilos del detalle

Los estilos están en `src/components/ProductDetail.css` y reutilizan las variables de `src/styles/global.css`. Clases principales:

- `product-detail`, `product-detail__layout`, `product-detail__media`, `product-detail__thumbs`.
- `product-detail__content`, `product-detail__category`, `product-detail__description`.
- `product-detail__facts` para la tabla de datos del producto.
- `status-panel` y `status-panel--error` para estados de carga y error.

Si añades un dato nuevo en la ficha, añade otro `<div>` con `<dt>`/`<dd>` dentro de `product-detail__facts`.

---

## 7. Comprobar el resultado

Ejecuta las comprobaciones de tipos y tests de la API:

```sh
npm run api:typecheck
npm run api:test
```

Arranca la base de datos, la API y la web si no están levantadas:

```sh
npm run db:up
npm run db:migrate
npm run db:seed
npm run api:dev
```

En otra terminal, según las instrucciones del proyecto:

```sh
astro dev --background
astro dev status
```

Prueba:

1. `GET http://localhost:3001/api/products?deviceType=ipl` filtra por tecnología y devuelve `deviceType` e `images`.
2. `GET http://localhost:3001/api/products/lampara-ipl-400k` devuelve el detalle completo con modelo, categoría, tecnología e imágenes.
3. `GET http://localhost:3001/api/device-types` devuelve las tecnologías ordenadas.
4. `/productos` muestra el paso 1 con las tarjetas de tecnología y el paso 2 con los productos de la tecnología activa.
5. `/productos?tecnologia=ipl` preselecciona IPL.
6. Al pulsar una tarjeta se abre `/productos/detalle?slug=...` con tecnología, modelo, referencia, disponibilidad, categoría y descripción.
7. Un slug inexistente muestra “Producto no encontrado”.
8. Un producto sin imágenes muestra el placeholder.
9. `npm run build` termina sin errores.

---

## 8. Commit y despliegue

Según las normas del repositorio, haz un commit por cambio relevante. Para desplegar, recuerda mantener sincronizados:

- `packages/db/drizzle/` para migraciones locales.
- `migrations/` para el backend gestionado de Amplify.
- `packages/db/seed.sql` para los datos de producción.
- `public/images/products/` y `public/images/solutions/` para las imágenes estáticas.

Después del despliegue, ejecuta el seed de producción y empuja el commit al remoto:

```sh
aws amplifygen3 deploy --app qtech-es -e production --region eu-west-1 --profile opencodeuser
aws amplifygen3 backend seed --file packages/db/seed.sql --env production --region eu-west-1 --profile opencodeuser
git push
```
