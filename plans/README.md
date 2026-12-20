# Planos: sign-in, home e feedback

Status: **aguardando aprovação**. Nenhum código foi alterado.

- [sign-in.md](sign-in.md)
- [home.md](home.md)
- [feedback.md](feedback.md)

## Decisões para você confirmar

Se não disser nada, vale a coluna "Proposta".

| # | Questão | Proposta |
|---|---------|----------|
| 1 | As três specs têm "Você não deve implementar nada além de sign-up" | Tratar como sobra do template e implementar o que cada spec pede |
| 2 | `products.score` é `boolean`, o que não representa uma nota | Criar como está na spec e não exibir. Alternativa: trocar pela média das avaliações |
| 3 | A spec de products não tem coluna de imagem, mas a home e o POST exigem imagem | Adicionar `image_url text not null` |
| 4 | `POST /api/v1/products` sem proteção deixaria qualquer pessoa publicar produtos | Exigir o cabeçalho `x-admin-key` (`ADMIN_API_KEY`) |
| 5 | Nenhuma spec pede logout | Incluir "Sair" no menu do avatar. Sem isso não há como encerrar a sessão |
| 6 | Uma pessoa pode avaliar o mesmo produto várias vezes? | Sim, a spec não restringe |
| 7 | A spec pede Bun e tRPC | Manter npm (Bun não está instalado) e rotas REST, como as specs definem os caminhos e o sign-up já faz |
| 8 | A pasta não é um repositório git | Rodar `git init` e um commit antes de começar, para ter como desfazer |

## Execução

As três features dependem das mesmas peças (sessão, layout, tabela `products`,
`next.config.ts`, `package.json`). Três agentes editando isso ao mesmo tempo, na
mesma pasta, sobrescreveriam o trabalho uns dos outros. Por isso há uma fase curta
antes do paralelo.

```
Fase 0: 1 subagente (fundação)
   |
Fase 1: 3 subagentes em paralelo (sign-in | home | feedback)
   |
Fase 2: orquestrador (verificação, revisão e correções via subagentes)
```

### Fase 0: fundação

| Entrega | Arquivos |
|---------|----------|
| Instalar `jose` | `package.json`, `package-lock.json` |
| Remover o redirect de `/` para o sign-up; liberar imagens do Supabase Storage | `next.config.ts` |
| Variáveis `SESSION_SECRET` e `ADMIN_API_KEY` (gera valores aleatórios em `.env.local`, sem exibi-los) | `.env.example`, `.env.local` |
| Cliente Supabase compartilhado (sai de `accounts/repository.ts`) | `src/server/supabase.ts` |
| Sessão: `createSession`, `getSession`, `deleteSession` | `src/server/auth/session.ts` |
| Layout base com cabeçalho; espaço do usuário provisório | `src/app/(site)/layout.tsx`, `src/components/layout/site-header.tsx`, `src/components/layout/user-slot.tsx` |
| Home provisória (título e esqueleto) | `src/app/(site)/page.tsx` |
| Tabela `products` e leitura por id | `supabase/migrations/20261220000100_create_products.sql`, `src/server/products/get-product.ts` |
| Barras de nota (somente leitura) e tokens visuais | `src/components/rating/rating-bars.tsx`, `src/app/globals.css` |

Contratos que a Fase 1 consome:

```ts
getSession(): Promise<{ accountId: string } | null>
createSession(accountId: string): Promise<void>
deleteSession(): Promise<void>

type Product = {
  id: string; name: string; description: string | null;
  imageUrl: string; externalLink: string; createdAt: string;
}
getProductById(id: string): Promise<Product | null>

<RatingBars score={1..5} size="sm" | "lg" />
```

### Regras dos subagentes da Fase 1

- Cada um edita somente os arquivos listados no próprio plano.
- Sem `npm install`, `next build`, `next dev` ou `typecheck`: rodando juntos, eles
  disputam `.next` e o lockfile. Cada agente roda só os próprios testes e o Biome
  nos próprios arquivos.
- Antes de escrever código, ler o guia relevante em `node_modules/next/dist/docs/`.
  O projeto usa `cacheComponents`, então ler cookie ou `params` exige `<Suspense>`.
- Precisando mudar algo compartilhado, reportar ao orquestrador em vez de editar.
- Interface: carregar a skill `frontend-design` e seguir a direção abaixo.

### Fase 2: verificação

1. `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
2. Revisão do código, com atenção a sessão, upload e autorização.
3. Teste no navegador do fluxo cadastro, login, home, detalhe, avaliação e logout,
   em desktop e celular.

**O passo 3 depende de você:** a CLI do Supabase não está instalada, então será
preciso executar as novas migrations no SQL Editor, na ordem dos nomes. Sem isso,
entrego o código verificado por testes, mas não o fluxo real contra o banco.

## Direção visual

Continua a identidade do sign-up. O assunto é a opinião de quem usou um produto, e
o elemento de assinatura é a **escala de barras crescentes** (1 a 5), usada para
exibir e para dar nota.

**Cores**

| Token | Hex | Uso |
|-------|-----|-----|
| Cobalto | `#2438C9` | Ações, links, barras sobre fundo claro |
| Tinta | `#161A33` | Texto |
| Calêndula | `#FFC233` | Barras sobre cobalto. Nunca como texto sobre branco |
| Névoa | `#EEF0FB` | Campos, esqueletos, fundo de imagem |
| Branco | `#FFFFFF` | Fundo |
| Vermelho | `#B42318` | Erros |

**Tipografia:** Bricolage Grotesque em títulos e nomes de produto; Instrument Sans
no restante. Alinhamento à esquerda.

**Layout**

```
Cabeçalho   [marca]                              [Entrar] ou [avatar Nome]

Home        Produtos
            [ imagem   ] Nome do produto
            [ 4:3      ] Descrição em até duas linhas
            ------------------------------------------
            [ imagem   ] Nome do produto ...

Detalhe     [ imagem grande      ]  Nome
            [                    ]  Descrição
                                    Visitar site do produto
            Avaliações
            ||||.  Ana Silva, 20 dez 2026
                   Comentário
            [ formulário ou convite para entrar ]
```

**Princípios e revisão**

- Primeira ideia para a home: grade de cartões iguais com sombra. Descartada por ser
  o padrão genérico. A proposta é uma lista editorial, com imagem grande e
  separação por espaço e linha fina (duas colunas em telas largas).
- Sem hero de marketing: a lista de produtos é o conteúdo principal.
- A ousadia fica nas barras; o resto é discreto. Sem gradientes e sem animações de
  entrada.
- Foco visível, contraste AA, `prefers-reduced-motion`, responsivo a partir de 360px.
