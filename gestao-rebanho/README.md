# Lida Simplificado

Projeto acadêmico de gestão de ruminantes com frontend em HTML, CSS e TypeScript, API Node.js/Express em TypeScript e persistência PostgreSQL com `pg` e SQL manual.

## Estrutura

```text
gestao-rebanho/
├── frontend/                         # Interface visual, sem regras do backend
│   ├── assets/icons/
│   ├── styles/
│   │   ├── global.css
│   │   └── pages/
│   ├── ts/                           # Código-fonte TypeScript do frontend (DOM, navegação e cliente HTTP)
│   ├── pages/
│   └── index.html
├── src/                              # Backend em TypeScript
│   ├── domain/
│   │   ├── entities/               # Animal e Pesagem
│   │   └── repositories/            # Portas da arquitetura hexagonal
│   ├── application/use-cases/       # Coordenação das operações
│   ├── infrastructure/               # Adaptadores externos
│   │   ├── http/                      # Entrada Express
│   │   │   ├── controllers/
│   │   │   ├── routes/
│   │   │   └── respondError.ts
│   │   └── database/postgres/               # Saída e SQL
│   │       ├── repositories/
│   │       ├── connection.ts
│   │       ├── schema.sql
│   │       └── check-connection.ts
│   └── main/
│       ├── container.ts             # Composição manual
│       └── index.ts                 # Express e inicialização
├── test/
├── tsconfig.json
├── .env.example
└── package.json
```

## Arquitetura

### Clean Architecture

As dependências apontam para dentro: entidades e contratos do domínio não importam Express, `pg`, infraestrutura ou frontend. Casos de uso dependem das portas do domínio. Controllers e repositórios concretos ficam nas bordas.

### DDD simplificado

`Animal` e `Pesagem` representam os conceitos implementados no núcleo atual e protegem suas validações fundamentais. Os casos de uso coordenam regras que dependem de consultas, como verificar propriedade e animal ativo.

### Arquitetura Hexagonal

- Entrada: rotas e controllers Express em `src/infrastructure/http`.
- Núcleo: entidades, contratos e casos de uso.
- Saída: repositórios PostgreSQL em `src/infrastructure`.
- Composição: `src/main/container.ts` conecta as implementações sem biblioteca de injeção.

## Fluxo de Pesagem

1. `frontend/pages/pesagens.html` carrega `/js/pesagens.js` (servido a partir de `frontend/ts/pesagens.ts`).
2. O script usa `frontend/ts/api.ts` para enviar `POST /api/pesagens`.
3. `pesagemRoutes.ts` encaminha a requisição ao `PesagemController`.
4. O controller executa `CriarPesagem`.
5. O caso de uso cria a entidade `Pesagem`, valida o animal ativo e usa a porta `PesagemRepository`.
6. `PostgresPesagemRepository` executa SQL parametrizado pelo pool compartilhado.
7. A resposta percorre o caminho inverso e o frontend atualiza a interface.

## Execução

Requisitos: Node.js 22 ou compatível e PostgreSQL configurado.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Comandos:

```powershell
npm run dev
npm test
npm run typecheck
npm run db:test
```

O servidor publica diretamente a pasta `frontend` em `http://localhost:3000` e expõe a API sob `/api`.

## Banco de dados

O servidor não cria dados iniciais nem executa migrações. O banco deve conter ao menos uma propriedade real para cadastros associados.

## Testes

Execute `npm test`. A suíte cobre entidades, casos de uso, contratos HTTP, SQL parametrizado, cadastro/listagem/edição de animais, pesagens e entrega dos arquivos estáticos.

Os scripts SQL em `test/` são auxiliares para testes manuais isolados e não são executados por `npm test`.
