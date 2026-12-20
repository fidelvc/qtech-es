import { describe, expect, it } from 'vitest';
import type { DeviceType, Product, Service, Solution } from '@qtech/shared';
import { createApp } from '../src/app.js';
import type { CatalogRepository } from '../src/repositories/catalog.js';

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

const sampleService: Service = {
	id: 1,
	slug: 'mantenimiento-preventivo',
	title: 'Mantenimiento preventivo',
	description: 'Revisiones periódicas para alargar la vida útil de la aparatología.',
	highlights: ['Revisiones programadas'],
	serviceType: 'mantenimiento',
	deviceType: sampleDeviceType,
	featured: true,
	sortOrder: 1,
};

const sampleSolution: Solution = {
	id: 1,
	slug: 'solucion-ipl-sin-disparo',
	title: 'IPL sin disparo: solución de lámpara',
	description: 'Diagnóstico y sustitución de lámpara en equipo IPL.',
	imageUrl: '/images/solutions/solucion-ipl-sin-disparo.svg',
	imageAlt: 'Solución IPL sin disparo',
	publishedAt: '2026-12-16T09:30:00.000Z',
	deviceType: sampleDeviceType,
};

function createFakeRepository(overrides: Partial<CatalogRepository> = {}): CatalogRepository {
	return {
		ping: async () => {},
		listProducts: async (query) => {
			let data = [sampleProduct];

			if (query.category && query.category !== sampleProduct.category?.slug) {
				data = [];
			}
			if (query.deviceType && query.deviceType !== sampleProduct.deviceType?.slug) {
				data = [];
			}
			if (query.featured && sampleProduct.featured !== (query.featured === 'true')) {
				data = [];
			}
			if (query.search && !sampleProduct.name.toLowerCase().includes(query.search.toLowerCase())) {
				data = [];
			}

			return {
				data,
				meta: {
					page: query.page,
					limit: query.limit,
					total: data.length,
					totalPages: data.length > 0 ? 1 : 0,
				},
			};
		},
		getProductBySlug: async (slug) => (slug === sampleProduct.slug ? sampleProduct : null),
		listDeviceTypes: async () => [sampleDeviceType],
		listServices: async (query) => {
			let data = [sampleService];
			if (query.featured && sampleService.featured !== (query.featured === 'true')) {
				data = [];
			}
			if (query.deviceType && sampleService.deviceType?.slug !== query.deviceType) {
				data = [];
			}
			if (query.search && !sampleService.title.toLowerCase().includes(query.search.toLowerCase())) {
				data = [];
			}
			return data;
		},
		getServiceBySlug: async (slug) => (slug === sampleService.slug ? sampleService : null),
		listSolutions: async (query) => [sampleSolution].slice(0, query.limit),
		...overrides,
	};
}

