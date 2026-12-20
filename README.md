# Sistema de Avaliação de Produto

Documentos: [arquitetura](docs/ARCHITECTURE.md) e [specs](specs/).

## Como rodar

1. `npm install`
2. Crie um projeto no Supabase e execute no SQL Editor, nesta ordem, os arquivos
   de `supabase/migrations/`:
   1. `20261217000000_create_accounts.sql`
   2. `20261220000100_create_products.sql`
   3. `20261220000110_create_product_images_bucket.sql`
   4. `20261220000200_create_products_feedbacks.sql`
   5. `20261220000300_add_price_to_products.sql`
   6. `20261220000400_create_product_ai_summaries.sql`
3. Copie `.env.example` para `.env.local` e preencha:

   | Variável | Uso |
   |----------|-----|
   | `SUPABASE_URL` | URL do projeto no Supabase |
   | `SUPABASE_SECRET_KEY` | Chave secreta, só no servidor |
   | `SESSION_SECRET` | Assina o cookie de sessão (32 bytes aleatórios ou mais) |
   | `ADMIN_API_KEY` | Exigida para cadastrar produtos |
   | `OPENAI_API_KEY` | Gera o resumo das avaliações (opcional) |

4. `npm run dev` e abra <http://localhost:3000>.

`SUPABASE_URL` também libera as imagens no `next.config.ts`: depois de alterá-la,
reinicie o servidor (ou refaça o build).

## Cadastrar produtos

Não há tela de cadastro; use a API. O envio em JSON é **público, sem
autenticação, por enquanto**:

```bash
curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Fone sem fio","link":"https://example.com/fone","image":"https://example.com/fone.jpg","price":199.9}'
```

`image` é o endereço `http(s)` de uma imagem já hospedada. Responde `201` com o
produto ou `400` com os campos inválidos. `price` é opcional e deve ser um número
(`199.9`, sem aspas nem símbolo de moeda).

Para enviar o arquivo da imagem (`multipart/form-data`), é preciso o cabeçalho
`x-admin-key` com o valor de `ADMIN_API_KEY`, e os campos `name`,
`external_link`, `image` e, opcionalmente, `description`. Aceita JPEG, PNG ou
WebP de até 4 MB.

## Verificações

- `npm test`
- `npm run typecheck`
- `npm run lint`
- `npm run build`
