-- Datos de prueba para el catálogo de Qtech.
-- Se ejecuta con: aws amplifygen3 backend seed --file packages/db/seed.sql --env production

insert into public.device_types (slug, name, description, sort_order)
values
	('ipl', 'IPL', 'Equipos de luz pulsada intensa para depilación y tratamientos cutáneos.', 1),
	('picosecond', 'Picosecond', 'Equipos láser de picosegundos para pigmentación, tatuajes y renovación dérmica.', 2),
	('emsculpt', 'EMSculpt', 'Equipos de estimulación electromagnética para tonificación y recuperación muscular.', 3),
	('laser-diodo', 'Diodo láser', 'Equipos de láser de diodo para depilación y tratamientos dérmicos.', 4),
	('combinados', 'Combinados', 'Plataformas que integran varias tecnologías en un mismo equipo.', 5),
	('cryo', 'Cryo', 'Equipos de criolipólisis y frío controlado para tratamientos corporales.', 6),
	('radiofrecuencia', 'Radiofrecuencia', 'Equipos de radiofrecuencia y diatermia para firmeza y remodelado.', 7),
	('otros', 'Otros equipos', 'Soluciones técnicas para otras tecnologías de aparatología estética.', 8)
on conflict (slug) do update
set name = excluded.name,
	description = excluded.description,
	sort_order = excluded.sort_order,
	updated_at = now();

insert into public.categories (slug, name)
values
	('lamparas', 'Lámparas'),
	('filtros', 'Filtros'),
	('embudos', 'Embudos'),
	('manipulos', 'Manípulos enchufables'),
	('pedales', 'Pedales')
on conflict (slug) do update
set name = excluded.name,
	updated_at = now();

insert into public.products (
	slug,
	name,
	category_id,
	device_type_id,
	description,
	model,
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
	dt.id,
	v.description,
	v.model,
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
			'ipl',
			'Lámpara de recambio IPL de 400.000 disparos compatible con equipos de depilación IPL.',
			'IPL-400K',
			'QT-LAM-IPL400',
			null::numeric,
			'disponible',
			true,
			1
		),
		(
			'lampara-shr-300k',
			'Lámpara SHR 300.000 disparos',
			'lamparas',
			'ipl',
			'Lámpara de recambio SHR de 300.000 disparos para equipos de luz pulsada intensa.',
			'SHR-300K',
			'QT-LAM-SHR300',
			null::numeric,
			'bajo-pedido',
			false,
			2
		),
		(
			'lampara-laser-diodo-808nm',
			'Lámpara láser de diodo 808 nm',
			'lamparas',
			'laser-diodo',
			'Lámpara de recambio para equipos de láser de diodo de 808 nm.',
			'DIO-808NM',
			'QT-LAM-DIO808',
			null::numeric,
			'consultar',
			true,
			3
		),
		(
			'manipulo-ipl',
			'Manípulo enchufable IPL',
			'manipulos',
			'ipl',
			'Manípulo enchufable de recambio con cable y conector para equipos IPL de centro de estética.',
			'IPL-01',
			'QT-MAN-IPL01',
			null::numeric,
			'disponible',
			true,
			4
		),
		(
			'manipulo-laser-diodo',
			'Manípulo láser de diodo',
			'manipulos',
			'laser-diodo',
			'Manípulo completo de recambio para equipos de láser de diodo.',
			'DIO-01',
			'QT-MAN-DIO01',
			null::numeric,
			'bajo-pedido',
			false,
			5
		),
		(
			'manipulo-emsculpt',
			'Manípulo EMSculpt',
			'manipulos',
			'emsculpt',
			'Manípulo de tratamiento de recambio para equipos EMSculpt.',
			'EMSC-01',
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
			'otros',
			'Pedal de control por aire para equipos de estética, con conexión neumática.',
			'NEU-01',
			'QT-PED-AIR01',
			null::numeric,
			'disponible',
			true,
			7
		),
		(
			'pedal-doble-pulsador',
			'Pedal de control de doble pulsador',
			'pedales',
			'otros',
			'Pedal de doble pulsador compatible con equipos de estética y aparatología.',
			'DUAL-01',
			'QT-PED-DUAL01',
			null::numeric,
			'agotado',
			false,
			8
		),
		(
			'filtro-agua-ipl',
			'Filtro de agua IPL',
			'filtros',
			'ipl',
			'Filtro de agua para el circuito de refrigeración de equipos IPL, con conexiones estándar.',
			'FIL-IPL-01',
			'QT-FIL-AGUA01',
			null::numeric,
			'disponible',
			false,
			9
		),
		(
			'filtro-optico-ipl',
			'Filtro óptico IPL',
			'filtros',
			'ipl',
			'Filtro óptico de recambio para manípulos IPL, pensado para proteger la lámpara y mantener la calidad del haz.',
			'FIL-IPL-OPT',
			'QT-FIL-OPT01',
			null::numeric,
			'consultar',
			false,
			10
		),
		(
			'embudo-ipl',
			'Embudo de refrigeración IPL',
			'embudos',
			'ipl',
			'Embudo de llenado y reposición de agua para el depósito de equipos IPL.',
			'EMB-IPL-01',
			'QT-EMB-IPL01',
			null::numeric,
			'bajo-pedido',
			false,
			11
		)
) as v(slug, name, category_slug, device_type_slug, description, model, sku, price, availability, featured, sort_order)
join public.categories c on c.slug = v.category_slug
left join public.device_types dt on dt.slug = v.device_type_slug
on conflict (slug) do update
set name = excluded.name,
	category_id = excluded.category_id,
	device_type_id = excluded.device_type_id,
	description = excluded.description,
	model = excluded.model,
	sku = excluded.sku,
	price = excluded.price,
	availability = excluded.availability,
	featured = excluded.featured,
	sort_order = excluded.sort_order,
	updated_at = now();

