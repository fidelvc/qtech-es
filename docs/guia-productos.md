# Guía: ampliar productos desde Drizzle hasta React

Esta guía recorre todo el flujo del proyecto:

```text
packages/db/src/schema.ts          → esquema y migración
packages/shared/src/index.ts       → contrato Zod y tipos
apps/api/src/repositories/         → consulta y mapeo del producto
packages/db/src/seed.ts            → datos locales
packages/db/seed.sql               → datos para producción
src/components/                    → listado y detalle en React
```

> Criterio propuesto: reutilizar `sku` como **Referencia** y añadir `model` como **Modelo**. Las imágenes ya existen en `product_images`; solo hay que cargarlas y mostrarlas.

---

## 1. Modificar el esquema de Drizzle

Edita `packages/db/src/schema.ts` y añade `model` a la tabla `products`:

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
		index('products_name_idx').on(table.name),
	],
);
```

No hace falta tocar `productImages`: ya tiene `url`, `alt` y `sortOrder`, y se relaciona con el producto mediante `productId`.

### Generar y aplicar la migración local

Desde la raíz:

```sh
npm run db:generate
npm run db:migrate
```

`db:generate` crea un SQL nuevo dentro de `packages/db/drizzle/`. Revísalo antes de aplicarlo; debe contener algo equivalente a:

```sql
ALTER TABLE "products" ADD COLUMN "model" varchar(120);
```

### Migración para el entorno desplegado en Amplify

El backend gestionado usa las migraciones de la carpeta raíz `migrations/`. Crea un archivo nuevo con nombre tipo:

```text
migrations/YYYYMMDDHHMMSS_add_product_model.sql
```

Con este contenido:

```sql
alter table public.products
	add column if not exists model varchar(120);
```

No modifiques la migración inicial ya existente.

---

## 2. Actualizar el schema compartido de Zod

Edita `packages/shared/src/index.ts` y añade `model` a `productSchema`:

```ts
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
	images: z.array(productImageSchema),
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

En `mapProduct`:

```ts
function mapProduct(
	product: ProductRow,
	category: CategoryRow | null,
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
		images: images.map((image) => ({
			id: image.id,
			url: image.url,
			alt: image.alt,
			sortOrder: image.sortOrder,
		})),
	};
}
```

### Permitir buscar por modelo

En `listProducts`, amplía la condición de búsqueda:

```ts
const searchCondition = or(
	ilike(products.name, term),
	ilike(products.description, term),
	ilike(products.sku, term),
	ilike(products.model, term),
);
```

No hace falta crear rutas nuevas: `GET /api/products/{slug}` ya devuelve el producto completo con categoría e imágenes.

### Actualizar el test

En `apps/api/test/app.test.ts`, añade el campo al `sampleProduct`:

```ts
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
	images: [],
};
```

---

## 4. Cargar imágenes y datos de ejemplo

### Guardar las imágenes

Coloca las imágenes en:

```text
public/images/products/
```

Por ejemplo:

```text
public/images/products/lampara-ipl-400k.webp
public/images/products/manipulo-ipl.webp
```

En la base de datos guarda la ruta pública, por ejemplo `/images/products/lampara-ipl-400k.webp`. Esa ruta funciona igual en local y en producción porque `public/` se sirve junto con la web.

Usa formatos ligeros (WebP o JPG), tamaño uniforme y un texto `alt` descriptivo. Si un producto no tiene imagen, el frontend mostrará un placeholder.

### Seed local: `packages/db/src/seed.ts`

