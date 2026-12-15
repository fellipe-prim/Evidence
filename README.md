<p align="right">
  🇺🇸 <strong>English</strong> | <a href="./README.pt-BR.md">🇧🇷 Português</a>
</p>

# 🔍 Evidence

A multiplayer web version inspired by the classic **Clue / Detetive** board game, built with an **MVC** architecture, a clear separation between frontend and backend, and Docker support for fast setup on any machine.

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**

### Backend
- **NestJS 12**
- **TypeScript**
- **PostgreSQL 16**
- **TypeORM** *(setup in progress)*
- **Jest** & **Oxlint**

### Infrastructure
- **Docker** & **Docker Compose**

---

## 📁 Repository Structure

```text
Evidence/
├── frontend/            # Next.js + React web application (port 3001)
├── backend/             # NestJS API (port 3000)
├── docker-compose.yml   # Docker services (PostgreSQL + Frontend)
└── .env.example         # Environment variables template
```

---

## ✅ Prerequisites

- **Git**
- **Docker** & **Docker Compose** *(recommended for quick setup)*
- **Node.js 22+** & **npm** *(if running outside Docker)*

---

## 🚀 Getting Started

### 1. Clone the repository and configure `.env`

```bash
git clone https://github.com/fellipe-prim/Evidence.git
cd Evidence
```

Create a `.env` file at the project root from `.env.example`:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**
```bash
cp .env.example .env
```

> Update `POSTGRES_PASSWORD` (and the password in `DATABASE_URL`) in `.env` if desired.

---

### 2. Running with Docker (recommended)

Start **PostgreSQL + Frontend** together:

```bash
docker compose up
```

Or run a single service:

```bash
# Frontend only
docker compose up frontend

# Database only
docker compose up db
```

To stop and remove containers:

```bash
docker compose down
```

---

### 3. Running locally (without Docker)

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

> Make sure PostgreSQL is running (`docker compose up db` or a local instance) when connecting the backend to the database.

---

## 🌐 Default Ports

| Service    | URL / Port                 |
| ---------- | -------------------------- |
| Frontend   | `http://localhost:3001`    |
| Backend    | `http://localhost:3000`    |
| PostgreSQL | `localhost:5432`           |

---

## 🤝 Commit Convention

This repository follows **Conventional Commits** in English (e.g., `feat(frontend): ...`, `fix(backend): ...`, `chore: ...`).
