import {
	and,
	asc,
	count,
	desc,
	eq,
	ilike,
	inArray,
	or,
	sql,
	type SQL,
} from 'drizzle-orm';
import {
	categories,
	deviceTypes,
	productImages,
	products,
	services,
	solutions,
	type CategoryRow,
	type Database,
	type DeviceTypeRow,
	type ProductImageRow,
	type ProductRow,
	type ServiceRow,
	type SolutionRow,
} from '@qtech/db';
import type {
	DeviceType,
	Product,
	ProductAvailability,
	ProductListQuery,
	Service,
	ServiceListQuery,
	ServiceType,
	Solution,
	SolutionListQuery,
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

const serviceTypes: ReadonlySet<string> = new Set(['revision', 'mantenimiento', 'solucion']);

function mapServiceType(value: string): ServiceType {
	return serviceTypes.has(value) ? (value as ServiceType) : 'revision';
}

function mapDeviceType(deviceType: DeviceTypeRow): DeviceType {
	return {
		id: deviceType.id,
		slug: deviceType.slug,
		name: deviceType.name,
		description: deviceType.description,
		sortOrder: deviceType.sortOrder,
	};
}

function mapService(service: ServiceRow, deviceType: DeviceTypeRow | null): Service {
	return {
		id: service.id,
		slug: service.slug,
		title: service.title,
		description: service.description,
		highlights: Array.isArray(service.highlights) ? service.highlights : [],
		serviceType: mapServiceType(service.serviceType),
		deviceType: deviceType ? mapDeviceType(deviceType) : null,
		featured: service.featured,
		sortOrder: service.sortOrder,
	};
}

function mapSolution(solution: SolutionRow, deviceType: DeviceTypeRow | null): Solution {
	return {
		id: solution.id,
		slug: solution.slug,
		title: solution.title,
		description: solution.description,
		imageUrl: solution.imageUrl,
		imageAlt: solution.imageAlt,
		publishedAt: solution.publishedAt.toISOString(),
		deviceType: deviceType ? mapDeviceType(deviceType) : null,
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

		const where = filters.length > 0 ? and(...filters) : undefined;
		const offset = (query.page - 1) * query.limit;

		const [rows, totalRows] = await Promise.all([
			this.db
				.select({ product: products, category: categories, deviceType: deviceTypes })
				.from(products)
				.leftJoin(categories, eq(products.categoryId, categories.id))
				.leftJoin(deviceTypes, eq(products.deviceTypeId, deviceTypes.id))
				.where(where)
				.orderBy(asc(products.sortOrder), asc(products.name))
				.limit(query.limit)
				.offset(offset),
			this.db
				.select({ total: count() })
				.from(products)
				.leftJoin(categories, eq(products.categoryId, categories.id))
				.leftJoin(deviceTypes, eq(products.deviceTypeId, deviceTypes.id))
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
				mapProduct(
					row.product,
					row.category,
					row.deviceType,
					imagesByProduct.get(row.product.id) ?? [],
				),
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
			.select({ product: products, category: categories, deviceType: deviceTypes })
			.from(products)
			.leftJoin(categories, eq(products.categoryId, categories.id))
			.leftJoin(deviceTypes, eq(products.deviceTypeId, deviceTypes.id))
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

		return mapProduct(row.product, row.category, row.deviceType, images);
	}

	async listDeviceTypes(): Promise<DeviceType[]> {
		const rows = await this.db
			.select()
			.from(deviceTypes)
			.orderBy(asc(deviceTypes.sortOrder), asc(deviceTypes.name));

		return rows.map(mapDeviceType);
	}

	async listServices(query: ServiceListQuery): Promise<Service[]> {
		const filters: SQL[] = [];

		if (query.featured) {
			filters.push(eq(services.featured, query.featured === 'true'));
		}

		if (query.deviceType) {
			filters.push(eq(deviceTypes.slug, query.deviceType));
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
			.select({ service: services, deviceType: deviceTypes })
			.from(services)
			.leftJoin(deviceTypes, eq(services.deviceTypeId, deviceTypes.id))
			.where(where)
			.orderBy(asc(services.sortOrder), asc(services.title));

		return rows.map((row) => mapService(row.service, row.deviceType));
	}

	async getServiceBySlug(slug: string): Promise<Service | null> {
		const rows = await this.db
			.select({ service: services, deviceType: deviceTypes })
			.from(services)
			.leftJoin(deviceTypes, eq(services.deviceTypeId, deviceTypes.id))
			.where(eq(services.slug, slug))
			.limit(1);

		const row = rows[0];
		return row ? mapService(row.service, row.deviceType) : null;
	}

	async listSolutions(query: SolutionListQuery): Promise<Solution[]> {
		const rows = await this.db
			.select({ solution: solutions, deviceType: deviceTypes })
			.from(solutions)
			.leftJoin(deviceTypes, eq(solutions.deviceTypeId, deviceTypes.id))
			.orderBy(desc(solutions.publishedAt), desc(solutions.id))
			.limit(query.limit);

		return rows.map((row) => mapSolution(row.solution, row.deviceType));
	}
}
