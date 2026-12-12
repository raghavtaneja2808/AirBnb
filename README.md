# Stays

A full-stack demo of an Airbnb-style marketplace: search homes, book dates and host your own listings.

> This is a demo project and is not affiliated with Airbnb. It follows Airbnb's layout and interaction
> patterns but uses its own name and logo, so that nobody mistakes the login page for the real site.

## Tech stack

| Part | Choice |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4 |
| Backend | Python 3.13, FastAPI, SQLAlchemy 2.0 |
| Database | SQLite |
| Hosting | Docker Compose on one EC2 server, behind Caddy and a Cloudflare Tunnel |

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Node.js 24.

```bash
# Terminal 1: API on http://localhost:8000
cd backend
uv sync
uv run uvicorn app.main:app --reload

# Terminal 2: website on http://localhost:3000
cd frontend
npm ci
npm run dev
```

API docs: http://localhost:8000/api/docs

### Or with Docker, as in production

```bash
cp .env.example .env
docker compose up --build   # http://localhost:8080
```

## Checks

```bash
cd backend && uv run ruff check . && uv run pytest
cd frontend && npm run typecheck && npm run lint
```

## Architecture

```
Browser --HTTPS--> Cloudflare --tunnel--> Caddy
                                           |-- /api/*          --> FastAPI --> SQLite file
                                           '-- everything else --> Next.js --> FastAPI
```

The browser sees a single address, so there is no CORS setup and cookies stay first-party.
In development, Next.js forwards `/api/*` to FastAPI instead of Caddy.
