-- Tipos de equipo, relación de servicios por aparato y soluciones recientes.

create table public.device_types (
	id serial primary key not null,
	slug varchar(120) not null,
	name varchar(160) not null,
	description text default '' not null,
	sort_order integer default 0 not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	constraint device_types_slug_unique unique (slug)
);

create table public.solutions (
	id serial primary key not null,
	slug varchar(160) not null,
	title varchar(220) not null,
	description text not null,
	device_type_id integer references public.device_types(id) on delete set null,
	published_at timestamp with time zone default now() not null,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	constraint solutions_slug_unique unique (slug)
);

alter table public.services
	add column service_type varchar(40) default 'revision' not null;

alter table public.services
	add column device_type_id integer references public.device_types(id) on delete set null;

create index services_device_type_id_idx on public.services (device_type_id);
create index solutions_device_type_id_idx on public.solutions (device_type_id);
create index solutions_published_at_idx on public.solutions (published_at);

alter table public.device_types enable row level security;
alter table public.solutions enable row level security;