Añade `model` e `images` a cada producto:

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
			url: '/images/products/lampara-ipl-400k.webp',
			alt: 'Lámpara IPL 400.000 disparos',
		},
	],
},
```

Y actualiza el `insert` y el `onConflictDoUpdate` para incluir el modelo:

```ts
await tx
	.insert(products)
	.values({
		slug: product.slug,
		name: product.name,
		categoryId,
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

La parte que borra e inserta `productImages` ya existe; seguirá funcionando.

Aplica el seed:

```sh
npm run db:seed
```

Valores de `availability` permitidos: `disponible`, `bajo-pedido`, `consultar`, `agotado`.

### Seed de producción: `packages/db/seed.sql`

Actualiza también este archivo para que el entorno desplegado tenga los mismos datos.

1. Añade `model` a la lista de columnas del `insert into public.products`.
2. Añade el valor de `model` en cada fila de `values`.
3. Añade `model` a la lista de columnas del alias `as v(...)`.
4. Añade `model = excluded.model` en el `on conflict (slug) do update set`.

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
		('lampara-ipl-400k', '/images/products/lampara-ipl-400k.webp', 'Lámpara IPL 400.000 disparos', 0),
		('lampara-shr-300k', '/images/products/lampara-shr-300k.webp', 'Lámpara SHR 300.000 disparos', 0)
) as v(slug, url, alt, sort_order) on v.slug = p.slug;
```

Amplía la lista de `slug` del `delete` y del `insert` con todos los productos cuyas imágenes quieras recargar.

---

## 5. Actualizar el listado de productos en React

Archivo: `src/components/ProductFilter.tsx`.

### Ampliar los tipos de la API

Añade el tipo de imagen y los campos que faltan en `ApiProduct`:

```ts
interface ApiProductImage {
	id: number;
	url: string;
	alt: string;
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
	images: ApiProductImage[];
}
```

### Cambiar la tarjeta

Sustituye el `map` actual de productos por una tarjeta con imagen, título, descripción y enlace al detalle:

```tsx
{filteredProducts.map((product) => {
	const cover = product.images[0];

	return (
		<li key={product.id} className="product-card">
			<a
				className="product-card__link"
				href={`/productos/detalle?slug=${encodeURIComponent(product.slug)}`}
			>
				<div className="product-card__media">
					{cover ? (
						<img src={cover.url} alt={cover.alt || product.name} loading="lazy" />
					) : (
						<span className="product-card__placeholder">Sin imagen</span>
					)}
				</div>

				<div className="product-card__body">
					<p className="product-card__category">
						{product.category?.name ?? 'Sin categoría'}
					</p>
					<h3>{product.name}</h3>
					<p>{product.description}</p>
					<p className="product-card__meta">
						{product.sku && <span>Ref. {product.sku}</span>}
						<span>{availabilityLabels[product.availability] ?? product.availability}</span>
					</p>
				</div>
			</a>
		</li>
	);
})}
```

### Ajustar los estilos: `src/components/ProductFilter.css`

La tarjeta ya no debe tener padding propio, sino que el padding pasa al cuerpo. Añade o adapta:

```css
.product-card {
	display: block;
	padding: 0;
	overflow: hidden;
	border: 1px solid var(--color-border);
	border-radius: var(--radius);
	background: var(--color-surface);
	box-shadow: var(--shadow-soft);
	transition:
		transform 0.18s ease,
		box-shadow 0.18s ease,
		border-color 0.18s ease;
}

.product-card__link {
	display: grid;
	height: 100%;
	grid-template-rows: auto 1fr;
	color: inherit;
	text-decoration: none;
}

.product-card__media {
	display: grid;
	place-items: center;
	aspect-ratio: 4 / 3;
	overflow: hidden;
	background: var(--color-primary-soft);
}

.product-card__media img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	transition: transform 0.25s ease;
}

.product-card:hover .product-card__media img {
	transform: scale(1.03);
}

.product-card__placeholder {
	font-size: 0.9rem;
	color: var(--color-muted);
}

.product-card__body {
	display: grid;
	gap: 0.5rem;
	align-content: start;
	padding: 1.5rem;
}
```

Asegúrate de actualizar el selector de descripción, que antes apuntaba a hijos directos de `.product-card`:

```css
.product-card__body > p:not(.product-card__category):not(.product-card__meta) {
	color: var(--color-muted);
	font-size: 0.95rem;
}
```

---

## 6. Crear la página de detalle

La web es estática, así que una ruta dinámica `/productos/[slug]` no se genera automáticamente para productos que no existían en el build. La opción más sencilla y coherente con el catálogo actual es:

```text
/productos/detalle?slug=lampara-ipl-400k
```

### Página Astro

Crea `src/pages/productos/detalle.astro`:

```astro
---
import Layout from '../../layouts/Layout.astro';
import ProductDetail from '../../components/ProductDetail';
---

