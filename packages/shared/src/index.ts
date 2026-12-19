import { z } from 'zod';

export const productAvailabilitySchema = z.enum([
	'disponible',
	'bajo-pedido',
	'consultar',
	'agotado',
]);

export const categorySchema = z.object({
	id: z.number().int().positive(),
	slug: z.string().min(1),
	name: z.string().min(1),
});

export const productImageSchema = z.object({
	id: z.number().int().positive(),
	url: z.string().min(1),
	alt: z.string(),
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
	images: z.array(productImageSchema),
});

export const productListQuerySchema = z.object({
	search: z.string().trim().min(1).max(120).optional(),
	category: z.string().trim().min(1).max(120).optional(),
	featured: z.enum(['true', 'false']).optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const paginationMetaSchema = z.object({
	page: z.number().int().positive(),
	limit: z.number().int().positive(),
	total: z.number().int().nonnegative(),
	totalPages: z.number().int().nonnegative(),
});

export const productListResponseSchema = z.object({
	data: z.array(productSchema),
	meta: paginationMetaSchema,
});

export const productParamsSchema = z.object({
	slug: z.string().trim().min(1).max(160),
});

export const serviceSchema = z.object({
	id: z.number().int().positive(),
	slug: z.string().min(1),
	title: z.string().min(1),
	description: z.string().min(1),
	highlights: z.array(z.string()),
	featured: z.boolean(),
	sortOrder: z.number().int(),
});

export const serviceListQuerySchema = z.object({
	search: z.string().trim().min(1).max(120).optional(),
	featured: z.enum(['true', 'false']).optional(),
});

export const serviceListResponseSchema = z.object({
	data: z.array(serviceSchema),
});

export const errorResponseSchema = z.object({
	error: z.object({
		code: z.string(),
		message: z.string(),
		details: z
			.array(
				z.object({
					path: z.string(),
					message: z.string(),
				}),
			)
			.optional(),
	}),
});

export const healthResponseSchema = z.object({
	status: z.literal('ok'),
	database: z.literal('up'),
	timestamp: z.string(),
});

export type ProductAvailability = z.infer<typeof productAvailabilitySchema>;
export type Category = z.infer<typeof categorySchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;
export type ProductListResponse = z.infer<typeof productListResponseSchema>;
export type ProductParams = z.infer<typeof productParamsSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type ServiceListQuery = z.infer<typeof serviceListQuerySchema>;
export type ServiceListResponse = z.infer<typeof serviceListResponseSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type HealthResponse = z.infer<typeof healthResponseSchema>;
