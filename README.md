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
| Hosting | Docker Compose on one EC2 server, behind a Cloudflare Tunnel |

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Node.js 24.

```bash
# Terminal 1: API on http://localhost:8000
cd backend
uv sync
uv run python -m app.seed.run          # add sample data (--reset starts again)
uv run uvicorn app.main:app --reload

# Terminal 2: website on http://localhost:3000
cd frontend
npm ci
npm run dev
```

API docs: http://localhost:8000/api/docs

### Demo accounts

Open the login pop-up and choose **Try as a guest** or **Try as a host**. Every sample person can log
in with the password `demo-stays`, for example `riya@example.com` (a guest) or `arjun@example.com` (a host).
You can also sign up with your own email. No email is ever sent.

### Or with Docker, as in production

```bash
cp .env.example .env
docker compose up --build -d            # http://localhost:8080
docker compose exec backend python -m app.seed.run
```

## Checks

```bash
cd backend && uv run ruff check . && uv run pytest
cd frontend && npm run typecheck && npm run lint && npm test
```

## Architecture

```
Browser --HTTPS--> Cloudflare --tunnel--> Next.js --/api/*--> FastAPI --> SQLite file
```

The browser sees a single address, because Next.js forwards `/api/*` to FastAPI. That means there is
no CORS setup and cookies stay first-party.

### Logging in

- Passwords are saved as Argon2 hashes, so the database never holds the password itself.
- Logging in creates a random token. The browser keeps it in an `HttpOnly` cookie, which JavaScript can't
  read, and the database keeps only a hash of it. Logging out deletes that row, so the token stops working.
- One account can both travel and host. Publishing your first home makes you a host.
- Left out of this demo: checking that an email is real, resetting a password, and limiting login attempts.

### Hosting

- "Add a home" asks one question per screen. An unfinished home stays in the browser as a draft.
- The editor uses the same question components, so each one is written once.
- A host can hide a home (unlist it) or remove it. Removing only marks the row as deleted, so past guests
  keep their trips. A home with upcoming guests can't be removed.
- The server checks the owner on every request. Someone else's home answers 404.
- Photos are links, checked in the browser before they are added.

## Credits

- **Font:** [Google Sans](https://fonts.google.com/specimen/Google+Sans), SIL Open Font License.
- **Guest favourite laurels:** © Airbnb, loaded from their image server and not stored in this repo.
- **3D icons (tabs, price tag):** our own models, rendered in Blender. The globe uses public-domain map data from
  [Natural Earth](https://www.naturalearthdata.com).
- **Photos:** [Unsplash](https://unsplash.com).
- **Maps:** [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, drawn with
  [Leaflet](https://leafletjs.com).
