create table public.products (
  id text primary key,
  name text not null,
  description text,
  image_url text not null,
  external_link text not null,
  score boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_created_at_id_idx
on public.products (created_at desc, id desc);

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Acesso somente pelo servidor.
alter table public.products enable row level security;
revoke all on table public.products from anon, authenticated;
grant select, insert, update, delete on table public.products to service_role;
