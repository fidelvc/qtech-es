-- Catálogo inicial de Qtech: categorías, productos, imágenes, servicios y solicitudes.

create table public.categories (
	id serial primary key not null,
	slug varchar(120) not null,
	name varchar(160) not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	constraint categories_slug_unique unique (slug)
);

create table public.products (
	id serial primary key not null,
	slug varchar(160) not null,
	name varchar(200) not null,
	category_id integer references public.categories(id) on delete set null,
	description text not null,
	sku varchar(80),
	price numeric(10, 2),
	availability varchar(40) default 'consultar' not null,
	featured boolean default false not null,
	sort_order integer default 0 not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	constraint products_slug_unique unique (slug),
	constraint products_sku_unique unique (sku)
);

create table public.product_images (
	id serial primary key not null,
	product_id integer not null references public.products(id) on delete cascade,
	url text not null,
	alt varchar(255) default '' not null,
	sort_order integer default 0 not null,
	created_at timestamp with time zone default now() not null
);

create table public.services (
	id serial primary key not null,
	slug varchar(160) not null,
	title varchar(200) not null,
	description text not null,
	highlights jsonb default '[]'::jsonb not null,
	featured boolean default false not null,
	sort_order integer default 0 not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	constraint services_slug_unique unique (slug)
);

create table public.inquiries (
	id serial primary key not null,
	name varchar(200) not null,
	email varchar(320) not null,
	center varchar(200),
	message text not null,
	status varchar(40) default 'new' not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null
);

create index product_images_product_id_idx on public.product_images (product_id);
create index products_category_id_idx on public.products (category_id);
create index products_name_idx on public.products (name);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
