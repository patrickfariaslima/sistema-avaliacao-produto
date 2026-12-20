-- Resumo das avaliações gerado por IA: um por produto, refeito quando há avaliação nova.
create table public.product_ai_summaries (
  product_id text primary key references public.products (id) on delete cascade,
  summary text not null,
  feedback_count integer not null,
  generated_at timestamptz not null default now()
);

alter table public.product_ai_summaries enable row level security;
revoke all on table public.product_ai_summaries from anon, authenticated;
grant select, insert, update, delete on table public.product_ai_summaries to service_role;