delete from public.product_images
where product_id in (
	select id from public.products
	where slug in (
		'lampara-ipl-400k',
		'lampara-shr-300k',
		'lampara-laser-diodo-808nm',
		'manipulo-ipl',
		'manipulo-laser-diodo',
		'manipulo-emsculpt',
		'pedal-neumatico',
		'pedal-doble-pulsador',
		'filtro-agua-ipl',
		'filtro-optico-ipl',
		'embudo-ipl'
	)
);

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, v.url, v.alt, v.sort_order
from public.products p
join (
	values
		('lampara-ipl-400k', '/images/products/lampara-ipl-400k.svg', 'Lámpara IPL 400.000 disparos', 0),
		('lampara-shr-300k', '/images/products/lampara-shr-300k.svg', 'Lámpara SHR 300.000 disparos', 0),
		('lampara-laser-diodo-808nm', '/images/products/lampara-laser-diodo-808nm.svg', 'Lámpara láser de diodo 808 nm', 0),
		('manipulo-ipl', '/images/products/manipulo-ipl.svg', 'Manípulo enchufable IPL', 0),
		('manipulo-laser-diodo', '/images/products/manipulo-laser-diodo.svg', 'Manípulo láser de diodo', 0),
		('manipulo-emsculpt', '/images/products/manipulo-emsculpt.svg', 'Manípulo EMSculpt', 0),
		('pedal-neumatico', '/images/products/pedal-neumatico.svg', 'Pedal de control neumático', 0),
		('pedal-doble-pulsador', '/images/products/pedal-doble-pulsador.svg', 'Pedal de control de doble pulsador', 0),
		('filtro-agua-ipl', '/images/products/filtro-agua-ipl.svg', 'Filtro de agua IPL', 0),
		('filtro-optico-ipl', '/images/products/filtro-optico-ipl.svg', 'Filtro óptico IPL', 0),
		('embudo-ipl', '/images/products/embudo-ipl.svg', 'Embudo de refrigeración IPL', 0)
) as v(slug, url, alt, sort_order) on v.slug = p.slug;

insert into public.services (
	slug,
	title,
	description,
	highlights,
	service_type,
	device_type_id,
	featured,
	sort_order
)
select
	v.slug,
	v.title,
	v.description,
	v.highlights::jsonb,
	v.service_type,
	dt.id,
	v.featured,
	v.sort_order
