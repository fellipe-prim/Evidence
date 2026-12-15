<p align="right">
  <a href="./README.md">🇺🇸 English</a> | 🇧🇷 <strong>Português</strong>
</p>

# 🔍 Evidence

Versão web multiplayer inspirada no clássico jogo de tabuleiro **Detetive**, desenvolvida com foco em arquitetura **MVC**, separação clara entre frontend e backend e facilidade para subir o ambiente em qualquer máquina via Docker.

---

## 🛠️ Tecnologias

### Frontend
- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**

### Backend
- **NestJS 12**
- **TypeScript**
- **PostgreSQL 16**
- **TypeORM** *(configuração em andamento)*
- **Jest** & **Oxlint**

### Infraestrutura
- **Docker** & **Docker Compose**

---

## 📁 Estrutura do Repositório

```text
Evidence/
├── frontend/            # Aplicação web em Next.js + React (porta 3001)
├── backend/             # API em NestJS (porta 3000)
├── docker-compose.yml   # Serviços Docker (PostgreSQL + Frontend)
└── .env.example         # Modelo de variáveis de ambiente
```

---

## ✅ Pré-requisitos

- **Git**
- **Docker** e **Docker Compose** *(recomendado para subir rapidamente)*
- **Node.js 22+** e **npm** *(caso queira rodar fora do Docker)*

---

## 🚀 Como subir o projeto

### 1. Clone o repositório e configure o `.env`

```bash
git clone https://github.com/fellipe-prim/Evidence.git
cd Evidence
```

Crie o arquivo `.env` na raiz do projeto copiando o `.env.example`:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**
```bash
cp .env.example .env
```

> Edite o `.env` e troque `POSTGRES_PASSWORD` (e a senha em `DATABASE_URL`) se desejar.

---

### 2. Subindo com Docker (recomendado)

Para subir **PostgreSQL + Frontend** juntos:

```bash
docker compose up
```

Se quiser subir apenas um serviço específico:

```bash
# Apenas o frontend
docker compose up frontend

# Apenas o banco de dados
docker compose up db
```

Para derrubar os containers:

```bash
docker compose down
```

---

### 3. Rodando localmente (sem Docker)

#### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

#### Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```

> Certifique-se de que o PostgreSQL está rodando (`docker compose up db` ou instalação local) quando for usar o banco no backend.

---

## 🌐 Portas Padrão

| Serviço    | URL / Porta                |
| ---------- | -------------------------- |
| Frontend   | `http://localhost:3001`    |
| Backend    | `http://localhost:3000`    |
| PostgreSQL | `localhost:5432`           |

---

## 🤝 Padrão de Commits

Este repositório utiliza **Conventional Commits** em inglês (ex.: `feat(frontend): ...`, `fix(backend): ...`, `chore: ...`).
