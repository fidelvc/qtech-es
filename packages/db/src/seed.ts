import { resolve } from 'node:path';
import { config } from 'dotenv';
import { eq } from 'drizzle-orm';
import { createDatabase } from './client.js';
import { categories, productImages, products, services } from './schema.js';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

const databaseUrl =
	process.env.DATABASE_URL ?? 'postgresql://qtech:qtech@localhost:5432/qtech';

const categoriesSeed = [
	{ slug: 'lamparas', name: 'Lámparas' },
	{ slug: 'manipulos', name: 'Manípulos' },
	{ slug: 'pedales', name: 'Pedales' },
];

const productsSeed = [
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
		] as { url: string; alt: string }[],
	},
	{
		slug: 'lampara-shr-300k',
		name: 'Lámpara SHR 300.000 disparos',
		categorySlug: 'lamparas',
		description:
			'Lámpara de recambio SHR de 300.000 disparos para equipos de luz pulsada intensa.',
		model: 'SHR-300K',
		sku: 'QT-LAM-SHR300',
		price: null,
		availability: 'bajo-pedido' as const,
		featured: false,
		sortOrder: 2,
		images: [
			{
				url: '/images/products/lampara-shr-300k.svg',
				alt: 'Lámpara SHR 300.000 disparos',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'lampara-laser-diodo-808nm',
		name: 'Lámpara láser de diodo 808 nm',
		categorySlug: 'lamparas',
		description:
			'Lámpara de recambio para equipos de láser de diodo de 808 nm.',
		model: 'DIO-808NM',
		sku: 'QT-LAM-DIO808',
		price: null,
		availability: 'consultar' as const,
		featured: true,
		sortOrder: 3,
		images: [
			{
				url: '/images/products/lampara-laser-diodo-808nm.svg',
				alt: 'Lámpara láser de diodo 808 nm',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'manipulo-ipl',
		name: 'Manípulo IPL',
		categorySlug: 'manipulos',
		description:
			'Manípulo de recambio con cable y conector para equipos IPL de centro de estética.',
		model: 'IPL-01',
		sku: 'QT-MAN-IPL01',
		price: null,
		availability: 'disponible' as const,
		featured: true,
		sortOrder: 4,
		images: [
			{
				url: '/images/products/manipulo-ipl.svg',
				alt: 'Manípulo IPL',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'manipulo-laser-diodo',
		name: 'Manípulo láser de diodo',
		categorySlug: 'manipulos',
		description:
			'Manípulo completo de recambio para equipos de láser de diodo.',
		model: 'DIO-01',
		sku: 'QT-MAN-DIO01',
		price: null,
		availability: 'bajo-pedido' as const,
		featured: false,
		sortOrder: 5,
		images: [
			{
				url: '/images/products/manipulo-laser-diodo.svg',
				alt: 'Manípulo láser de diodo',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'manipulo-emsculpt',
		name: 'Manípulo EMSculpt',
		categorySlug: 'manipulos',
		description:
			'Manípulo de tratamiento de recambio para equipos EMSculpt.',
		model: 'EMSC-01',
		sku: 'QT-MAN-EMSC01',
		price: null,
		availability: 'consultar' as const,
		featured: false,
		sortOrder: 6,
		images: [
			{
				url: '/images/products/manipulo-emsculpt.svg',
				alt: 'Manípulo EMSculpt',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'pedal-neumatico',
		name: 'Pedal de control neumático',
		categorySlug: 'pedales',
		description:
			'Pedal de control por aire para equipos de estética, con conexión neumática.',
		model: 'NEU-01',
		sku: 'QT-PED-AIR01',
		price: null,
		availability: 'disponible' as const,
		featured: true,
		sortOrder: 7,
		images: [
			{
				url: '/images/products/pedal-neumatico.svg',
				alt: 'Pedal de control neumático',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'pedal-doble-pulsador',
		name: 'Pedal de control de doble pulsador',
		categorySlug: 'pedales',
		description:
			'Pedal de doble pulsador compatible con equipos de estética y aparatología.',
		model: 'DUAL-01',
		sku: 'QT-PED-DUAL01',
		price: null,
		availability: 'agotado' as const,
		featured: false,
		sortOrder: 8,
		images: [
			{
				url: '/images/products/pedal-doble-pulsador.svg',
				alt: 'Pedal de control de doble pulsador',
			},
		] as { url: string; alt: string }[],
	},
];

const servicesSeed = [
	{
		slug: 'diagnostico-equipos-emsculpt',
		title: 'Diagnóstico de equipos EMSculpt',
		description:
			'Revisión y diagnóstico técnico de equipos EMSculpt para identificar fallos en el generador, manípulos y sistema de control.',
		highlights: [
			'Comprobación de generador y potencia',
			'Revisión de manípulos y conexiones',
			'Informe de diagnóstico técnico',
		],
		featured: true,
		sortOrder: 1,
	},
	{
		slug: 'diagnostico-equipos-ipl',
		title: 'Diagnóstico de equipos IPL',
		description:
			'Diagnóstico de equipos IPL: revisión de lámpara, refrigeración, fuente de alimentación y sistema de disparo.',
		highlights: [
			'Comprobación de lámpara y disparo',
			'Revisión del circuito de refrigeración',
			'Diagnóstico de fuente de alimentación',
		],
		featured: true,
		sortOrder: 2,
	},
	{
		slug: 'diagnostico-equipos-shr',
		title: 'Diagnóstico de equipos SHR',
		description:
			'Revisión técnica de equipos SHR para localizar averías en el sistema de potencia, refrigeración y control.',
		highlights: [
			'Análisis del sistema de potencia',
			'Comprobación de refrigeración',
			'Pruebas de funcionamiento',
		],
		featured: true,
		sortOrder: 3,
	},
	{
		slug: 'diagnostico-equipos-laser-diodo',
		title: 'Diagnóstico de equipos Láser de diodo',
		description:
			'Diagnóstico técnico de equipos de láser de diodo: control de potencia, refrigeración, fibras y electrónica.',
		highlights: [
			'Control de potencia y emisión',
			'Revisión de refrigeración',
			'Diagnóstico electrónico',
		],
		featured: true,
		sortOrder: 4,
	},
	{
		slug: 'reparacion-cabezales-diatermia',
		title: 'Reparación de cabezales de diatermia',
		description:
			'Reparación de cabezales de diatermia con revisión de elementos activos, cableado, conexiones y pruebas de funcionamiento.',
		highlights: [
			'Revisión de elementos activos',
			'Reparación de cableado y conectores',
			'Pruebas de funcionamiento',
		],
		featured: true,
		sortOrder: 5,
	},
];

async function main() {
	const { db, pool } = createDatabase(databaseUrl);

	try {
		await db.transaction(async (tx) => {
			for (const category of categoriesSeed) {
				await tx
					.insert(categories)
					.values(category)
					.onConflictDoUpdate({
						target: categories.slug,
						set: { name: category.name, updatedAt: new Date() },
					});
			}

			const categoryRows = await tx.select().from(categories);
			const categoryIdBySlug = new Map(categoryRows.map((row) => [row.slug, row.id]));

			for (const product of productsSeed) {
				const categoryId = categoryIdBySlug.get(product.categorySlug) ?? null;
				const [saved] = await tx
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

				if (!saved) {
					throw new Error(`No se pudo guardar el producto ${product.slug}`);
				}

				await tx.delete(productImages).where(eq(productImages.productId, saved.id));

				if (product.images.length > 0) {
					await tx.insert(productImages).values(
						product.images.map((image, index) => ({
							productId: saved.id,
							url: image.url,
							alt: image.alt,
							sortOrder: index,
						})),
					);
				}
			}

			for (const service of servicesSeed) {
				await tx
					.insert(services)
					.values(service)
					.onConflictDoUpdate({
						target: services.slug,
						set: {
							title: service.title,
							description: service.description,
							highlights: service.highlights,
							featured: service.featured,
							sortOrder: service.sortOrder,
							updatedAt: new Date(),
						},
					});
			}
		});

		console.log(
			`Seed completado: ${categoriesSeed.length} categorías, ${productsSeed.length} productos y ${servicesSeed.length} servicios.`,
		);
	} finally {
		await pool.end();
	}
}

await main();
