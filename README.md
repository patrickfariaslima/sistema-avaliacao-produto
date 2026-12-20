# Sistema de Avaliação de Produto

Documentos: [arquitetura](docs/ARCHITECTURE.md) e [specs](specs/).

## Como rodar

1. `npm install`
2. Crie um projeto no Supabase e execute no SQL Editor o arquivo
   `supabase/migrations/20261217000000_create_accounts.sql`.
3. Copie `.env.example` para `.env.local` e preencha as duas variáveis.
4. `npm run dev` e abra <http://localhost:3000/auth/sign-up>.

## Verificações

- `npm test`
- `npm run typecheck`
- `npm run lint`
- `npm run build`
