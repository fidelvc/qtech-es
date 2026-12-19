import type {
	PaginationMeta,
	Product,
	ProductListQuery,
	Service,
	ServiceListQuery,
} from '@qtech/shared';

export interface ProductListResult {
	data: Product[];
	meta: PaginationMeta;
}

export interface CatalogRepository {
	ping(): Promise<void>;
	listProducts(query: ProductListQuery): Promise<ProductListResult>;
	getProductBySlug(slug: string): Promise<Product | null>;
	listServices(query: ServiceListQuery): Promise<Service[]>;
	getServiceBySlug(slug: string): Promise<Service | null>;
}
