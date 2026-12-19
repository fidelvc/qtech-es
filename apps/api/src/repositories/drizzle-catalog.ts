import {
	and,
	asc,
	count,
	eq,
	ilike,
	inArray,
	or,
	sql,
	type SQL,
} from 'drizzle-orm';
import {
	categories,
	productImages,
	products,
	services,
	type CategoryRow,
	type Database,
	type ProductImageRow,
	type ProductRow,
	type ServiceRow,
} from '@qtech/db';
import type {
	Product,
	ProductAvailability,
	ProductListQuery,
	Service,
	ServiceListQuery,
} from '@qtech/shared';
import type { CatalogRepository, ProductListResult } from './catalog.js';

const availabilityValues: ReadonlySet<string> = new Set([
	'disponible',
	'bajo-pedido',
	'consultar',
	'agotado',
]);

function mapAvailability(value: string): ProductAvailability {
	return availabilityValues.has(value) ? (value as ProductAvailability) : 'consultar';
}

function escapeLike(value: string): string {
	return value.replace(/[\\%_]/g, '\\$&');
}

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

function mapService(service: ServiceRow): Service {
	return {
		id: service.id,
		slug: service.slug,
		title: service.title,
		description: service.description,
		highlights: Array.isArray(service.highlights) ? service.highlights : [],
		featured: service.featured,
		sortOrder: service.sortOrder,
	};
}

export class DrizzleCatalogRepository implements CatalogRepository {
	constructor(private readonly db: Database) {}

	async ping(): Promise<void> {
		await this.db.execute(sql`select 1`);
	}

	async listProducts(query: ProductListQuery): Promise<ProductListResult> {
		const filters: SQL[] = [];

		if (query.category) {
			filters.push(eq(categories.slug, query.category));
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

		const where = filters.length > 0 ? and(...filters) : undefined;
		const offset = (query.page - 1) * query.limit;

		const [rows, totalRows] = await Promise.all([
			this.db
				.select({ product: products, category: categories })
				.from(products)
				.leftJoin(categories, eq(products.categoryId, categories.id))
				.where(where)
				.orderBy(asc(products.sortOrder), asc(products.name))
				.limit(query.limit)
				.offset(offset),
			this.db
				.select({ total: count() })
				.from(products)
				.leftJoin(categories, eq(products.categoryId, categories.id))
				.where(where),
		]);

		const productIds = rows.map((row) => row.product.id);
		const imageRows =
			productIds.length > 0
				? await this.db
						.select()
						.from(productImages)
						.where(inArray(productImages.productId, productIds))
						.orderBy(asc(productImages.sortOrder), asc(productImages.id))
				: [];

		const imagesByProduct = new Map<number, ProductImageRow[]>();
		for (const image of imageRows) {
			const list = imagesByProduct.get(image.productId) ?? [];
			list.push(image);
			imagesByProduct.set(image.productId, list);
		}

		const total = Number(totalRows[0]?.total ?? 0);

		return {
			data: rows.map((row) =>
				mapProduct(row.product, row.category, imagesByProduct.get(row.product.id) ?? []),
			),
			meta: {
				page: query.page,
				limit: query.limit,
				total,
				totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
			},
		};
	}

	async getProductBySlug(slug: string): Promise<Product | null> {
		const rows = await this.db
			.select({ product: products, category: categories })
			.from(products)
			.leftJoin(categories, eq(products.categoryId, categories.id))
			.where(eq(products.slug, slug))
			.limit(1);

		const row = rows[0];
		if (!row) {
			return null;
		}

		const images = await this.db
			.select()
			.from(productImages)
			.where(eq(productImages.productId, row.product.id))
			.orderBy(asc(productImages.sortOrder), asc(productImages.id));

		return mapProduct(row.product, row.category, images);
	}

	async listServices(query: ServiceListQuery): Promise<Service[]> {
		const filters: SQL[] = [];

		if (query.featured) {
			filters.push(eq(services.featured, query.featured === 'true'));
		}

		if (query.search) {
			const term = `%${escapeLike(query.search)}%`;
			const searchCondition = or(
				ilike(services.title, term),
				ilike(services.description, term),
			);
			if (searchCondition) {
				filters.push(searchCondition);
			}
		}

		const where = filters.length > 0 ? and(...filters) : undefined;
		const rows = await this.db
			.select()
			.from(services)
			.where(where)
			.orderBy(asc(services.sortOrder), asc(services.title));

		return rows.map(mapService);
	}

	async getServiceBySlug(slug: string): Promise<Service | null> {
		const rows = await this.db
			.select()
			.from(services)
			.where(eq(services.slug, slug))
			.limit(1);

		const service = rows[0];
		return service ? mapService(service) : null;
	}
}
