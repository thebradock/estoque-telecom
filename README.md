# Sistema de Controle de Estoque - Telecom

## Sobre o projeto
Sistema para controle de estoque de equipamentos de telecom com
registro de movimentacoes, previsao de falta e alertas automaticos.

## Tecnologias
- Backend: Node.js + Express + Prisma
- Banco local: SQLite
- Banco em producao: PostgreSQL (Supabase)
- Frontend: Next.js + Tailwind CSS

## Pre-requisitos
- Node.js 20+
- npm 9+
- Docker e Docker Compose (opcional)

## Instalacao local

### Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Acesse: http://localhost:3000

## Deploy gratis recomendado

### Arquitetura
- Frontend: Vercel Hobby
- Backend: Render Free
- Banco: Supabase Postgres Free

### 1. Criar banco no Supabase
- Crie um projeto no Supabase
- Copie a `DATABASE_URL` do Postgres
- Use essa URL no backend em producao

### 2. Subir backend no Render
- Conecte este repositorio ao Render
- Crie um `Web Service`
- O Render pode ler a configuracao de [render.yaml](C:\Users\Oquei\Documents\New project\render.yaml)
- Root Directory: `backend`
- Variaveis de ambiente obrigatorias:
  - `DATABASE_URL`
  - `PORT=3001`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN=8h`
  - `OPENAI_API_KEY`
  - `SIMULAR_ERRO_IA=false`

### 3. Rodar migracao e seed em producao
- O start do Render ja executa `prisma migrate deploy`
- Para popular dados iniciais, rode manualmente uma vez:

```bash
cd backend
npm install
npm run generate:prod
npm run seed:prod
```

### 4. Subir frontend na Vercel
- Importe o repositorio na Vercel
- Em `Root Directory`, escolha `frontend`
- Configure:
  - `NEXT_PUBLIC_API_URL=https://SEU-BACKEND.onrender.com`
- Faça o deploy

### 5. Observacao importante sobre a URL da API
- Em `NEXT_PUBLIC_API_URL`, use apenas a base:
  - correto: `https://seu-backend.onrender.com`
  - incorreto: `https://seu-backend.onrender.com/api`
- O frontend ja adiciona `/api` internamente

## Prisma para producao

Para nao quebrar o ambiente local com SQLite, o projeto agora possui dois schemas:
- local: [schema.prisma](C:\Users\Oquei\Documents\New project\backend\prisma\schema.prisma)
- producao/Postgres: [schema.postgres.prisma](C:\Users\Oquei\Documents\New project\backend\prisma\schema.postgres.prisma)

Scripts uteis no backend:

```bash
npm run generate:prod
npm run migrate:prod
npm run seed:prod
```

## Instalacao via Docker
```bash
docker-compose up --build
```

Acesse: http://localhost:3000

## Endpoints da API

### Produtos
GET    /api/produtos
GET    /api/produtos/:id
POST   /api/produtos
Body: { "nome": "ONU GPON", "codigo": "ONU-001", "categoria": "Equipamento", "estoque_minimo": 10 }
PUT    /api/produtos/:id
DELETE /api/produtos/:id
GET    /api/produtos/:id/estoque
Retorno: { "estoque_atual": 15, "consumo_diario": 0.5, "dias_restantes": 30 }

### Movimentacoes
GET  /api/movimentacoes
GET  /api/movimentacoes?produto_id=1
POST /api/movimentacoes
Body: { "produto_id": 1, "tipo": "saida", "quantidade": 2, "responsavel": "Joao", "data": "2024-01-15T10:00:00Z" }

### Alertas
GET /api/alertas
Retorno: [{ "produto_id": 1, "nome": "ONU GPON", "critico": true, "motivo": "Estoque abaixo do minimo" }]

### Dashboard
GET /api/dashboard
Retorno: { "total_produtos": 5, "total_itens_criticos": 2, "produtos_resumo": [...] }

## Testes
```bash
cd backend
npm test
```