<Layout
	title="Detalle de producto | Qtech"
	description="Consulta los detalles, la referencia y la disponibilidad de nuestros productos y recambios."
>
	<header class="page-header">
		<div class="container">
			<p class="page-header__eyebrow">Producto</p>
			<h1 class="page-header__title">Ficha del producto</h1>
		</div>
	</header>

	<section class="section">
		<div class="container">
			<ProductDetail client:load />
		</div>
	</section>
</Layout>
```

### Componente React

Crea `src/components/ProductDetail.tsx`:

```tsx
import { useEffect, useState } from 'react';
import './ProductDetail.css';

interface ApiCategory {
	id: number;
	slug: string;
	name: string;
}

interface ApiProductImage {
	id: number;
	url: string;
	alt: string;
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
	images: ApiProductImage[];
}

const availabilityLabels: Record<string, string> = {
	disponible: 'Disponible',
	'bajo-pedido': 'Bajo pedido',
	consultar: 'Consultar disponibilidad',
	agotado: 'Agotado',
};

export default function ProductDetail() {
	const [product, setProduct] = useState<ApiProduct | null>(null);
	const [selectedImage, setSelectedImage] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		const slug = new URLSearchParams(window.location.search).get('slug')?.trim() ?? '';

		if (!slug) {
			setError('No se ha indicado ningún producto.');
			setLoading(false);
			return;
		}

		let cancelled = false;

		async function loadProduct() {
			try {
				const response = await fetch(`/api/products/${encodeURIComponent(slug)}`);

				if (response.status === 404) {
					if (!cancelled) setError('Producto no encontrado.');
					return;
				}

				if (!response.ok) {
					throw new Error(`HTTP ${response.status}`);
				}

				const data = (await response.json()) as ApiProduct;
				if (!cancelled) {
					setProduct(data);
					setSelectedImage(0);
				}
			} catch {
				if (!cancelled) {
					setError('No se pudo cargar el producto. Inténtalo de nuevo en unos instantes.');
				}
			} finally {
				if (!cancelled) setLoading(false);
			}
		}

		void loadProduct();

		return () => {
			cancelled = true;
		};
	}, []);

	if (loading) {
		return (
			<p className="product-detail__status" role="status">
				Cargando producto...
			</p>
		);
	}

	if (error || !product) {
		return (
			<div className="product-detail__status product-detail__status--error" role="alert">
				<p>{error || 'Producto no encontrado.'}</p>
				<a className="btn btn--primary" href="/productos">
					Volver a productos
				</a>
			</div>
		);
	}

	const image = product.images[selectedImage] ?? product.images[0];

	return (
		<article className="product-detail">
			<a className="product-detail__back" href="/productos">
				← Volver a productos
			</a>

			<div className="product-detail__layout">
				<div className="product-detail__media">
					<div className="product-detail__main-image">
						{image ? (
							<img src={image.url} alt={image.alt || product.name} />
						) : (
							<span>Sin imagen</span>
						)}
					</div>

					{product.images.length > 1 && (
						<div className="product-detail__thumbs">
							{product.images.map((item, index) => (
								<button
									key={item.id}
									type="button"
									className={index === selectedImage ? 'is-active' : ''}
									onClick={() => setSelectedImage(index)}
									aria-label={`Ver imagen ${index + 1}`}
								>
									<img src={item.url} alt={item.alt || product.name} />
								</button>
							))}
						</div>
					)}
				</div>

				<div className="product-detail__content">
					<p className="product-detail__category">
						{product.category?.name ?? 'Sin categoría'}
					</p>
					<h1>{product.name}</h1>
					<p className="product-detail__description">{product.description}</p>

					<dl className="product-detail__facts">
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

					<a className="btn btn--primary" href="/contacto">
						Consultar disponibilidad
					</a>
				</div>
			</div>
		</article>
	);
}
```

### Estilos del detalle

Crea `src/components/ProductDetail.css` reutilizando las variables de `src/styles/global.css`:

```css
.product-detail {
	display: grid;
	gap: 1.5rem;
}

