import type {
	DeviceType,
	PaginationMeta,
	Product,
	ProductListQuery,
	Service,
	ServiceListQuery,
	Solution,
	SolutionListQuery,
} from '@qtech/shared';

export interface ProductListResult {
	data: Product[];
	meta: PaginationMeta;
}

export interface CatalogRepository {
	ping(): Promise<void>;
	listProducts(query: ProductListQuery): Promise<ProductListResult>;
	getProductBySlug(slug: string): Promise<Product | null>;
	listDeviceTypes(): Promise<DeviceType[]>;
	listServices(query: ServiceListQuery): Promise<Service[]>;
	getServiceBySlug(slug: string): Promise<Service | null>;
	listSolutions(query: SolutionListQuery): Promise<Solution[]>;
}
