# Plano: Home (listagem de produtos)

Spec: [specs/home.md](../specs/home.md). Depende da [Fase 0](README.md).

## Objetivo

Qualquer pessoa vê os produtos em `/`, com rolagem infinita. Produtos são inseridos
manualmente pela API.

## Banco

`products` é criada na Fase 0, porque o feedback também depende dela.

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | text, PK | `nanoid` gerado na API |
| `name` | text | obrigatório |
| `description` | text | opcional |
| `image_url` | text | adicionada (decisão 3) |
| `external_link` | text | obrigatório |
| `score` | boolean | como na spec (decisão 2) |
| `created_at`, `updated_at` | timestamptz | com trigger de atualização |

RLS ligado e acesso só pelo servidor, como em `accounts`. Índice em
`(created_at desc, id desc)`.

## Arquivos deste agente

| Arquivo | Conteúdo |
|---------|----------|
| `supabase/migrations/20261220000110_create_product_images_bucket.sql` | Bucket público `product-images` |
| `src/lib/validation/product.ts` | Schema Zod |
| `src/server/products/list-products.ts`, `create-product.ts` | Consulta paginada; upload e inserção |
| `src/app/api/v1/products/route.ts` | `GET` e `POST` |
| `src/app/(site)/page.tsx` | Home |
| `src/components/products/*` | Lista, item, esqueleto, estados vazio e de erro |
| `tests/products-route.test.ts`, `tests/products-migration.test.ts` | Testes |

## API

**`GET /api/v1/products?cursor=<last_id>&limit=12`** (público)

- `200` com `{ items, nextCursor }`; sem produtos, `items: []`.
- `400` para cursor ou limite inválido. Padrão 12, máximo 48.
- Paginação por cursor (`created_at` + `id`): produtos novos não causam itens
  repetidos durante a rolagem.

**`POST /api/v1/products`** (`multipart/form-data`, cabeçalho `x-admin-key`)

- Campos: `name`, `external_link`, `image` (arquivo) e `description` opcional.
- `201` com o produto; `400` dados inválidos; `401` sem chave válida.
- Imagem: JPEG, PNG ou WebP, até 4 MB (a Vercel limita o corpo a cerca de 4,5 MB).
- `external_link`: apenas `http` e `https`, para bloquear links `javascript:`.
- Se a inserção falhar, o arquivo enviado é apagado.

O agente documenta no README um exemplo de `curl` para inserir produtos.

## Interface

- Lista editorial conforme a [direção visual](README.md#direção-visual).
- Cada item: imagem, título e descrição curta. O nome leva a `/products/{id}`.
- `useInfiniteQuery` + `IntersectionObserver`, com botão "Carregar mais" como
  alternativa para teclado ou em caso de falha.
- Estados: carregando (esqueleto), vazio, erro com "Tentar novamente" e fim da lista.
- `next/image` com proporção fixa, sem salto de layout.

## Testes

Lista vazia; paginação com cursor e última página; cursor inválido; POST 201, 400 e
401; arquivo de tipo ou tamanho recusado; link não http; migration nega acesso anônimo.

## Pronto quando

- `/` lista os produtos sem exigir login e carrega mais ao rolar.
- Um produto inserido pelo POST aparece na home.

## Fora do escopo

Busca, filtros, ordenação, edição e exclusão de produtos, e tela de cadastro de produto.
