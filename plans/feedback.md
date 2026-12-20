# Plano: Feedback (detalhe e avaliações)

Spec: [specs/feedback.md](../specs/feedback.md). Depende da [Fase 0](README.md).

## Objetivo

`/products/{id}` mostra o produto e as avaliações para qualquer pessoa. Só quem está
logado consegue avaliar.

## Banco

`products_feedbacks`, em `supabase/migrations/20261220000200_create_products_feedbacks.sql`.

| Coluna | Tipo | Regra |
|--------|------|-------|
| `id` | text, PK | `nanoid` gerado na API |
| `score` | integer | `check (score between 1 and 5)` |
| `comment` | text | obrigatório, até 1000 caracteres |
| `created_at` | timestamptz | padrão `now()` |
| `created_by` | text | referencia `accounts(id)` |
| `product_id` | text | referencia `products(id)`, exclusão em cascata |

RLS ligado, acesso só pelo servidor e índice em `(product_id, created_at desc)`.

## Arquivos deste agente

| Arquivo | Conteúdo |
|---------|----------|
| A migration acima | Tabela |
| `src/lib/validation/feedback.ts` | Schema Zod |
| `src/server/feedbacks/*` | Listar e inserir |
| `src/app/api/v1/products/[id]/feedbacks/route.ts` | `POST` |
| `src/app/(site)/products/[id]/page.tsx`, `not-found.tsx` | Detalhe |
| `src/components/feedback/*` | Lista, formulário, seletor de nota, bloco de login |
| `tests/feedbacks-route.test.ts`, `tests/feedbacks-migration.test.ts` | Testes |

## API

`POST /api/v1/products/{id}/feedbacks` com `{ "score": 4, "comment": "..." }`

| Status | Quando |
|--------|--------|
| 201 | Avaliação criada |
| 400 | Nota fora de 1 a 5, não inteira, comentário vazio ou longo, JSON inválido |
| 401 | Sem sessão válida |
| 404 | Produto inexistente |

- `created_by` vem **somente da sessão**, nunca do corpo da requisição.
- Exigir `Content-Type: application/json`.

## Interface

- Ordem da página: produto, avaliações (mais recentes primeiro) e formulário.
- Cada avaliação: barras da nota, nome completo, data (`date-fns` não está
  instalado; usar `Intl.DateTimeFormat`) e comentário. O email nunca é exibido.
- Seletor de nota com as barras crescentes, como grupo de opções acessível por
  teclado. Nenhuma nota vem marcada.
- Deslogado: bloco "Entre para avaliar" com botões para entrar e criar conta.
- Após publicar: formulário limpo e lista atualizada. Erro em alerta vermelho; se a
  sessão expirou, mostrar o convite para entrar.
- Sem avaliações: convite para ser a primeira pessoa a avaliar.
- Link externo abre em nova aba com `rel="noopener noreferrer"`.

## Testes

201 com autor vindo da sessão; 400, 401 e 404; `created_by` enviado no corpo é
ignorado; migration recusa nota fora do intervalo e acesso anônimo.

## Pronto quando

- Deslogado vê produto e avaliações, mas não consegue publicar nem pela API.
- Logado publica e vê a avaliação na lista.

## Fora do escopo

Editar, apagar ou responder avaliações, moderação, média geral e paginação dos
comentários (a spec pede listar todos).
