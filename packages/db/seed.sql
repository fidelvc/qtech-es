-- Datos de prueba para el catálogo de Qtech.
-- Se ejecuta con: aws amplifygen3 backend seed --file packages/db/seed.sql --env production

insert into public.categories (slug, name)
values
	('lamparas', 'Lámparas'),
	('manipulos', 'Manípulos'),
	('pedales', 'Pedales')
on conflict (slug) do update
set name = excluded.name,
	updated_at = now();

insert into public.products (
	slug,
	name,
	category_id,
	description,
	sku,
	price,
	availability,
	featured,
	sort_order
)
select
	v.slug,
	v.name,
	c.id,
	v.description,
	v.sku,
	v.price,
	v.availability,
	v.featured,
	v.sort_order
from (
	values
		(
			'lampara-ipl-400k',
			'Lámpara IPL 400.000 disparos',
			'lamparas',
			'Lámpara de recambio IPL de 400.000 disparos compatible con equipos de depilación IPL.',
			'QT-LAM-IPL400',
			null::numeric,
			'consultar',
			true,
			1
		),
		(
			'lampara-shr-300k',
			'Lámpara SHR 300.000 disparos',
			'lamparas',
			'Lámpara de recambio SHR de 300.000 disparos para equipos de luz pulsada intensa.',
			'QT-LAM-SHR300',
			null::numeric,
			'consultar',
			false,
			2
		),
		(
			'lampara-laser-diodo-808nm',
			'Lámpara láser de diodo 808 nm',
			'lamparas',
			'Lámpara de recambio para equipos de láser de diodo de 808 nm.',
			'QT-LAM-DIO808',
			null::numeric,
			'consultar',
			true,
			3
		),
		(
			'manipulo-ipl',
			'Manípulo IPL',
			'manipulos',
			'Manípulo de recambio con cable y conector para equipos IPL de centro de estética.',
			'QT-MAN-IPL01',
			null::numeric,
			'consultar',
			true,
			4
		),
		(
			'manipulo-laser-diodo',
			'Manípulo láser de diodo',
			'manipulos',
			'Manípulo completo de recambio para equipos de láser de diodo.',
			'QT-MAN-DIO01',
			null::numeric,
			'consultar',
			false,
			5
		),
		(
			'manipulo-emsculpt',
			'Manípulo EMSculpt',
			'manipulos',
			'Manípulo de tratamiento de recambio para equipos EMSculpt.',
			'QT-MAN-EMSC01',
			null::numeric,
			'consultar',
			false,
			6
		),
		(
			'pedal-neumatico',
			'Pedal de control neumático',
			'pedales',
			'Pedal de control por aire para equipos de estética, con conexión neumática.',
			'QT-PED-AIR01',
			null::numeric,
			'consultar',
			true,
			7
		),
		(
			'pedal-doble-pulsador',
			'Pedal de control de doble pulsador',
			'pedales',
			'Pedal de doble pulsador compatible con equipos de estética y aparatología.',
			'QT-PED-DUAL01',
			null::numeric,
			'consultar',
			false,
			8
		)
) as v(slug, name, category_slug, description, sku, price, availability, featured, sort_order)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do update
set name = excluded.name,
	category_id = excluded.category_id,
	description = excluded.description,
	sku = excluded.sku,
	price = excluded.price,
	availability = excluded.availability,
	featured = excluded.featured,
	sort_order = excluded.sort_order,
	updated_at = now();

insert into public.services (slug, title, description, highlights, featured, sort_order)
values
	(
		'diagnostico-equipos-emsculpt',
		'Diagnóstico de equipos EMSculpt',
		'Revisión y diagnóstico técnico de equipos EMSculpt para identificar fallos en el generador, manípulos y sistema de control.',
		'["Comprobación de generador y potencia","Revisión de manípulos y conexiones","Informe de diagnóstico técnico"]'::jsonb,
		true,
		1
	),
	(
		'diagnostico-equipos-ipl',
		'Diagnóstico de equipos IPL',
		'Diagnóstico de equipos IPL: revisión de lámpara, refrigeración, fuente de alimentación y sistema de disparo.',
		'["Comprobación de lámpara y disparo","Revisión del circuito de refrigeración","Diagnóstico de fuente de alimentación"]'::jsonb,
		true,
		2
	),
	(
		'diagnostico-equipos-shr',
		'Diagnóstico de equipos SHR',
		'Revisión técnica de equipos SHR para localizar averías en el sistema de potencia, refrigeración y control.',
		'["Análisis del sistema de potencia","Comprobación de refrigeración","Pruebas de funcionamiento"]'::jsonb,
		true,
		3
	),
	(
		'diagnostico-equipos-laser-diodo',
		'Diagnóstico de equipos Láser de diodo',
		'Diagnóstico técnico de equipos de láser de diodo: control de potencia, refrigeración, fibras y electrónica.',
		'["Control de potencia y emisión","Revisión de refrigeración","Diagnóstico electrónico"]'::jsonb,
		true,
		4
	),
	(
		'reparacion-cabezales-diatermia',
		'Reparación de cabezales de diatermia',
		'Reparación de cabezales de diatermia con revisión de elementos activos, cableado, conexiones y pruebas de funcionamiento.',
		'["Revisión de elementos activos","Reparación de cableado y conectores","Pruebas de funcionamiento"]'::jsonb,
		true,
		5
	)
on conflict (slug) do update
set title = excluded.title,
	description = excluded.description,
	highlights = excluded.highlights,
	featured = excluded.featured,
	sort_order = excluded.sort_order,
	updated_at = now();
