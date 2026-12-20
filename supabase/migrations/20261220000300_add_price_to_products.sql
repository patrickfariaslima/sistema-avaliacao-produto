-- Preço opcional: produtos já cadastrados ficam sem valor.
alter table public.products
  add column price numeric(12, 2) check (price >= 0);
