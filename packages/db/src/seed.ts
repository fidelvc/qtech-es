import { resolve } from 'node:path';
import { config } from 'dotenv';
import { eq } from 'drizzle-orm';
import { createDatabase } from './client.js';
import {
	categories,
	deviceTypes,
	productImages,
	products,
	services,
	solutions,
} from './schema.js';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

const databaseUrl =
	process.env.DATABASE_URL ?? 'postgresql://qtech:qtech@localhost:5432/qtech';

const categoriesSeed = [
	{ slug: 'lamparas', name: 'Lámparas' },
	{ slug: 'filtros', name: 'Filtros' },
	{ slug: 'embudos', name: 'Embudos' },
	{ slug: 'manipulos', name: 'Manípulos enchufables' },
	{ slug: 'pedales', name: 'Pedales' },
];

const deviceTypesSeed = [
	{
		slug: 'ipl',
		name: 'IPL',
		description: 'Equipos de luz pulsada intensa para depilación y tratamientos cutáneos.',
		sortOrder: 1,
	},
	{
		slug: 'picosecond',
		name: 'Picosecond',
		description: 'Equipos láser de picosegundos para pigmentación, tatuajes y renovación dérmica.',
		sortOrder: 2,
	},
	{
		slug: 'emsculpt',
		name: 'EMSculpt',
		description: 'Equipos de estimulación electromagnética para tonificación y recuperación muscular.',
		sortOrder: 3,
	},
	{
		slug: 'laser-diodo',
		name: 'Diodo láser',
		description: 'Equipos de láser de diodo para depilación y tratamientos dérmicos.',
		sortOrder: 4,
	},
	{
		slug: 'combinados',
		name: 'Combinados',
		description: 'Plataformas que integran varias tecnologías en un mismo equipo.',
		sortOrder: 5,
	},
	{
		slug: 'cryo',
		name: 'Cryo',
		description: 'Equipos de criolipólisis y frío controlado para tratamientos corporales.',
		sortOrder: 6,
	},
	{
		slug: 'radiofrecuencia',
		name: 'Radiofrecuencia',
		description: 'Equipos de radiofrecuencia y diatermia para firmeza y remodelado.',
		sortOrder: 7,
	},
	{
		slug: 'otros',
		name: 'Otros equipos',
		description: 'Soluciones técnicas para otras tecnologías de aparatología estética.',
		sortOrder: 8,
	},
];