from (
	values
		(
			'diagnostico-equipos-ipl',
			'Diagnóstico de equipos IPL',
			'Diagnóstico de equipos IPL: revisión de lámpara, refrigeración, fuente de alimentación y sistema de disparo.',
			'["Comprobación de lámpara y disparo","Revisión del circuito de refrigeración","Diagnóstico de fuente de alimentación"]',
			'revision',
			'ipl',
			true,
			1
		),
		(
			'diagnostico-equipos-shr',
			'Diagnóstico de equipos SHR',
			'Revisión técnica de equipos SHR para localizar averías en el sistema de potencia, refrigeración y control.',
			'["Análisis del sistema de potencia","Comprobación de refrigeración","Pruebas de funcionamiento"]',
			'revision',
			'ipl',
			true,
			2
		),
		(
			'mantenimiento-preventivo-ipl',
			'Mantenimiento preventivo de equipos IPL',
			'Mantenimiento periódico de equipos IPL para mantener la potencia, la refrigeración y la seguridad del equipo.',
			'["Limpieza del circuito de refrigeración","Revisión de lámpara, disparo y conexiones","Comprobación de potencia y seguridad"]',
			'mantenimiento',
			'ipl',
			false,
			3
		),
		(
			'solucion-ipl-sin-disparo',
			'Solución: IPL sin disparo o potencia irregular',
			'Solución específica para equipos IPL que no disparan o lo hacen con potencia irregular.',
			'["Diagnóstico de fuente y condensador","Sustitución de lámpara o componente afectado","Pruebas de disparo y potencia de salida"]',
			'solucion',
			'ipl',
			false,
			4
		),
		(
			'revision-equipos-picosecond',
			'Revisión de equipos Picosecond',
			'Revisión técnica de equipos Picosecond para comprobar emisión, óptica, refrigeración y estabilidad del pulso.',
			'["Comprobación de emisión y energía","Revisión de refrigeración y sistema óptico","Pruebas de pulso y estabilidad"]',
			'revision',
			'picosecond',
			false,
			5
		),
		(
			'mantenimiento-preventivo-picosecond',
			'Mantenimiento preventivo Picosecond',
			'Mantenimiento preventivo de equipos Picosecond para conservar la calidad del haz y evitar paradas.',
			'["Limpieza del sistema óptico","Revisión de refrigeración y filtros","Calibración de energía"]',
			'mantenimiento',
			'picosecond',
			false,
			6
		),
		(
			'solucion-picosecond-energia-irregular',
			'Solución: Picosecond con energía irregular',
			'Solución para equipos Picosecond con pérdida de energía, disparos inestables o haces desalineados.',
			'["Diagnóstico del láser y la fuente","Revisión de espejos y alineación óptica","Ajuste y verificación de energía"]',
			'solucion',
			'picosecond',
			false,
			7
		),
		(
			'diagnostico-equipos-emsculpt',
			'Diagnóstico de equipos EMSculpt',
			'Revisión y diagnóstico técnico de equipos EMSculpt para identificar fallos en el generador, manípulos y sistema de control.',
			'["Comprobación de generador y potencia","Revisión de manípulos y conexiones","Informe de diagnóstico técnico"]',
			'revision',
			'emsculpt',
			true,
			8
		),
		(
			'mantenimiento-preventivo-emsculpt',
			'Mantenimiento preventivo EMSculpt',
			'Mantenimiento preventivo de equipos EMSculpt para asegurar la potencia de estimulación y el estado de los manípulos.',
			'["Revisión de generador y cableado","Comprobación de manípulos","Limpieza y pruebas de carga"]',
			'mantenimiento',
			'emsculpt',
			false,
			9
		),
		(
			'solucion-emsculpt-manipulo-sin-respuesta',
			'Solución: manípulo EMSculpt sin respuesta',
			'Solución específica para manípulos EMSculpt que no responden, pierden potencia o dan errores de conexión.',
			'["Diagnóstico de conexión y sensores","Reparación o sustitución del manípulo","Pruebas de potencia y control"]',
			'solucion',
			'emsculpt',
			false,
			10
		),
		(
			'diagnostico-equipos-laser-diodo',
			'Diagnóstico de equipos Láser de diodo',
			'Diagnóstico técnico de equipos de láser de diodo: control de potencia, refrigeración, fibras y electrónica.',
			'["Control de potencia y emisión","Revisión de refrigeración","Diagnóstico electrónico"]',
			'revision',
			'laser-diodo',
			true,
			11
		),
		(
			'mantenimiento-preventivo-laser-diodo',
			'Mantenimiento preventivo de láser de diodo',
			'Mantenimiento preventivo de equipos de láser de diodo centrado en refrigeración, fibras y control de potencia.',
			'["Limpieza de circuito de refrigeración","Revisión de fibras y conectores","Comprobación de potencia y seguridad"]',
			'mantenimiento',
			'laser-diodo',
			false,
			12
		),
		(
			'solucion-laser-diodo-sobrecalentamiento',
			'Solución: láser de diodo con sobrecalentamiento',
			'Solución para equipos de láser de diodo que se sobrecalientan, pierden potencia o muestran alarmas de refrigeración.',
			'["Diagnóstico del sistema de refrigeración","Revisión de bomba, radiador y sensores","Pruebas de temperatura y emisión"]',
			'solucion',
			'laser-diodo',
			false,
			13
		),
		(
			'revision-equipos-combinados',
			'Revisión de equipos combinados',
			'Revisión de plataformas combinadas para comprobar cada tecnología, la electrónica común y los sistemas de seguridad.',
			'["Comprobación de cada tecnología","Revisión de fuente y refrigeración","Pruebas de funcionamiento conjunto"]',
			'revision',
			'combinados',
			false,
			14
		),
		(
			'mantenimiento-preventivo-combinados',
			'Mantenimiento preventivo de equipos combinados',
			'Mantenimiento preventivo de equipos combinados para mantener operativas todas sus tecnologías.',
			'["Limpieza de refrigeración y filtros","Revisión de manípulos y conexiones","Calibración y pruebas de potencia"]',
			'mantenimiento',
			'combinados',
			false,
			15
		),
		(
			'solucion-combinados-fallos-intermitentes',
			'Solución: fallos intermitentes en equipos combinados',
			'Solución para equipos combinados con errores intermitentes o fallos que afectan solo a una de sus tecnologías.',
			'["Diagnóstico electrónico y de alimentación","Aislamiento de la tecnología afectada","Reparación y pruebas de estabilidad"]',
			'solucion',
			'combinados',
			false,
			16
		),
		(
			'revision-equipos-cryo',
			'Revisión de equipos Cryo',
			'Revisión de equipos Cryo para comprobar vacío, temperatura, ventiladores y sistema de control.',
			'["Comprobación de vacío y estanqueidad","Revisión de frío y temperatura","Pruebas de ventiladores y alarmas"]',
			'revision',
			'cryo',
			false,
			17
		),
		(
			'mantenimiento-preventivo-cryo',
			'Mantenimiento preventivo de equipos Cryo',
			'Mantenimiento preventivo de equipos Cryo para conservar la capacidad de frío y evitar pérdidas de vacío.',
			'["Revisión de juntas y circuito de vacío","Limpieza de filtros y condensador","Comprobación de temperaturas y sensores"]',
			'mantenimiento',
			'cryo',
			false,
			18
		),
		(
			'solucion-cryo-perdida-vacio',
			'Solución: Cryo con pérdida de vacío o frío irregular',
			'Solución específica para equipos Cryo que no alcanzan temperatura, pierden vacío o muestran alarmas.',
			'["Detección de fugas en el circuito","Sustitución de juntas o componentes de vacío","Pruebas de estanqueidad y frío"]',
			'solucion',
			'cryo',
			false,
			19
		),
		(
			'revision-equipos-radiofrecuencia',
			'Revisión de equipos de radiofrecuencia',
			'Revisión de equipos de radiofrecuencia y diatermia para comprobar potencia, cabezales y sistemas de seguridad.',
			'["Comprobación de potencia y frecuencia","Revisión de cabezales y cableado","Pruebas de seguridad y funcionamiento"]',
			'revision',
			'radiofrecuencia',
			false,
			20
		),
		(
			'mantenimiento-preventivo-radiofrecuencia',
			'Mantenimiento preventivo de radiofrecuencia',
			'Mantenimiento preventivo de equipos de radiofrecuencia para mantener estable la potencia y cuidar los cabezales.',
			'["Limpieza y revisión de cabezales","Comprobación de cableado y conectores","Verificación de potencia y seguridad"]',
			'mantenimiento',
			'radiofrecuencia',
			false,
			21
		),
		(
			'reparacion-cabezales-diatermia',
			'Reparación de cabezales de diatermia',
			'Reparación de cabezales de diatermia con revisión de elementos activos, cableado, conexiones y pruebas de funcionamiento.',
			'["Revisión de elementos activos","Reparación de cableado y conectores","Pruebas de funcionamiento"]',
			'solucion',
			'radiofrecuencia',
			true,
			22
		),
		(
			'revision-otros-equipos',
			'Revisión de otros equipos de estética',
			'Revisión técnica de otros equipos de aparatología estética para localizar averías y valorar la mejor solución.',
			'["Inspección general del equipo","Diagnóstico eléctrico y de control","Informe de estado y propuesta"]',
			'revision',
			'otros',
			false,
			23
		),
		(
			'mantenimiento-preventivo-otros',
			'Mantenimiento preventivo para otros equipos',
			'Mantenimiento preventivo adaptado a otras tecnologías de aparatología estética.',
			'["Limpieza y revisión general","Comprobación de conexiones y seguridad","Pruebas de funcionamiento"]',
			'mantenimiento',
			'otros',
			false,
			24
		),
		(
			'solucion-otros-equipos-averia',
			'Solución: diagnóstico de averías en otros equipos',
			'Solución a medida para averías en equipos que no encajan en las categorías anteriores.',
			'["Diagnóstico a medida del equipo","Localización y reparación de la avería","Pruebas de funcionamiento y seguridad"]',
			'solucion',
			'otros',
			false,
			25
		)
) as v(slug, title, description, highlights, service_type, device_type_slug, featured, sort_order)
join public.device_types dt on dt.slug = v.device_type_slug
on conflict (slug) do update
set title = excluded.title,
	description = excluded.description,
	highlights = excluded.highlights,
	service_type = excluded.service_type,
	device_type_id = excluded.device_type_id,
	featured = excluded.featured,
	sort_order = excluded.sort_order,
	updated_at = now();

