-- Campo modelo para los productos del catálogo.

alter table public.products
	add column if not exists model varchar(120);
