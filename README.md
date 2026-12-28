# Productivity Backend (Node.js + Express + PostgreSQL)

Backend REST modular, robusto e eficiente desenvolvido em **Node.js (ESM)** com **Express**, validação de dados com **Zod** e persistência em **PostgreSQL**.\
Este projeto fornece exclusivamente a API e uma página de documentação interativa em `/docs` (sem front-end acoplado).

---

## Sumário

* [Funcionalidades](#funcionalidades)
* [Tecnologias](#tecnologias)
* [Estrutura do Projeto](#estrutura-do-projeto)
* [Pré-requisitos (Debian Linux)](#pr%C3%A9-requisitos-debian-linux)
* [Instalação e Configuração](#instala%C3%A7%C3%A3o-e-configura%C3%A7%C3%A3o)
* [Executando no VS Code](#executando-no-vs-code)
* [Modelo de Dados](#modelo-de-dados)
* [Endpoints da API](#endpoints-da-api)
* [Exemplos de Uso com `curl`](#exemplos-de-uso-com-curl)
* [Códigos de Resposta HTTP](#c%C3%B3digos-de-resposta-http)
* [Boas Práticas e Segurança](#boas-pr%C3%A1ticas-e-seguran%C3%A7a)

---

## Funcionalidades

* **Criar tarefas** com `name` obrigatório e `description` opcional.
* **Listar tarefas** com suporte a filtro por status (`completed`), busca textual (`search`) e paginação (`limit`, `offset`).
* **Consultar tarefa por ID** (UUID).
* **Editar tarefas** (`PATCH` ou `PUT`) para alterar nome, descrição ou status de conclusão.
* **Excluir tarefas** permanentemente.
* **Página de documentação detalhada** servida diretamente pelo backend em `GET /docs` (com redirecionamento de `GET /`).
* **Health check** em `GET /health` validando a conexão com o PostgreSQL.
* **Encerramento gracioso (graceful shutdown)** em sinais `SIGINT` e `SIGTERM`.

---

## Tecnologias

* **Node.js** (LTS v20+ ou v22+) com módulos ES (`"type": "module"`)
* **Express** — roteamento e middlewares HTTP
* **PostgreSQL** (`pg`) — banco de dados relacional com pool de conexões
* **Zod** — validação rigorosa de payloads, parâmetros e query strings
* **Helmet** & **CORS** — cabeçalhos de segurança e controle de origem
* **dotenv** — gerenciamento de variáveis de ambiente

---

## Estrutura do Projeto

```text
productivity-backend/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── sql/
│   └── 001_create_tasks.sql
└── src/
    ├── server.js
    ├── config/
    │   └── env.js
    ├── db/
    │   └── pool.js
    ├── schemas/
    │   └── task.schema.js
    ├── services/
    │   └── task.service.js
    ├── controllers/
    │   └── task.controller.js
    ├── routes/
    │   ├── task.routes.js
    │   └── docs.routes.js
    └── middlewares/
        ├── error.middleware.js
        └── notFound.middleware.js
```

---

## Pré-requisitos (Debian Linux)

Certifique-se de ter instalado no seu ambiente:

* **Node.js** (v20 ou superior) e **npm**
* **PostgreSQL** (local ou via Docker)
* **VS Code** (recomendado instalar a extensão *REST Client* ou utilizar `curl`)

Verifique as versões no terminal:

```bash
node -v
npm -v
psql --version
```

---

## Instalação e Configuração

1. **Clone ou acesse a pasta do projeto:**

   ```bash
   cd productivity-backend
   ```

2. **Crie o arquivo `.env` a partir do exemplo:**

   ```bash
   cp .env.example .env
   ```

   Edite o `.env` conforme as credenciais do seu PostgreSQL:

   ```env
   NODE_ENV=development
   PORT=3000
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/productivity_db
   ```

3. **Instale as dependências:**

   ```bash
   npm install
   ```

4. **Crie a tabela e os índices no PostgreSQL:**

   ```bash
   psql "$DATABASE_URL" -f sql/001_create_tasks.sql
   ```

   *(Caso a variável `DATABASE_URL` não esteja exportada no shell atual, execute `set -a && source .env && set +a` antes do comando `psql`.)*

---

## Executando no VS Code

1. Abra a pasta do projeto no VS Code.

2. Abra o terminal integrado (`Ctrl + ` ` `).

3. Inicie em modo de desenvolvimento (com reload automático via `node --watch`):

   ```bash
   npm run dev
   ```

   Para rodar em produção:

   ```bash
   npm start
   ```

4. Acesse a documentação completa no navegador:

   * `http://localhost:3000/docs`
   * `http://localhost:3000/health`

---

## Modelo de Dados

Tabela `tasks`:

| Campo | Tipo | Regras |
| :--- | :--- | :--- |
| `id` | `UUID` | Gerado automaticamente via `gen_random_uuid()` |
| `name` | `VARCHAR(160)` | Obrigatório, de 1 a 160 caracteres (com `trim`) |
| `description` | `TEXT` / `null` | Opcional, até 4000 caracteres |
| `completed` | `BOOLEAN` | Padrão `false` |
| `created_at` | `TIMESTAMPTZ` | Preenchido automaticamente na criação |
| `updated_at` | `TIMESTAMPTZ` | Atualizado automaticamente por trigger no PostgreSQL |

---

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Verifica status da API e conexão com o banco |
| `GET` | `/docs` | Exibe a página HTML detalhada de como utilizar a API |
| `POST` | `/api/tasks` | Cria uma nova tarefa |
| `GET` | `/api/tasks` | Lista tarefas com filtros (`completed`, `search`, `limit`, `offset`) |
| `GET` | `/api/tasks/:id` | Retorna uma tarefa específica pelo UUID |
| `PATCH` / `PUT` | `/api/tasks/:id` | Atualiza nome, descrição e/ou status `completed` |
| `DELETE` | `/api/tasks/:id` | Remove uma tarefa permanentemente |

---

## Exemplos de Uso com `curl`

### 1. Verificar saúde da API

```bash
curl http://localhost:3000/health
```

### 2. Criar uma tarefa

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"name":"Revisar documentação","description":"Conferir endpoints da API"}'
```

### 3. Listar tarefas (com filtro e paginação)

```bash
curl "http://localhost:3000/api/tasks?completed=false&search=documentação&limit=20&offset=0"
```

### 4. Buscar tarefa por ID

```bash
curl http://localhost:3000/api/tasks/<UUID>
```

### 5. Editar uma tarefa

```bash
curl -X PATCH http://localhost:3000/api/tasks/<UUID> \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

### 6. Excluir uma tarefa

```bash
curl -X DELETE http://localhost:3000/api/tasks/<UUID>
```

---

## Códigos de Resposta HTTP

* **`200 OK`**: consulta ou atualização realizada com sucesso.
* **`201 Created`**: tarefa criada com sucesso.
* **`204 No Content`**: tarefa excluída com sucesso (sem corpo na resposta).
* **`400 Bad Request`**: erro de validação (ex.: `name` ausente, UUID inválido ou corpo vazio na atualização).
* **`404 Not Found`**: rota ou tarefa não encontrada.
* **`500 Internal Server Error`**: erro inesperado no servidor ou no banco de dados.

---

## Boas Práticas e Segurança

* **Nunca versione o arquivo `.env`**: mantenha-o listado no `.gitignore`.
* **Validação de entrada**: todas as requisições passam por schemas `Zod` antes de chegar à camada de serviço.
* **Queries parametrizadas**: o uso de placeholders (`$1`, `$2`, ...) no `pg` previne SQL Injection.
* **Limite de payload**: o parser JSON está limitado a `64kb` para evitar abuso de memória.
