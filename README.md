# Resid-IA — Ciclo 1 (Login Web)

Este starter te deja listo el **login web** (JWT) con Django + DRF + SimpleJWT y un front en React (Vite).

## Quick Start

### 0) Requisitos
- Python 3.11+
- Node 18+
- (Opcional) Docker para levantar Postgres con compose

### 1) Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Copia .env.example a .env y ajusta si hace falta
cp .env.example .env

# Migraciones + superusuario (admin@residia.test / password que elijas)
python manage.py migrate
python manage.py createsuperuser --email admin@residia.test

# Run
python manage.py runserver 0.0.0.0:8000
```

### 2) Frontend
```bash
cd frontend
npm i
npm run dev
```
Abre http://localhost:5173

### 3) Probar login
- Usuario: el superusuario que creaste arriba.
- Luego ir a **/dashboard** (simulado) según rol.

## Endpoints
- `POST /api/auth/login` → devuelve `access`, `refresh`
- `POST /api/auth/refresh`
- `GET /api/auth/me` → info de usuario y rol

## Docker (opcional)
```bash
docker compose up -d
# Backend en http://localhost:8000
# Postgres en localhost:5432
```
