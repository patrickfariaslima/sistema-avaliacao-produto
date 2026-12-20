create table public.products_feedbacks (
  id text primary key,
  score integer not null check (score between 1 and 5),
  comment text not null
    check (btrim(comment) <> '' and char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  created_by text not null references public.accounts (id),
  product_id text not null references public.products (id) on delete cascade
);

create index products_feedbacks_product_created_at_idx
on public.products_feedbacks (product_id, created_at desc);

-- Acesso somente pelo servidor.
alter table public.products_feedbacks enable row level security;
revoke all on table public.products_feedbacks from anon, authenticated;
grant select, insert, update, delete on table public.products_feedbacks to service_role;