describe('Qtech API', () => {
	it('expone /health y cabeceras CORS', async () => {
		const app = createApp({
			catalog: createFakeRepository(),
			corsOrigin: 'http://localhost:4321',
			enableLogger: false,
		});

		const response = await app.request('/api/health', {
			headers: { Origin: 'http://localhost:4321' },
		});

		expect(response.status).toBe(200);
		expect(response.headers.get('access-control-allow-origin')).toBe('http://localhost:4321');
		const body = await response.json();
		expect(body).toMatchObject({ status: 'ok', database: 'up' });
		expect(typeof body.timestamp).toBe('string');
	});

	it('devuelve 503 si la base de datos no responde', async () => {
		const app = createApp({
			catalog: createFakeRepository({
				ping: async () => {
					throw new Error('connection refused');
				},
			}),
			enableLogger: false,
		});

		const response = await app.request('/api/health');
		expect(response.status).toBe(503);
		expect(await response.json()).toMatchObject({
			error: { code: 'DATABASE_UNAVAILABLE' },
		});
	});

	it('lista y filtra productos con paginación', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const response = await app.request('/api/products?search=recambios&page=1&limit=10');
		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body.data).toHaveLength(1);
		expect(body.data[0].slug).toBe('recambios-de-manipulos');
		expect(body.data[0].deviceType).toMatchObject({ slug: 'ipl', name: 'IPL' });
		expect(body.meta).toMatchObject({ page: 1, limit: 10, total: 1, totalPages: 1 });

		const byDeviceType = await app.request('/api/products?deviceType=ipl');
		expect(byDeviceType.status).toBe(200);
		expect((await byDeviceType.json()).data).toHaveLength(1);

		const empty = await app.request('/api/products?category=inexistente');
		expect(empty.status).toBe(200);
		const emptyBody = await empty.json();
		expect(emptyBody.data).toEqual([]);
		expect(emptyBody.meta.total).toBe(0);
	});

	it('rechaza parámetros de consulta no válidos con error 400', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const response = await app.request('/api/products?limit=0');
		expect(response.status).toBe(400);
		const body = await response.json();
		expect(body.error.code).toBe('VALIDATION_ERROR');
		expect(Array.isArray(body.error.details)).toBe(true);
	});

	it('devuelve el detalle de un producto o 404', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const found = await app.request('/api/products/recambios-de-manipulos');
		expect(found.status).toBe(200);
		expect(await found.json()).toMatchObject({ slug: 'recambios-de-manipulos' });

		const missing = await app.request('/api/products/no-existe');
		expect(missing.status).toBe(404);
		expect(await missing.json()).toMatchObject({
			error: { code: 'PRODUCT_NOT_FOUND' },
		});
	});

	it('lista y devuelve servicios, con 404 si no existe', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const list = await app.request('/api/services?featured=true');
		expect(list.status).toBe(200);
		expect(await list.json()).toMatchObject({
			data: [{ slug: 'mantenimiento-preventivo', serviceType: 'mantenimiento' }],
		});

		const byDevice = await app.request('/api/services?deviceType=ipl');
		expect(byDevice.status).toBe(200);
		expect(await byDevice.json()).toMatchObject({
			data: [{ slug: 'mantenimiento-preventivo' }],
		});

		const detail = await app.request('/api/services/mantenimiento-preventivo');
		expect(detail.status).toBe(200);
		expect(await detail.json()).toMatchObject({ title: 'Mantenimiento preventivo' });

		const missing = await app.request('/api/services/no-existe');
		expect(missing.status).toBe(404);
		expect(await missing.json()).toMatchObject({
			error: { code: 'SERVICE_NOT_FOUND' },
		});
	});

	it('lista tipos de equipo y soluciones recientes', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const deviceTypes = await app.request('/api/device-types');
		expect(deviceTypes.status).toBe(200);
		expect(await deviceTypes.json()).toMatchObject({
			data: [{ slug: 'ipl', name: 'IPL' }],
		});

		const solutions = await app.request('/api/solutions?limit=3');
		expect(solutions.status).toBe(200);
		expect(await solutions.json()).toMatchObject({
			data: [{ slug: 'solucion-ipl-sin-disparo' }],
		});
	});

	it('sirve la especificación OpenAPI y Swagger UI', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const specResponse = await app.request('/api/openapi.json');
		expect(specResponse.status).toBe(200);
		const spec = await specResponse.json();
		expect(spec.openapi).toBe('3.0.0');
		expect(spec.info.title).toBe('Qtech API');
		expect(Object.keys(spec.paths)).toEqual(
			expect.arrayContaining([
				'/api/health',
				'/api/products',
				'/api/products/{slug}',
				'/api/device-types',
				'/api/services',
				'/api/services/{slug}',
				'/api/solutions',
			]),
		);

		const docsResponse = await app.request('/api/docs');
		expect(docsResponse.status).toBe(200);
		expect(await docsResponse.text()).toContain('swagger');
	});

	it('devuelve 404 JSON para rutas desconocidas', async () => {
		const app = createApp({ catalog: createFakeRepository(), enableLogger: false });

		const response = await app.request('/no-existe');
		expect(response.status).toBe(404);
		expect(await response.json()).toMatchObject({
			error: { code: 'NOT_FOUND' },
		});
	});
});
