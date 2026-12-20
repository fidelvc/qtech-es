-- Relación de productos con su tecnología o tipo de equipo.

alter table public.products
	add column if not exists device_type_id integer references public.device_types(id) on delete set null;

create index if not exists products_device_type_id_idx on public.products (device_type_id);
