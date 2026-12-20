# Plano: Sign-In (autenticação)

Spec: [specs/sign-in.md](../specs/sign-in.md). Depende da [Fase 0](README.md).

## Objetivo

A pessoa entra com email e senha, recebe uma sessão em cookie, vai para `/` e vê o
avatar no cabeçalho.

## Arquivos deste agente

| Arquivo | Conteúdo |
|---------|----------|
| `src/lib/validation/sign-in.ts` | Schema Zod: email normalizado, senha obrigatória |
| `src/server/accounts/authenticate.ts` | Busca a conta e compara a senha |
| `src/server/accounts/repository.ts` | `findAccountByEmail` e `findAccountById` |
| `src/app/api/v1/sign-in/route.ts` | `POST` |
| `src/app/api/v1/sign-out/route.ts` | `POST` (decisão 5) |
| `src/app/auth/sign-in/page.tsx` | Página no layout `/auth` existente |
| `src/components/auth/sign-in-form.tsx` | React Hook Form + React Query |
| `src/components/layout/user-slot.tsx` | Botão "Entrar" ou avatar, nome e email |
| `src/app/auth/sign-up/page.tsx`, `.../success/page.tsx` | Apenas o link para entrar |
| `tests/sign-in-route.test.ts` | Testes |

## API

`POST /api/v1/sign-in` com `{ "email": "...", "password": "..." }`

| Status | Quando | Resposta |
|--------|--------|----------|
| 200 | Credenciais corretas | cria o cookie; `{ id }` |
| 400 | JSON ou campos inválidos | `Dados inválidos.` |
| 401 | Email inexistente, senha errada ou conta inativa | `Email ou senha inválidos.` |
| 500 | Falha interna | mensagem genérica, sem detalhes |

## Segurança

- A resposta 401 é idêntica nos três casos. Para email inexistente, comparar contra
  um hash fixo, para o tempo de resposta não revelar quem tem conta.
- Sessão: JWT assinado (`jose`) só com o id da conta; cookie `httpOnly`,
  `sameSite=lax`, `secure` em produção, validade de 7 dias.
- Não aplicar no login a regra de tamanho mínimo de senha.

## Interface

- Formulário com email, senha, botão de mostrar senha e botão "Entrar".
- Erro da API em alerta vermelho dentro do formulário; botão desabilitado durante o envio.
- Sucesso: navegar para `/` com o cabeçalho já atualizado.
- Cabeçalho dentro de `<Suspense>`, para a página pública não esperar a sessão.
- Avatar do DiceBear usando o **id da conta** como semente, para não enviar nome
  nem email a um serviço externo.

## Testes

200 com cookie criado; 400 (JSON inválido, campos vazios); os três casos de 401 com
a mesma resposta; 500 sem vazar erro; logout apaga o cookie.

## Pronto quando

- `/auth/sign-in` valida, mostra erros e leva a `/` no sucesso.
- Deslogado vê "Entrar"; logado vê avatar, nome completo e email.

## Fora do escopo

Recuperação de senha, "lembrar de mim", login social, envio de email e limite de
tentativas. Este último é recomendável antes de publicar o sistema.