const productsSeed = [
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
		] as { url: string; alt: string }[],
	},
	{
		slug: 'lampara-shr-300k',
		name: 'Lámpara SHR 300.000 disparos',
		categorySlug: 'lamparas',
		deviceTypeSlug: 'ipl',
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
		deviceTypeSlug: 'laser-diodo',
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
		name: 'Manípulo enchufable IPL',
		categorySlug: 'manipulos',
		deviceTypeSlug: 'ipl',
		description:
			'Manípulo enchufable de recambio con cable y conector para equipos IPL de centro de estética.',
		model: 'IPL-01',
		sku: 'QT-MAN-IPL01',
		price: null,
		availability: 'disponible' as const,
		featured: true,
		sortOrder: 4,
		images: [
			{
				url: '/images/products/manipulo-ipl.svg',
				alt: 'Manípulo enchufable IPL',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'manipulo-laser-diodo',
		name: 'Manípulo láser de diodo',
		categorySlug: 'manipulos',
		deviceTypeSlug: 'laser-diodo',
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
		deviceTypeSlug: 'emsculpt',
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
		deviceTypeSlug: 'otros',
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
		deviceTypeSlug: 'otros',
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
	{
		slug: 'filtro-agua-ipl',
		name: 'Filtro de agua IPL',
		categorySlug: 'filtros',
		deviceTypeSlug: 'ipl',
		description:
			'Filtro de agua para el circuito de refrigeración de equipos IPL, con conexiones estándar.',
		model: 'FIL-IPL-01',
		sku: 'QT-FIL-AGUA01',
		price: null,
		availability: 'disponible' as const,
		featured: false,
		sortOrder: 9,
		images: [
			{
				url: '/images/products/filtro-agua-ipl.svg',
				alt: 'Filtro de agua IPL',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'filtro-optico-ipl',
		name: 'Filtro óptico IPL',
		categorySlug: 'filtros',
		deviceTypeSlug: 'ipl',
		description:
			'Filtro óptico de recambio para manípulos IPL, pensado para proteger la lámpara y mantener la calidad del haz.',
		model: 'FIL-IPL-OPT',
		sku: 'QT-FIL-OPT01',
		price: null,
		availability: 'consultar' as const,
		featured: false,
		sortOrder: 10,
		images: [
			{
				url: '/images/products/filtro-optico-ipl.svg',
				alt: 'Filtro óptico IPL',
			},
		] as { url: string; alt: string }[],
	},
	{
		slug: 'embudo-ipl',
		name: 'Embudo de refrigeración IPL',
		categorySlug: 'embudos',
		deviceTypeSlug: 'ipl',
		description:
			'Embudo de llenado y reposición de agua para el depósito de equipos IPL.',
		model: 'EMB-IPL-01',
		sku: 'QT-EMB-IPL01',
		price: null,
		availability: 'bajo-pedido' as const,
		featured: false,
		sortOrder: 11,
		images: [
			{
				url: '/images/products/embudo-ipl.svg',
				alt: 'Embudo de refrigeración IPL',
			},
		] as { url: string; alt: string }[],
	},
];

const servicesSeed = [
	// IPL
	{
		slug: 'diagnostico-equipos-ipl',
		title: 'Diagnóstico de equipos IPL',
		deviceTypeSlug: 'ipl',
		serviceType: 'revision' as const,
		description:
			'Diagnóstico de equipos IPL: revisión de lámpara, refrigeración, fuente de alimentación y sistema de disparo.',
		highlights: [
			'Comprobación de lámpara y disparo',
			'Revisión del circuito de refrigeración',
			'Diagnóstico de fuente de alimentación',
		],
		featured: true,
		sortOrder: 1,
	},
	{
		slug: 'diagnostico-equipos-shr',
		title: 'Diagnóstico de equipos SHR',
		deviceTypeSlug: 'ipl',
		serviceType: 'revision' as const,
		description:
			'Revisión técnica de equipos SHR para localizar averías en el sistema de potencia, refrigeración y control.',
		highlights: [
			'Análisis del sistema de potencia',
			'Comprobación de refrigeración',
			'Pruebas de funcionamiento',
		],
		featured: true,
		sortOrder: 2,
	},
	{
		slug: 'mantenimiento-preventivo-ipl',
		title: 'Mantenimiento preventivo de equipos IPL',
		deviceTypeSlug: 'ipl',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento periódico de equipos IPL para mantener la potencia, la refrigeración y la seguridad del equipo.',
		highlights: [
			'Limpieza del circuito de refrigeración',
			'Revisión de lámpara, disparo y conexiones',
			'Comprobación de potencia y seguridad',
		],
		featured: false,
		sortOrder: 3,
	},
	{
		slug: 'solucion-ipl-sin-disparo',
		title: 'Solución: IPL sin disparo o potencia irregular',
		deviceTypeSlug: 'ipl',
		serviceType: 'solucion' as const,
		description:
			'Solución específica para equipos IPL que no disparan o lo hacen con potencia irregular.',
		highlights: [
			'Diagnóstico de fuente y condensador',
			'Sustitución de lámpara o componente afectado',
			'Pruebas de disparo y potencia de salida',
		],
		featured: false,
		sortOrder: 4,
	},
	// Picosecond
	{
		slug: 'revision-equipos-picosecond',
		title: 'Revisión de equipos Picosecond',
		deviceTypeSlug: 'picosecond',
		serviceType: 'revision' as const,
		description:
			'Revisión técnica de equipos Picosecond para comprobar emisión, óptica, refrigeración y estabilidad del pulso.',
		highlights: [
			'Comprobación de emisión y energía',
			'Revisión de refrigeración y sistema óptico',
			'Pruebas de pulso y estabilidad',
		],
		featured: false,
		sortOrder: 5,
	},
	{
		slug: 'mantenimiento-preventivo-picosecond',
		title: 'Mantenimiento preventivo Picosecond',
		deviceTypeSlug: 'picosecond',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos Picosecond para conservar la calidad del haz y evitar paradas.',
		highlights: [
			'Limpieza del sistema óptico',
			'Revisión de refrigeración y filtros',
			'Calibración de energía',
		],
		featured: false,
		sortOrder: 6,
	},
	{
		slug: 'solucion-picosecond-energia-irregular',
		title: 'Solución: Picosecond con energía irregular',
		deviceTypeSlug: 'picosecond',
		serviceType: 'solucion' as const,
		description:
			'Solución para equipos Picosecond con pérdida de energía, disparos inestables o haces desalineados.',
		highlights: [
			'Diagnóstico del láser y la fuente',
			'Revisión de espejos y alineación óptica',
			'Ajuste y verificación de energía',
		],
		featured: false,
		sortOrder: 7,
	},
	// EMSculpt
	{
		slug: 'diagnostico-equipos-emsculpt',
		title: 'Diagnóstico de equipos EMSculpt',
		deviceTypeSlug: 'emsculpt',
		serviceType: 'revision' as const,
		description:
			'Revisión y diagnóstico técnico de equipos EMSculpt para identificar fallos en el generador, manípulos y sistema de control.',
		highlights: [
			'Comprobación de generador y potencia',
			'Revisión de manípulos y conexiones',
			'Informe de diagnóstico técnico',
		],
		featured: true,
		sortOrder: 8,
	},
	{
		slug: 'mantenimiento-preventivo-emsculpt',
		title: 'Mantenimiento preventivo EMSculpt',
		deviceTypeSlug: 'emsculpt',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos EMSculpt para asegurar la potencia de estimulación y el estado de los manípulos.',
		highlights: [
			'Revisión de generador y cableado',
			'Comprobación de manípulos',
			'Limpieza y pruebas de carga',
		],
		featured: false,
		sortOrder: 9,
	},
	{
		slug: 'solucion-emsculpt-manipulo-sin-respuesta',
		title: 'Solución: manípulo EMSculpt sin respuesta',
		deviceTypeSlug: 'emsculpt',
		serviceType: 'solucion' as const,
		description:
			'Solución específica para manípulos EMSculpt que no responden, pierden potencia o dan errores de conexión.',
		highlights: [
			'Diagnóstico de conexión y sensores',
			'Reparación o sustitución del manípulo',
			'Pruebas de potencia y control',
		],
		featured: false,
		sortOrder: 10,
	},
	// Diodo láser
	{
		slug: 'diagnostico-equipos-laser-diodo',
		title: 'Diagnóstico de equipos Láser de diodo',
		deviceTypeSlug: 'laser-diodo',
		serviceType: 'revision' as const,
		description:
			'Diagnóstico técnico de equipos de láser de diodo: control de potencia, refrigeración, fibras y electrónica.',
		highlights: [
			'Control de potencia y emisión',
			'Revisión de refrigeración',
			'Diagnóstico electrónico',
		],
		featured: true,
		sortOrder: 11,
	},
	{
		slug: 'mantenimiento-preventivo-laser-diodo',
		title: 'Mantenimiento preventivo de láser de diodo',
		deviceTypeSlug: 'laser-diodo',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos de láser de diodo centrado en refrigeración, fibras y control de potencia.',
		highlights: [
			'Limpieza de circuito de refrigeración',
			'Revisión de fibras y conectores',
			'Comprobación de potencia y seguridad',
		],
		featured: false,
		sortOrder: 12,
	},
	{
		slug: 'solucion-laser-diodo-sobrecalentamiento',
		title: 'Solución: láser de diodo con sobrecalentamiento',
		deviceTypeSlug: 'laser-diodo',
		serviceType: 'solucion' as const,
		description:
			'Solución para equipos de láser de diodo que se sobrecalientan, pierden potencia o muestran alarmas de refrigeración.',
		highlights: [
			'Diagnóstico del sistema de refrigeración',
			'Revisión de bomba, radiador y sensores',
			'Pruebas de temperatura y emisión',
		],
		featured: false,
		sortOrder: 13,
	},
	// Combinados
	{
		slug: 'revision-equipos-combinados',
		title: 'Revisión de equipos combinados',
		deviceTypeSlug: 'combinados',
		serviceType: 'revision' as const,
		description:
			'Revisión de plataformas combinadas para comprobar cada tecnología, la electrónica común y los sistemas de seguridad.',
		highlights: [
			'Comprobación de cada tecnología',
			'Revisión de fuente y refrigeración',
			'Pruebas de funcionamiento conjunto',
		],
		featured: false,
		sortOrder: 14,
	},
	{
		slug: 'mantenimiento-preventivo-combinados',
		title: 'Mantenimiento preventivo de equipos combinados',
		deviceTypeSlug: 'combinados',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos combinados para mantener operativas todas sus tecnologías.',
		highlights: [
			'Limpieza de refrigeración y filtros',
			'Revisión de manípulos y conexiones',
			'Calibración y pruebas de potencia',
		],
		featured: false,
		sortOrder: 15,
	},
	{
		slug: 'solucion-combinados-fallos-intermitentes',
		title: 'Solución: fallos intermitentes en equipos combinados',
		deviceTypeSlug: 'combinados',
		serviceType: 'solucion' as const,
		description:
			'Solución para equipos combinados con errores intermitentes o fallos que afectan solo a una de sus tecnologías.',
		highlights: [
			'Diagnóstico electrónico y de alimentación',
			'Aislamiento de la tecnología afectada',
			'Reparación y pruebas de estabilidad',
		],
		featured: false,
		sortOrder: 16,
	},
	// Cryo
	{
		slug: 'revision-equipos-cryo',
		title: 'Revisión de equipos Cryo',
		deviceTypeSlug: 'cryo',
		serviceType: 'revision' as const,
		description:
			'Revisión de equipos Cryo para comprobar vacío, temperatura, ventiladores y sistema de control.',
		highlights: [
			'Comprobación de vacío y estanqueidad',
			'Revisión de frío y temperatura',
			'Pruebas de ventiladores y alarmas',
		],
		featured: false,
		sortOrder: 17,
	},
	{
		slug: 'mantenimiento-preventivo-cryo',
		title: 'Mantenimiento preventivo de equipos Cryo',
		deviceTypeSlug: 'cryo',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos Cryo para conservar la capacidad de frío y evitar pérdidas de vacío.',
		highlights: [
			'Revisión de juntas y circuito de vacío',
			'Limpieza de filtros y condensador',
			'Comprobación de temperaturas y sensores',
		],
		featured: false,
		sortOrder: 18,
	},
	{
		slug: 'solucion-cryo-perdida-vacio',
		title: 'Solución: Cryo con pérdida de vacío o frío irregular',
		deviceTypeSlug: 'cryo',
		serviceType: 'solucion' as const,
		description:
			'Solución específica para equipos Cryo que no alcanzan temperatura, pierden vacío o muestran alarmas.',
		highlights: [
			'Detección de fugas en el circuito',
			'Sustitución de juntas o componentes de vacío',
			'Pruebas de estanqueidad y frío',
		],
		featured: false,
		sortOrder: 19,
	},
	// Radiofrecuencia
	{
		slug: 'revision-equipos-radiofrecuencia',
		title: 'Revisión de equipos de radiofrecuencia',
		deviceTypeSlug: 'radiofrecuencia',
		serviceType: 'revision' as const,
		description:
			'Revisión de equipos de radiofrecuencia y diatermia para comprobar potencia, cabezales y sistemas de seguridad.',
		highlights: [
			'Comprobación de potencia y frecuencia',
			'Revisión de cabezales y cableado',
			'Pruebas de seguridad y funcionamiento',
		],
		featured: false,
		sortOrder: 20,
	},
	{
		slug: 'mantenimiento-preventivo-radiofrecuencia',
		title: 'Mantenimiento preventivo de radiofrecuencia',
		deviceTypeSlug: 'radiofrecuencia',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo de equipos de radiofrecuencia para mantener estable la potencia y cuidar los cabezales.',
		highlights: [
			'Limpieza y revisión de cabezales',
			'Comprobación de cableado y conectores',
			'Verificación de potencia y seguridad',
		],
		featured: false,
		sortOrder: 21,
	},
	{
		slug: 'reparacion-cabezales-diatermia',
		title: 'Reparación de cabezales de diatermia',
		deviceTypeSlug: 'radiofrecuencia',
		serviceType: 'solucion' as const,
		description:
			'Reparación de cabezales de diatermia con revisión de elementos activos, cableado, conexiones y pruebas de funcionamiento.',
		highlights: [
			'Revisión de elementos activos',
			'Reparación de cableado y conectores',
			'Pruebas de funcionamiento',
		],
		featured: true,
		sortOrder: 22,
	},
	// Otros equipos
	{
		slug: 'revision-otros-equipos',
		title: 'Revisión de otros equipos de estética',
		deviceTypeSlug: 'otros',
		serviceType: 'revision' as const,
		description:
			'Revisión técnica de otros equipos de aparatología estética para localizar averías y valorar la mejor solución.',
		highlights: [
			'Inspección general del equipo',
			'Diagnóstico eléctrico y de control',
			'Informe de estado y propuesta',
		],
		featured: false,
		sortOrder: 23,
	},
	{
		slug: 'mantenimiento-preventivo-otros',
		title: 'Mantenimiento preventivo para otros equipos',
		deviceTypeSlug: 'otros',
		serviceType: 'mantenimiento' as const,
		description:
			'Mantenimiento preventivo adaptado a otras tecnologías de aparatología estética.',
		highlights: [
			'Limpieza y revisión general',
			'Comprobación de conexiones y seguridad',
			'Pruebas de funcionamiento',
		],
		featured: false,
		sortOrder: 24,
	},
	{
		slug: 'solucion-otros-equipos-averia',
		title: 'Solución: diagnóstico de averías en otros equipos',
		deviceTypeSlug: 'otros',
		serviceType: 'solucion' as const,
		description:
			'Solución a medida para averías en equipos que no encajan en las categorías anteriores.',
		highlights: [
			'Diagnóstico a medida del equipo',
			'Localización y reparación de la avería',
			'Pruebas de funcionamiento y seguridad',
		],
		featured: false,
		sortOrder: 25,
	},
];

const solutionsSeed = [
	{
		slug: 'solucion-ipl-potencia-irregular',
		title: 'IPL con potencia irregular: ajuste de disparo y lámpara',
		description:
			'Equipo IPL que disparaba de forma intermitente. Se revisó la fuente, se sustituyó la lámpara y se calibró la potencia de salida.',
		imageUrl: '/images/solutions/solucion-ipl-potencia-irregular.svg',
		imageAlt: 'Reparación de equipo IPL con potencia irregular',
		deviceTypeSlug: 'ipl',
		publishedAt: '2026-12-16T09:30:00.000Z',
	},
	{
		slug: 'solucion-emsculpt-manipulo-sin-respuesta',
		title: 'Manípulo EMSculpt sin respuesta: conexión y control',
		description:
			'Reparación de un manípulo EMSculpt que no respondía al tratamiento, con revisión de conectores, sensor y placa de control.',
		imageUrl: '/images/solutions/solucion-emsculpt-manipulo-sin-respuesta.svg',
		imageAlt: 'Reparación de manípulo EMSculpt sin respuesta',
		deviceTypeSlug: 'emsculpt',
		publishedAt: '2026-12-10T11:00:00.000Z',
	},
	{
		slug: 'solucion-laser-diodo-sobrecalentamiento',
		title: 'Láser de diodo con sobrecalentamiento: refrigeración',
		description:
			'Limpieza del circuito de refrigeración, revisión de bomba y sensores y pruebas de temperatura tras la intervención.',
		imageUrl: '/images/solutions/solucion-laser-diodo-sobrecalentamiento.svg',
		imageAlt: 'Reparación de láser de diodo con sobrecalentamiento',
		deviceTypeSlug: 'laser-diodo',
		publishedAt: '2026-12-02T16:15:00.000Z',
	},
	{
		slug: 'solucion-cryo-perdida-vacio',
		title: 'Cryo con pérdida de vacío: junta y estanqueidad',
		description:
			'Sustitución de la junta del manípulo, prueba de estanqueidad del circuito y verificación de las temperaturas de trabajo.',
		imageUrl: '/images/solutions/solucion-cryo-perdida-vacio.svg',
		imageAlt: 'Reparación de equipo Cryo con pérdida de vacío',
		deviceTypeSlug: 'cryo',
		publishedAt: '2026-11-24T10:00:00.000Z',
	},
	{
		slug: 'solucion-picosecond-energia-irregular',
		title: 'Picosecond con energía irregular: alineación óptica',
		description:
			'Alineación de espejos, calibración de energía y pruebas de estabilidad del pulso en un equipo Picosecond.',
		imageUrl: '/images/solutions/solucion-picosecond-energia-irregular.svg',
		imageAlt: 'Reparación de equipo Picosecond con energía irregular',
		deviceTypeSlug: 'picosecond',
		publishedAt: '2026-11-15T12:45:00.000Z',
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

			for (const deviceType of deviceTypesSeed) {
				await tx
					.insert(deviceTypes)
					.values(deviceType)
					.onConflictDoUpdate({
						target: deviceTypes.slug,
						set: {
							name: deviceType.name,
							description: deviceType.description,
							sortOrder: deviceType.sortOrder,
							updatedAt: new Date(),
						},
					});
			}

			const deviceTypeRows = await tx.select().from(deviceTypes);
			const deviceTypeIdBySlug = new Map(deviceTypeRows.map((row) => [row.slug, row.id]));

			for (const product of productsSeed) {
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
				const deviceTypeId = deviceTypeIdBySlug.get(service.deviceTypeSlug) ?? null;
				await tx
					.insert(services)
					.values({
						slug: service.slug,
						title: service.title,
						description: service.description,
						highlights: service.highlights,
						serviceType: service.serviceType,
						deviceTypeId,
						featured: service.featured,
						sortOrder: service.sortOrder,
					})
					.onConflictDoUpdate({
						target: services.slug,
						set: {
							title: service.title,
							description: service.description,
							highlights: service.highlights,
							serviceType: service.serviceType,
							deviceTypeId,
							featured: service.featured,
							sortOrder: service.sortOrder,
							updatedAt: new Date(),
						},
					});
			}

			for (const solution of solutionsSeed) {
				const deviceTypeId = deviceTypeIdBySlug.get(solution.deviceTypeSlug) ?? null;
				const publishedAt = new Date(solution.publishedAt);
				await tx
					.insert(solutions)
					.values({
						slug: solution.slug,
						title: solution.title,
						description: solution.description,
						imageUrl: solution.imageUrl,
						imageAlt: solution.imageAlt,
						deviceTypeId,
						publishedAt,
					})
					.onConflictDoUpdate({
						target: solutions.slug,
						set: {
							title: solution.title,
							description: solution.description,
							imageUrl: solution.imageUrl,
							imageAlt: solution.imageAlt,
							deviceTypeId,
							publishedAt,
							updatedAt: new Date(),
						},
					});
			}
		});

		console.log(
			`Seed completado: ${categoriesSeed.length} categorías, ${deviceTypesSeed.length} tipos de equipo, ${productsSeed.length} productos, ${servicesSeed.length} servicios y ${solutionsSeed.length} soluciones.`,
		);
	} finally {
		await pool.end();
	}
}

await main();
