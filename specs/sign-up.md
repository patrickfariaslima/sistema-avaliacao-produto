# Nome da funcionalidade: Sign-Up (Criação de Conta)
## Contexto:
Precisamos implementar o fluxo para criação de contas na plataforma, as pessoas precisarão fornecer:
- Primeiro nome;
- Sobrenome;
- Email;
- Senha;
- Confirmação de senha;

## Escopo:
Front-End, Back-End, Banco de Dados

## Tecnologias (Stacks):
React.js, Next.js, React-Hook-Form, Shadcn, Tailwind, Supabase, bcryptjs, TRPC;

## Requisitos Funcionais:
1. Precisamos adicionar validção no formulário na camada de cliente;
    1. Caso o formulário esteja válido, podemos enviar a requisição para a API;
2. Os campos nome e sobrenome devem ser separados;
    1. O campo de email deve ser "único" para garantir que uma mesma pessoa não se cadastre diversas vezes com o mesmo email;
3. Precisamos criar uma nova conta no banco de dados na tabela de `accounts`;
    1. `id`: nanoid (gerado com `nanoid` na camada de API)  ;
    2. `first_name`: text;
    3. `last_name`: text;
    4. `email`: text;
    5. `password`: text (hashed);
    6. `active`: boolean;
    7. `created_at`: timestamp;
    8. `updated_at`: timestamp;
4. A requisição deve ser um `POST` para `/api/v1/sign-up` e receber os dados como JSON no `body`;
5. Caso tudo dê certo, retornar `201`ou erros de acordo com a validação;
    1. `400`: Má formatação de dados;

## Requisitos Não-funcionais:
- Segurança: Precisamos salvar as senhas de forma segura no banco de dados;
    - Precisamos receber os dados do cliente de forma segura usando HTTPS (para previnir network sniff);
- UI/UX: Boa experiência de uso através de uma interface bonita, elegante e moderna;
- Performance: O processo de criação de conta precisa ser rápido;

## Você Deve:
- Criar a base do projeto com um endpoint inicial para a criação de conta;
- Criar a base do projeto com uma página inicial para a interface de criação de conta;
- Configurar as bibliotecas base;

## Você Não Deve:
- Implementar qualquer outra funcionalidade que não esteja relacionada com sign-up (criação de contas);
- Não vamos realizar nenhum envio de email no momento, apenas processar a requisição, salvar no banco de dados, e retornar o sucesso;

## Critérios de Aceitação:
- Temos uma página para criar a nova conta em `/auth/sign-up`;
- A página contém um formulário com validação;
- A plataforma consegue se comunicar com a API para enviar os dados e receber uma resposta;
- Estamos informando possíveis erros;
    - Mostrar um alert em vermelho no formulários;
- Estamos informando o sucesso de criação da conta:
    - Navegador para ``auth/sign-up/success`

## Resultado:
Pessoas consegue criar uma nova conta na plataforma