insert into public.solutions (
	slug,
	title,
	description,
	image_url,
	image_alt,
	device_type_id,
	published_at
)
select
	v.slug,
	v.title,
	v.description,
	v.image_url,
	v.image_alt,
	dt.id,
	v.published_at::timestamptz
from (
	values
		(
			'solucion-ipl-potencia-irregular',
			'IPL con potencia irregular: ajuste de disparo y lámpara',
			'Equipo IPL que disparaba de forma intermitente. Se revisó la fuente, se sustituyó la lámpara y se calibró la potencia de salida.',
			'/images/solutions/solucion-ipl-potencia-irregular.svg',
			'Reparación de equipo IPL con potencia irregular',
			'ipl',
			'2026-12-16T09:30:00Z'
		),
		(
			'solucion-emsculpt-manipulo-sin-respuesta',
			'Manípulo EMSculpt sin respuesta: conexión y control',
			'Reparación de un manípulo EMSculpt que no respondía al tratamiento, con revisión de conectores, sensor y placa de control.',
			'/images/solutions/solucion-emsculpt-manipulo-sin-respuesta.svg',
			'Reparación de manípulo EMSculpt sin respuesta',
			'emsculpt',
			'2026-12-10T11:00:00Z'
		),
		(
			'solucion-laser-diodo-sobrecalentamiento',
			'Láser de diodo con sobrecalentamiento: refrigeración',
			'Limpieza del circuito de refrigeración, revisión de bomba y sensores y pruebas de temperatura tras la intervención.',
			'/images/solutions/solucion-laser-diodo-sobrecalentamiento.svg',
			'Reparación de láser de diodo con sobrecalentamiento',
			'laser-diodo',
			'2026-12-02T16:15:00Z'
		),
		(
			'solucion-cryo-perdida-vacio',
			'Cryo con pérdida de vacío: junta y estanqueidad',
			'Sustitución de la junta del manípulo, prueba de estanqueidad del circuito y verificación de las temperaturas de trabajo.',
			'/images/solutions/solucion-cryo-perdida-vacio.svg',
			'Reparación de equipo Cryo con pérdida de vacío',
			'cryo',
			'2026-11-24T10:00:00Z'
		),
		(
			'solucion-picosecond-energia-irregular',
			'Picosecond con energía irregular: alineación óptica',
			'Alineación de espejos, calibración de energía y pruebas de estabilidad del pulso en un equipo Picosecond.',
			'/images/solutions/solucion-picosecond-energia-irregular.svg',
			'Reparación de equipo Picosecond con energía irregular',
			'picosecond',
			'2026-11-15T12:45:00Z'
		)
) as v(slug, title, description, image_url, image_alt, device_type_slug, published_at)
join public.device_types dt on dt.slug = v.device_type_slug
on conflict (slug) do update
set title = excluded.title,
	description = excluded.description,
	image_url = excluded.image_url,
	image_alt = excluded.image_alt,
	device_type_id = excluded.device_type_id,
	published_at = excluded.published_at,
	updated_at = now();
