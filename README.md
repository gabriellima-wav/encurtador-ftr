# Encurtador Ftr

Encurtador de URLs full-stack com painel de gerenciamento, contagem de acessos e exportação de relatórios em CSV.

## Tecnologias

| Camada | Stack |
|---|---|
| **API** | Node.js, Fastify 5, Drizzle ORM, PostgreSQL 16, Cloudflare R2 |
| **Web** | React 19, Vite 6, TailwindCSS v4, React Query, React Hook Form, Zod |
| **Infra** | Docker Compose (banco local), pnpm |

## Funcionalidades

- Criação de links encurtados com slug personalizado validado
- Redirecionamento automático via rota dinâmica com incremento de acessos
- Listagem e remoção de links
- Exportação da lista de links em CSV enviado para Cloudflare R2

---

## Pré-requisitos

| Ferramenta | Versão mínima | Observação |
|---|---|---|
| [Node.js](https://nodejs.org) | 20 | |
| [pnpm](https://pnpm.io) | 9 | `npm i -g pnpm` |
| [Docker](https://www.docker.com) | qualquer | Necessário para subir o PostgreSQL via `docker compose up -d`. Sem Docker, use um PostgreSQL local (veja abaixo) |
| Conta Cloudflare R2 | — | Necessária apenas para exportar CSV |

---

## Início rápido (desenvolvimento local)

Execute os comandos abaixo **na ordem apresentada** a partir da raiz do repositório:

```bash
# 1. Dependências
cd server && pnpm install
cd ../web  && pnpm install

# 2. Variáveis de ambiente
cp server/.env.example server/.env   # edite conforme descrito abaixo
cp web/.env.example    web/.env      # valores padrão já funcionam

# 3. Banco de dados (PostgreSQL na porta 5434)
cd ../server
docker compose up -d

# 4. Migrations
pnpm db:migrate

# 5. API  →  http://localhost:3333
pnpm dev

# 6. Em outro terminal — Frontend  →  http://localhost:5173
cd ../web && pnpm dev
```

---

## Variáveis de ambiente

### `server/.env`

Copie `server/.env.example` e preencha os campos em branco:

```env
PORT=3333
# Com Docker (docker-compose incluído no projeto — porta 5434):
DATABASE_URL=postgresql://root:root@localhost:5434/encurtador

# Sem Docker (PostgreSQL instalado localmente — porta padrão 5432):
# DATABASE_URL=postgresql://<usuario>:<senha>@localhost:5432/<nome-do-banco>

# Credenciais do Cloudflare R2 (necessárias para exportar CSV)
# Gere em: Cloudflare Dashboard → R2 → Manage R2 API tokens
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_ACCESS_KEY_ID=
CLOUDFLARE_SECRET_ACCESS_KEY=
CLOUDFLARE_BUCKET=
CLOUDFLARE_PUBLIC_URL=
```

> **Atenção:** nunca commite o arquivo `.env` com valores reais. O `.gitignore` já o exclui.

### `web/.env`

O arquivo de exemplo já contém os valores corretos para desenvolvimento local:

```env
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:3333
```

---

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/links` | Lista todos os links |
| `POST` | `/links` | Cria um novo link encurtado |
| `DELETE` | `/links/:id` | Remove um link pelo UUID |
| `GET` | `/links/:shortUrl` | Retorna a URL original pelo slug |
| `PATCH` | `/links/:id/access` | Incrementa o contador de acessos |
| `POST` | `/links/export` | Gera CSV e retorna URL pública no R2 |

---

## Build para produção

### API

```bash
cd server
pnpm build   # compila TypeScript para dist/ (ESM via tsup)
pnpm start   # executa dist/server.mjs
```

### Web

```bash
cd web
pnpm build   # type-check (tsc) + bundle (vite build) → dist/
pnpm preview # serve o build localmente para validação
```

---

## Estrutura do projeto

```
encurtador-ftr/
├── server/                  # API Fastify
│   ├── src/
│   │   ├── db/
│   │   │   ├── index.ts     # Instância única do cliente Drizzle
│   │   │   └── schema.ts    # Definição das tabelas (única fonte de verdade)
│   │   ├── functions/       # Lógica de negócio pura (sem contexto HTTP)
│   │   ├── routes/          # Plugins Fastify — um arquivo por rota
│   │   ├── storage/         # Interface StorageProvider + implementação R2
│   │   ├── env.ts           # Validação de variáveis de ambiente com Zod
│   │   └── server.ts        # Bootstrap: CORS, registro de rotas, listen
│   └── drizzle/             # Arquivos de migration gerados pelo Drizzle Kit
└── web/                     # SPA React
    └── src/
        ├── http/            # Uma função por endpoint da API (tipadas)
        ├── pages/
        │   ├── home.tsx     # Formulário de criação + lista de links
        │   ├── redirect.tsx # Rota /:shortUrl — redireciona via window.location
        │   └── not-found.tsx
        ├── lib/
        │   ├── axios.ts     # Instância Axios configurada com VITE_BACKEND_URL
        │   └── types.ts     # Tipos compartilhados
        └── index.css        # Tokens de design (CSS custom props) + Tailwind
```
