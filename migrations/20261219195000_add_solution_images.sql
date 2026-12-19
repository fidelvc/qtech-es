-- Imagen para las tarjetas de soluciones.

alter table public.solutions
	add column if not exists image_url text;

alter table public.solutions
	add column if not exists image_alt varchar(255) default '' not null;
