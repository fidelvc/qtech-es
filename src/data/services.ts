export interface SiteService {
	id: number;
	slug: string;
	title: string;
	description: string;
	highlights: string[];
	featured: boolean;
	sortOrder: number;
}

export const siteServices: SiteService[] = [
	{
		id: 1,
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
		id: 2,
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
		id: 3,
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
		id: 4,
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
		id: 5,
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