.product-detail__back {
	justify-self: start;
	color: var(--color-primary);
	font-weight: 600;
	text-decoration: none;
}

.product-detail__back:hover {
	color: var(--color-primary-strong);
}

.product-detail__layout {
	display: grid;
	gap: 2rem;
	grid-template-columns: minmax(0, 1fr);
}

.product-detail__media {
	display: grid;
	gap: 0.75rem;
}

.product-detail__main-image {
	display: grid;
	place-items: center;
	aspect-ratio: 4 / 3;
	overflow: hidden;
	border: 1px solid var(--color-border);
	border-radius: var(--radius);
	background: var(--color-primary-soft);
	color: var(--color-muted);
}

.product-detail__main-image img {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.product-detail__thumbs {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
}

.product-detail__thumbs button {
	width: 5rem;
	aspect-ratio: 1;
	padding: 0;
	overflow: hidden;
	border: 2px solid transparent;
	border-radius: var(--radius-sm);
	background: var(--color-primary-soft);
	cursor: pointer;
}

.product-detail__thumbs button.is-active {
	border-color: var(--color-primary);
}

.product-detail__thumbs img {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.product-detail__content {
	display: grid;
	gap: 1rem;
	align-content: start;
	justify-items: start;
}

.product-detail__content h1 {
	font-size: clamp(1.8rem, 4vw, 2.6rem);
}

.product-detail__category {
	font-size: 0.78rem;
	font-weight: 700;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--color-primary);
}

.product-detail__description {
	color: var(--color-muted);
	font-size: 1.05rem;
}

.product-detail__facts {
	display: grid;
	gap: 0.6rem;
	width: 100%;
	margin: 0.5rem 0;
	padding: 1.25rem;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	background: var(--color-surface);
}

.product-detail__facts div {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 0.5rem;
	padding-bottom: 0.6rem;
	border-bottom: 1px solid var(--color-border);
}

.product-detail__facts div:last-child {
	padding-bottom: 0;
	border-bottom: 0;
}

.product-detail__facts dt {
	font-weight: 600;
	color: var(--color-muted);
}

.product-detail__facts dd {
	margin: 0;
	font-weight: 600;
	color: var(--color-accent);
}

.product-detail__status {
	padding: 1.75rem;
	border: 1px dashed var(--color-border);
	border-radius: var(--radius);
	color: var(--color-muted);
	text-align: center;
}

.product-detail__status--error {
	display: grid;
	gap: 0.85rem;
	justify-items: center;
	border-color: #fecaca;
	background: #fef2f2;
	color: #b91c1c;
}

@media (min-width: 900px) {
	.product-detail__layout {
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		align-items: start;
		gap: 3rem;
	}
}
```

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

1. `GET http://localhost:3001/api/products` devuelve `model` e `images`.
2. `GET http://localhost:3001/api/products/lampara-ipl-400k` devuelve el detalle completo.
3. `/productos` muestra tarjetas con imagen, título y descripción.
4. Al pulsar una tarjeta se abre `/productos/detalle?slug=...` con modelo, referencia, disponibilidad, categoría y descripción.
5. Un slug inexistente muestra “Producto no encontrado”.
6. Un producto sin imágenes muestra el placeholder.
7. `npm run build` termina sin errores.

---

## 8. Commit y despliegue

Según las normas del repositorio, haz un commit por cambio relevante. Para desplegar, recuerda mantener sincronizados:

- `packages/db/drizzle/` para migraciones locales.
- `migrations/` para el backend gestionado de Amplify.
- `packages/db/seed.sql` para los datos de producción.
- `public/images/products/` para las imágenes estáticas.

Después del despliegue, ejecuta el seed de producción y empuja el commit al remoto:

```sh
aws amplifygen3 deploy --app qtech-es -e production --region us-east-1 --profile qtech-es
aws amplifygen3 backend seed --file packages/db/seed.sql --env production --region us-east-1 --profile qtech-es
git push
```
