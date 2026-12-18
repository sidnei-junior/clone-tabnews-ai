# AGENT.md

Orientações para agentes de IA ao trabalhar neste repositório.

## Sobre o projeto

**clone-tabnews-ai** é uma implementação do [TabNews](https://tabnews.com.br) feita para o [curso.dev](https://curso.dev), desenvolvida com o auxílio de agentes de IA.

## Stack

- **Next.js** (App Router, diretório `app/`)
- **React**
- **JavaScript** puro (sem TypeScript)

## Comandos

```bash
npm run dev     # servidor de desenvolvimento
npm run build   # build de produção
npm run start   # servidor de produção (após o build)
npm run lint    # verifica o código com ESLint
```

## Convenções

- Idioma do conteúdo e das mensagens de commit: **português (pt-BR)**
- Mensagens de commit no imperativo/presente (ex.: "Migra site para Next.js")

## Testes

- **Toda rota precisa de um teste E2E** que acessa o servidor e o banco de dados de verdade: nada de mocks do banco ou do `fetch`.
- Os testes ficam em `tests/integration/`, espelhando o caminho da rota (ex.: `/api/v1/status` → `tests/integration/api/v1/status/get.test.js`).
- `npm test` sobe o Postgres pelo Docker (`infra/compose.yaml`), faz o build, inicia o servidor com as variáveis do `.env.development` e roda os testes contra ele.
