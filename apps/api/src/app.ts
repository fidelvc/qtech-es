import { swaggerUI } from '@hono/swagger-ui';
import { createRoute, OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import {
	deviceTypeListResponseSchema,
	errorResponseSchema,
	healthResponseSchema,
	productListQuerySchema,
	productListResponseSchema,
	productParamsSchema,
	productSchema,
	serviceListQuerySchema,
	serviceListResponseSchema,
	serviceSchema,
	solutionListQuerySchema,
	solutionListResponseSchema,
	solutionSchema,
} from '@qtech/shared';
import type { CatalogRepository } from './repositories/catalog.js';

export interface CreateAppOptions {
	catalog: CatalogRepository;
	corsOrigin?: string;
	enableLogger?: boolean;
}

const healthResponse = healthResponseSchema.openapi('HealthResponse');
const errorResponse = errorResponseSchema.openapi('ErrorResponse');
const product = productSchema.openapi('Product');
const productListResponse = productListResponseSchema.openapi('ProductListResponse');
const service = serviceSchema.openapi('Service');
const serviceListResponse = serviceListResponseSchema.openapi('ServiceListResponse');
const deviceTypeListResponse = deviceTypeListResponseSchema.openapi('DeviceTypeListResponse');
const solution = solutionSchema.openapi('Solution');
const solutionListResponse = solutionListResponseSchema.openapi('SolutionListResponse');

export function createApp({
	catalog,
	corsOrigin = 'http://localhost:4321',
	enableLogger = true,
}: CreateAppOptions) {
	const app = new OpenAPIHono({
		defaultHook: (result, c) => {
			if (!result.success) {
				return c.json(
					{
						error: {
							code: 'VALIDATION_ERROR',
							message: 'Los datos de la petición no son válidos.',
							details: result.error.issues.map((issue) => ({
								path: issue.path.map(String).join('.'),
								message: issue.message,
							})),
						},
					},
					400,
				);
			}
		},
	});

	if (enableLogger) {
		app.use('*', logger());
	}

	app.use(
		'*',
		cors({
			origin: corsOrigin,
			allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
			allowHeaders: ['Content-Type', 'Authorization'],
			maxAge: 86400,
		}),
	);

	app.get('/api', (c) =>
		c.json({
			name: 'Qtech API',
			version: '1.0.0',
			docs: '/api/docs',
			openapi: '/api/openapi.json',
		}),
	);

	const healthRoute = createRoute({
		method: 'get',
		path: '/api/health',
		tags: ['Sistema'],
		summary: 'Estado de la API',
		description: 'Comprueba que la API responde y que la base de datos está disponible.',
		responses: {
			200: {
				description: 'API y base de datos operativas',
				content: { 'application/json': { schema: healthResponse } },
			},
			503: {
				description: 'Base de datos no disponible',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(healthRoute, async (c) => {
		try {
			await catalog.ping();
			return c.json(
				{
					status: 'ok' as const,
					database: 'up' as const,
					timestamp: new Date().toISOString(),
				},
				200,
			);
		} catch {
			return c.json(
				{
					error: {
						code: 'DATABASE_UNAVAILABLE',
						message: 'La base de datos no está disponible.',
					},
				},
				503,
			);
		}
	});

	const listProductsRoute = createRoute({
		method: 'get',
		path: '/api/products',
		tags: ['Productos'],
		summary: 'Lista los productos',
		description:
			'Devuelve el catálogo de productos con búsqueda, filtro por categoría/destacados y paginación.',
		request: {
			query: productListQuerySchema,
		},
		responses: {
			200: {
				description: 'Listado paginado de productos',
				content: { 'application/json': { schema: productListResponse } },
			},
			400: {
				description: 'Parámetros de consulta no válidos',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(listProductsRoute, async (c) => {
		const query = c.req.valid('query');
		const result = await catalog.listProducts(query);
		return c.json(result, 200);
	});

	const getProductRoute = createRoute({
		method: 'get',
		path: '/api/products/{slug}',
		tags: ['Productos'],
		summary: 'Obtiene un producto por slug',
		description: 'Devuelve el detalle de un producto, incluyendo categoría e imágenes.',
		request: {
			params: productParamsSchema,
		},
		responses: {
			200: {
				description: 'Detalle del producto',
				content: { 'application/json': { schema: product } },
			},
			404: {
				description: 'Producto no encontrado',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(getProductRoute, async (c) => {
		const { slug } = c.req.valid('param');
		const found = await catalog.getProductBySlug(slug);

		if (!found) {
			return c.json(
				{
					error: {
						code: 'PRODUCT_NOT_FOUND',
						message: `No existe el producto "${slug}".`,
					},
				},
				404,
			);
		}

		return c.json(found, 200);
	});

	const listDeviceTypesRoute = createRoute({
		method: 'get',
		path: '/api/device-types',
		tags: ['Servicios'],
		summary: 'Lista los tipos de equipo',
		description: 'Devuelve los tipos de aparato para agrupar los servicios por máquina.',
		responses: {
			200: {
				description: 'Listado de tipos de equipo',
				content: { 'application/json': { schema: deviceTypeListResponse } },
			},
		},
	});

	app.openapi(listDeviceTypesRoute, async (c) => {
		const data = await catalog.listDeviceTypes();
		return c.json({ data }, 200);
	});

	const listServicesRoute = createRoute({
		method: 'get',
		path: '/api/services',
		tags: ['Servicios'],
		summary: 'Lista los servicios',
		description:
			'Devuelve los servicios de Qtech con búsqueda y filtros por destacados y tipo de equipo.',
		request: {
			query: serviceListQuerySchema,
		},
		responses: {
			200: {
				description: 'Listado de servicios',
				content: { 'application/json': { schema: serviceListResponse } },
			},
			400: {
				description: 'Parámetros de consulta no válidos',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(listServicesRoute, async (c) => {
		const query = c.req.valid('query');
		const data = await catalog.listServices(query);
		return c.json({ data }, 200);
	});

	const getServiceRoute = createRoute({
		method: 'get',
		path: '/api/services/{slug}',
		tags: ['Servicios'],
		summary: 'Obtiene un servicio por slug',
		description: 'Devuelve el detalle de un servicio.',
		request: {
			params: productParamsSchema,
		},
		responses: {
			200: {
				description: 'Detalle del servicio',
				content: { 'application/json': { schema: service } },
			},
			404: {
				description: 'Servicio no encontrado',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(getServiceRoute, async (c) => {
		const { slug } = c.req.valid('param');
		const found = await catalog.getServiceBySlug(slug);

		if (!found) {
			return c.json(
				{
					error: {
						code: 'SERVICE_NOT_FOUND',
						message: `No existe el servicio "${slug}".`,
					},
				},
				404,
			);
		}

		return c.json(found, 200);
	});

	const listSolutionsRoute = createRoute({
		method: 'get',
		path: '/api/solutions',
		tags: ['Soluciones'],
		summary: 'Lista las soluciones más recientes',
		description: 'Devuelve las soluciones técnicas más recientes, ordenadas por fecha de publicación.',
		request: {
			query: solutionListQuerySchema,
		},
		responses: {
			200: {
				description: 'Listado de soluciones recientes',
				content: { 'application/json': { schema: solutionListResponse } },
			},
			400: {
				description: 'Parámetros de consulta no válidos',
				content: { 'application/json': { schema: errorResponse } },
			},
		},
	});

	app.openapi(listSolutionsRoute, async (c) => {
		const query = c.req.valid('query');
		const data = await catalog.listSolutions(query);
		return c.json({ data }, 200);
	});

	app.doc('/api/openapi.json', {
		openapi: '3.0.0',
		info: {
			title: 'Qtech API',
			version: '1.0.0',
			description:
				'API pública de productos y servicios de Qtech, servicio técnico especializado en el mantenimiento de equipos para centros de estética.',
		},
		tags: [
			{ name: 'Sistema', description: 'Estado y salud del servicio.' },
			{ name: 'Productos', description: 'Catálogo de productos y recambios.' },
			{ name: 'Servicios', description: 'Servicios técnicos de Qtech por tipo de equipo.' },
			{ name: 'Soluciones', description: 'Soluciones técnicas recientes para equipos de estética.' },
		],
	});

	app.get('/api/docs', swaggerUI({ url: '/api/openapi.json' }));

	app.notFound((c) =>
		c.json(
			{
				error: {
					code: 'NOT_FOUND',
					message: 'Recurso no encontrado.',
				},
			},
			404,
		),
	);

	app.onError((error, c) => {
		console.error(error);
		return c.json(
			{
				error: {
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Error interno del servidor.',
				},
			},
			500,
		);
	});

	return app;
}
